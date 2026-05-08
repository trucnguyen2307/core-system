# Chat Real-time — Support Model

## Tổng quan

Hệ thống chat hỗ trợ khách hàng theo mô hình claim-based:
- **Customer** (user đã login) mở room và gửi tin nhắn
- **Staff** (có permission `CHAT_ACCESS`) xem tất cả rooms, tự nhận (claim) room chưa có người, chỉ reply trong room mình đã claim
- **Admin** xem và reply tất cả rooms

```
Customer A ──► Room A (open)  ──► Staff 1 claim ──► Staff 1 reply | Staff 2,3 chỉ xem
Customer B ──► Room B (open)  ──► Staff 2 claim ──► Staff 2 reply | Staff 1,3 chỉ xem
Customer C ──► Room C (open)  ──► chưa ai claim  ──► bất kỳ staff nào có thể nhận
                                                       Admin luôn reply được tất cả
```

---

## Vai trò & Quyền

| Vai trò | Tạo room | Claim room | Gửi tin | Xem room |
|---------|----------|------------|---------|----------|
| Customer | Chỉ room của mình | Không | Room của mình | Room của mình |
| Staff (có permission `CHAT_ACCESS`) | Không | Room chưa có người | Room mình đã claim | Tất cả rooms |
| Admin | Không | Không cần | Tất cả rooms | Tất cả rooms |

---

## Hạ tầng đã có sẵn — Không cần viết lại

### Socket Service (`src/modules/socket/socket.service.ts`)

| Method | Dùng cho chat |
|--------|--------------|
| `emitToModule('chat', event, payload)` | Broadcast đến tất cả staff có quyền chat (đang online) |
| `emitToUser(userId, event, payload)` | Gửi trực tiếp tới customer hoặc staff cụ thể |
| `emitToRoom('chat_room_{roomId}', event, payload)` | Gửi tới tất cả người đang mở room đó |

### Cơ chế tự động join room (trong `joinUserToRooms`)

```
Khi staff connect → joinUserToRooms(client, payload):
  client.join(`user_${staffId}`)            // personal room
  client.join(`room_role_staff`)            // role room
  client.join(`room_module_chat`)           // ← tự động nếu 'chat' có trong payload.modules
```

**`payload.modules`** được build từ `buildPayload()` trong `auth.service.ts`:
```typescript
const modules = [...new Set(rawPermissions.map((p: any) => p.module))].filter(Boolean);
```

→ Nếu permission `CHAT_ACCESS` được seed với `module: 'chat'`, staff login xong là **tự động vào `room_module_chat`** mà không cần thêm logic gì.

### SocketEvents (`src/modules/socket/socket.type.ts`)

Cần thêm các event sau vào enum `SocketEvents`:

```typescript
CHAT_ROOM_NEW     = 'CHAT_ROOM_NEW',      // customer mở room mới
CHAT_ROOM_CLAIMED = 'CHAT_ROOM_CLAIMED',  // staff vừa claim room
CHAT_ROOM_UPDATED = 'CHAT_ROOM_UPDATED',  // status room thay đổi (close...)
CHAT_MESSAGE      = 'CHAT_MESSAGE',       // tin nhắn mới trong room
```

---

## Permission Seed cần tạo

```
module: chat
code:   CHAT_ACCESS
name:   Truy cập Chat Support
```

Khi staff có permission này → `payload.modules` sẽ có `'chat'` → `joinUserToRooms` tự join vào `room_module_chat`.

---

## Database Schema

### Bảng `chat_rooms`

| Field | Type | Ghi chú |
|-------|------|---------|
| id | UUID | Primary key |
| customer_id | FK → users | Customer đã mở room |
| assigned_staff_id | FK → users, nullable | Staff đã claim (null = chưa có) |
| status | enum | `open` / `assigned` / `closed` |
| created_at | timestamp | |
| updated_at | timestamp | |

### Bảng `chat_messages`

| Field | Type | Ghi chú |
|-------|------|---------|
| id | UUID | Primary key |
| room_id | FK → chat_rooms | |
| sender_id | FK → users / staffs | |
| sender_role | enum | `customer` / `staff` / `admin` |
| content | text | |
| created_at | timestamp | |

---

## Backend (NestJS)

### Cấu trúc Module

```
src/modules/chat/
├── chat.module.ts
├── chat.gateway.ts        ← Nhận events từ client, gọi ChatService
├── chat.service.ts        ← Business logic + DB + dùng SocketService để emit (giống DeliveryService)
├── chat.controller.ts     ← REST API (history, room list)
└── entities/
    ├── chat-room.entity.ts
    └── chat-message.entity.ts
```

> Tham khảo pattern từ `deliveries.service.ts`: inject `SocketService`, xử lý logic, rồi emit event.

### Flow xử lý sự kiện

#### 1. Customer mở room (`room:open`)

```
ChatGateway nhận event
  → ChatService.openRoom(customerId)
      → Kiểm tra customer chưa có room 'open'
      → Tạo ChatRoom mới (status: open)
      → socketService.emitToModule('chat', CHAT_ROOM_NEW, roomPayload)
         → Tất cả staff trong room_module_chat nhận được
```

#### 2. Staff claim room (`room:claim`)

```
ChatGateway nhận event { roomId }
  → Kiểm tra client.user.permissions có 'CHAT_ACCESS'
  → ChatService.claimRoom(roomId, staffId)
      → Kiểm tra room.status == 'open'
      → Cập nhật room.assigned_staff_id + status = 'assigned'
      → socketService.emitToModule('chat', CHAT_ROOM_CLAIMED, roomPayload)
         → Tất cả staff nhận được (để update UI: ẩn nút "Nhận phòng")
      → socketService.emitToUser(customerId, CHAT_ROOM_UPDATED, roomPayload)
         → Customer biết đã có staff tiếp nhận
```

#### 3. Join room để xem real-time (`room:join`)

```
ChatGateway nhận event { roomId }
  → Kiểm tra quyền (customer chỉ join room của mình, staff/admin join bất kỳ)
  → client.join('chat_room_{roomId}')
     → Client sẽ nhận CHAT_MESSAGE từ room đó
```

#### 4. Gửi tin nhắn (`message:send`)

```
ChatGateway nhận event { roomId, content }
  → ChatService.sendMessage(roomId, senderId, senderRole, content)
      → Kiểm tra quyền gửi:
          Customer: room.customer_id == sender.id
          Staff:    room.assigned_staff_id == sender.id
          Admin:    luôn OK
      → Lưu message vào DB
      → socketService.emitToRoom('chat_room_{roomId}', CHAT_MESSAGE, messagePayload)
         → Tất cả ai đang join room đó nhận được (customer + staff + admin xem)
```

#### 5. Đóng room (`room:close`)

```
ChatGateway nhận event { roomId }
  → Kiểm tra: chỉ assigned_staff hoặc admin mới được đóng
  → ChatService.closeRoom(roomId)
      → Cập nhật status = 'closed'
      → socketService.emitToModule('chat', CHAT_ROOM_UPDATED, roomPayload)
      → socketService.emitToUser(customerId, CHAT_ROOM_UPDATED, roomPayload)
```

### ChatService — Pattern (theo deliveries.service.ts)

```typescript
@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(ChatRoom) private roomRepo: Repository<ChatRoom>,
    @InjectRepository(ChatMessage) private messageRepo: Repository<ChatMessage>,
    private readonly socketService: SocketService,  // inject như DeliveryService
  ) {}

  async sendMessage(roomId, senderId, senderRole, content) {
    // 1. validate quyền
    // 2. lưu message
    // 3. emit
    this.socketService.emitToRoom(
      `chat_room_${roomId}`,
      SocketEvents.CHAT_MESSAGE,
      payload,
    );
  }

  async openRoom(customerId) {
    // tạo room
    this.socketService.emitToModule('chat', SocketEvents.CHAT_ROOM_NEW, payload);
  }

  async claimRoom(roomId, staffId) {
    // cập nhật room
    this.socketService.emitToModule('chat', SocketEvents.CHAT_ROOM_CLAIMED, payload);
    this.socketService.emitToUser(customerId, SocketEvents.CHAT_ROOM_UPDATED, payload);
  }
}
```

### REST API

| Method | Endpoint | Guard | Mô tả |
|--------|----------|-------|-------|
| GET | `/chat/rooms` | `JwtAdminAuthGuard` + `PermissionGuard` (`CHAT_ACCESS`) | Staff/Admin lấy danh sách rooms |
| GET | `/chat/rooms/:roomId/messages` | `JwtAdminAuthGuard` + `PermissionGuard` (`CHAT_ACCESS`) | Lịch sử tin nhắn |
| GET | `/chat/my-room` | `ClientGuard` | Customer lấy room hiện tại của mình |

---

## Frontend (Angular)

### Cấu trúc Module

```
src/app/chat/
├── chat.module.ts
├── chat.routes.ts
├── services/
│   └── chat.service.ts              ← Inject SocketService (core), gọi emitEvent / onEvent
├── guards/
│   └── chat-permission.guard.ts     ← Kiểm tra quyền trước khi vào route
└── components/
    ├── customer-chat/               ← Customer: chỉ thấy room của mình
    ├── staff-chat/
    │   ├── room-list/               ← Danh sách tất cả rooms + trạng thái
    │   └── room-detail/             ← Chat UI (input disabled nếu không phải room mình)
    └── admin-chat/                  ← Giống staff, luôn reply được
```

### ChatService Frontend

```typescript
// Inject SocketService đã có sẵn ở core — không tạo socket mới
constructor(
  private socketService: SocketService,
  private http: HttpClient,
) {}

joinRoom(roomId: string) {
  this.socketService.emitEvent('room:join', { roomId });
}

sendMessage(roomId: string, content: string) {
  this.socketService.emitEvent('message:send', { roomId, content });
}

onMessage() {
  return this.socketService.onEvent<ChatMessage>(SocketEvents.CHAT_MESSAGE);
}

onRoomNew() {
  return this.socketService.onEvent<ChatRoom>(SocketEvents.CHAT_ROOM_NEW);
}

onRoomClaimed() {
  return this.socketService.onEvent<ChatRoom>(SocketEvents.CHAT_ROOM_CLAIMED);
}
```

### Routing

```
/chat  →  ChatPermissionGuard
  ├── /chat/support   →  Customer view
  ├── /chat/rooms     →  Staff view
  └── /chat/admin     →  Admin view
```

### UI Logic — Staff Room List

| Trạng thái | Hiển thị |
|-----------|----------|
| `open` (chưa ai claim) | Nút **"Nhận phòng"** |
| `assigned` + mình là assigned_staff | Nút **"Vào chat"** |
| `assigned` + người khác | Nút **"Xem"** (read-only) |
| `closed` | Label "Đã đóng" |

---

## Thứ tự Thực Hiện

### Giai đoạn 1 — Backend

- [ ] 1. Thêm `CHAT_ROOM_NEW`, `CHAT_ROOM_CLAIMED`, `CHAT_ROOM_UPDATED`, `CHAT_MESSAGE` vào `SocketEvents` enum
- [ ] 2. Tạo permission seed `CHAT_ACCESS` với `module: 'chat'`
- [ ] 3. Entity `ChatRoom` + `ChatMessage` + migration
- [ ] 4. `ChatService` — CRUD + logic + emit qua `SocketService` (theo pattern DeliveryService)
- [ ] 5. `ChatGateway` — nhận events từ client, kiểm tra quyền, gọi `ChatService`
- [ ] 6. `ChatController` — REST endpoints với đúng guard
- [ ] 7. Đăng ký `ChatModule` vào `AppModule`

### Giai đoạn 2 — Frontend

- [ ] 8. `ChatService` — wrap `SocketService` + HTTP calls
- [ ] 9. `ChatPermissionGuard`
- [ ] 10. Customer chat component
- [ ] 11. Staff chat — room list + room detail
- [ ] 12. Admin chat component

---

## Ghi Chú

- **Bước 2 là critical**: Nếu permission `CHAT_ACCESS` không có `module: 'chat'`, staff sẽ không tự join `room_module_chat` → `emitToModule('chat', ...)` sẽ không tới được
- Mỗi customer chỉ được có **1 room `open`** tại một thời điểm
- Lịch sử load qua REST khi mở room, real-time qua socket sau đó
- Admin thuộc `room_role_admin` → có thể broadcast riêng cho admin nếu cần sau này
