import {
  Component,
  OnInit,
  viewChild,
  ElementRef,
  inject,
  signal,
  effect,
  untracked,
  DestroyRef,
  ChangeDetectorRef,
  NgZone,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ChatService } from './chat.service';
import { SocketService } from '@core/socket/socket.service';
import { SocketEvents } from '@core/socket/socket.type';
import { NgIconsModule } from '@ng-icons/core';
import { AuthService } from '@/auth/auth.service';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule, NgIconsModule],
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.css'],
  host: { ngSkipHydration: 'true' },
})
export class ChatComponent implements OnInit {
  private readonly chatService = inject(ChatService);
  private readonly socketService = inject(SocketService);
  private readonly authService = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly zone = inject(NgZone);

  roomMessagePreviewMap = signal<Record<string, string>>({});
  roomStatusMap = signal<Record<string, string>>({});
  roomBlockedMap = signal<Record<string, boolean>>({});

  private readonly myScrollContainer = viewChild<ElementRef<HTMLDivElement>>('scrollMe');

  isOpen = signal(false);
  isLoadingRooms = signal(false);
  hasLoadedRooms = signal(false);
  isLoadingMessages = signal(false);
  showOrderSelection = signal(false);
  isLoadingOrders = signal(false);

  rooms = signal<any[]>([]);
  messages = signal<any[]>([]);
  userOrders = signal<any[]>([]);
  currentRoom = signal<any>(null);
  messageContent = signal('');

  isLoggedIn = this.authService.currentUser;

  private nextCursor: string | null = null;
  private hasMore = false;
  private shouldAutoScroll = true;
  private isLoadingOlder = false;
  private readonly messageSet = new Set<string>();

  constructor() {
    effect(() => {
      const user = this.isLoggedIn();

      untracked(() => {
        if (user) {
          this.socketService.connect();
          this.initSocket();
        } else {
          this.resetChat();
        }
      });
    });
  }

  ngOnInit() {}

  private resetChat() {
    this.rooms.set([]);
    this.messages.set([]);
    this.currentRoom.set(null);
    this.showOrderSelection.set(false);
    this.hasLoadedRooms.set(false);
    this.isOpen.set(false);

    this.roomMessagePreviewMap.set({});
    this.roomStatusMap.set({});
    this.roomBlockedMap.set({});

    this.messageSet.clear();

    this.socketService.disconnect();
  }

  toggleChat() {
    this.isOpen.update((v) => !v);

    if (this.isOpen() && this.isLoggedIn() && !this.hasLoadedRooms()) {
      this.loadRooms();
    }
  }

  loadRooms() {
    this.isLoadingRooms.set(true);

    this.chatService
      .getMyRooms({ page: 1, limit: 15 })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res: any) => {
          const rooms = res?.data || [];
          this.rooms.set(res?.data || []);
          rooms.forEach((room: any) => {
            this.roomStatusMap.update((m) => ({
              ...m,
              [room.id]: room.status,
            }));

            this.roomBlockedMap.update((m) => ({
              ...m,
              [room.id]: room.blocked,
            }));

            const lastMessage = room.lastMessage;

            if (lastMessage?.content) {
              const preview =
                lastMessage.content.length > 40
                  ? lastMessage.content.substring(0, 40) + '...'
                  : lastMessage.content;

              this.roomMessagePreviewMap.update((m) => ({
                ...m,
                [room.id]: preview,
              }));
            }
          });

          this.isLoadingRooms.set(false);
          this.hasLoadedRooms.set(true);

          this.cdr.markForCheck();
        },
        error: () => {
          this.isLoadingRooms.set(false);
          this.hasLoadedRooms.set(true);
        },
      });
  }

  openOrderSelection() {
    this.showOrderSelection.set(true);
    this.isLoadingOrders.set(true);

    this.authService
      .fetchMyOrders()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res: any) => {
          this.userOrders.set(res?.data || res || []);
          this.isLoadingOrders.set(false);

          this.cdr.markForCheck();
        },
        error: () => {
          this.isLoadingOrders.set(false);

          this.cdr.markForCheck();
        },
      });
  }

  selectRoom(room: any) {
    this.currentRoom.set(room);
    this.showOrderSelection.set(false);

    this.messages.set([]);
    this.messageSet.clear();

    this.nextCursor = null;
    this.hasMore = false;
    this.shouldAutoScroll = true;

    if (!this.roomMessagePreviewMap()[room.id] && room.lastMessage?.content) {
      const preview =
        room.lastMessage.content.length > 40
          ? room.lastMessage.content.substring(0, 40) + '...'
          : room.lastMessage.content;

      this.roomMessagePreviewMap.update((m) => ({
        ...m,
        [room.id]: preview,
      }));
    }

    this.loadMessages(room.id);
  }

  backToList() {
    this.currentRoom.set(null);
    this.showOrderSelection.set(false);

    this.messages.set([]);
    this.messageSet.clear();
  }

  loadMessages(roomId: string, cursor?: string) {
    this.isLoadingMessages.set(true);

    this.chatService
      .getMessages(roomId, cursor)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res: any) => {
          const msgs = res?.data || [];

          const filtered = msgs.filter(
            (m: any) => !this.messageSet.has(m.id) && this.messageSet.add(m.id),
          );

          if (cursor) {
            this.messages.update((prev) => [...filtered, ...prev]);
          } else {
            this.messages.set(filtered);

            this.queueScrollBottom();
          }

          this.nextCursor = res?.nextCursor || null;
          this.hasMore = !!res?.hasMore;

          this.isLoadingMessages.set(false);

          this.cdr.markForCheck();
        },
        error: () => {
          this.isLoadingMessages.set(false);
        },
      });
  }

  send() {
    const room = this.currentRoom();
    const content = this.messageContent().trim();

    if (!content || !room || room.blocked) return;

    this.messageContent.set('');
    this.shouldAutoScroll = true;

    this.chatService.sendMessage(room.id, content).subscribe({
      next: (res: any) => {
        const msg = res?.data || res;

        if (msg) {
          this.handleNewMessage(msg);
        }
      },
      error: () => {
        this.messageContent.set(content);
      },
    });
  }

  private initSocket() {
    this.socketService
      .onEvent(SocketEvents.CHAT_MESSAGE)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((msg: any) => {
        this.zone.run(() => {
          this.handleNewMessage(msg);
        });
      });

    this.socketService
      .onEvent(SocketEvents.CHAT_ROOM_UPDATED)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((updatedRoom: any) => {
        this.zone.run(() => {
          this.rooms.update((prev) =>
            prev.map((r) =>
              r.id === updatedRoom.id
                ? {
                    ...r,
                    ...updatedRoom,
                  }
                : r,
            ),
          );

          this.roomStatusMap.update((m) => ({
            ...m,
            [updatedRoom.id]: updatedRoom.status,
          }));

          this.roomBlockedMap.update((m) => ({
            ...m,
            [updatedRoom.id]: updatedRoom.blocked,
          }));

          if (this.currentRoom()?.id === updatedRoom.id) {
            this.currentRoom.set({
              ...this.currentRoom(),
              ...updatedRoom,
            });
          }

          this.cdr.markForCheck();
        });
      });
  }

  private handleNewMessage(msg: any) {
    const roomId = msg.roomId || msg.room;
    const room = this.currentRoom();

    const preview = msg.content?.length > 40 ? msg.content.substring(0, 40) + '...' : msg.content;

    this.roomMessagePreviewMap.update((m) => ({
      ...m,
      [roomId]: preview,
    }));

    if (room && room.id === roomId && !this.messageSet.has(msg.id)) {
      this.messageSet.add(msg.id);

      this.messages.update((prev) => [...prev, msg]);

      if (this.shouldAutoScroll && !this.isLoadingOlder) {
        this.queueScrollBottom();
      }
    }

    this.rooms.update((prev) => {
      const roomIndex = prev.findIndex((r) => r.id === roomId);

      if (roomIndex === -1) return prev;

      const updatedRooms = [...prev];

      const updatedRoom = {
        ...updatedRooms[roomIndex],
        lastMessage: msg,
        updatedAt: msg.createdAt,
      };

      updatedRooms.splice(roomIndex, 1);

      return [updatedRoom, ...updatedRooms];
    });

    this.cdr.markForCheck();
  }

  onScroll() {
    const el = this.myScrollContainer()?.nativeElement;

    if (
      !el ||
      this.isLoadingOlder ||
      this.isLoadingMessages() ||
      !this.hasMore ||
      !this.currentRoom()
    ) {
      return;
    }

    if (el.scrollTop <= 50) {
      this.loadMoreMessages();
    }
  }

  loadMoreMessages() {
    const room = this.currentRoom();
    const el = this.myScrollContainer()?.nativeElement;

    if (!room || !this.nextCursor || !el || this.isLoadingOlder) {
      return;
    }

    const prevHeight = el.scrollHeight;

    this.isLoadingOlder = true;
    this.shouldAutoScroll = false;
    this.isLoadingMessages.set(true);

    this.chatService
      .getMessages(room.id, this.nextCursor)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res: any) => {
          const msgs = res?.data || [];

          const filtered = msgs.filter(
            (m: any) => !this.messageSet.has(m.id) && this.messageSet.add(m.id),
          );

          this.messages.update((prev) => [...filtered, ...prev]);

          this.nextCursor = res?.nextCursor || null;
          this.hasMore = !!res?.hasMore;

          this.isLoadingMessages.set(false);

          requestAnimationFrame(() => {
            el.scrollTop = el.scrollHeight - prevHeight;

            this.isLoadingOlder = false;

            this.cdr.markForCheck();
          });
        },
        error: () => {
          this.isLoadingMessages.set(false);
          this.isLoadingOlder = false;
        },
      });
  }

  private queueScrollBottom() {
    const el = this.myScrollContainer()?.nativeElement;

    if (!el) return;

    requestAnimationFrame(() => {
      el.scrollTop = el.scrollHeight;

      this.cdr.markForCheck();
    });
  }

  openOrderChat(orderId: string) {
    if (!this.isOpen()) {
      this.isOpen.set(true);
    }

    this.isLoadingMessages.set(true);

    this.chatService
      .getOrderRoom(orderId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res: any) => {
          const roomData = res?.data || res;

          this.rooms.update((prev) => {
            const existingRoom = prev.find((r) => r.id === roomData.id);

            if (existingRoom) {
              this.selectRoom(existingRoom);

              return prev;
            }

            this.selectRoom(roomData);

            return [roomData, ...prev];
          });
        },
        error: () => {
          this.isLoadingMessages.set(false);
        },
      });
  }

  getRoomStatus(room: any): string {
    if (room.blocked) return 'BLOCKED';

    return String(room.status).toUpperCase();
  }

  getRoomPreview(room: any): string {
    return this.roomMessagePreviewMap()[room.id] || room.lastMessage?.content || '';
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'PENDING':
        return 'status-pending';

      case 'PROCESSING':
        return 'status-processing';

      case 'SHIPPED':
        return 'status-shipped';

      case 'DELIVERED':
        return 'status-delivered';

      case 'COMPLETED':
        return 'status-completed';

      case 'ASSIGNED':
        return 'status-assigned';

      case 'CANCELLED':
        return 'status-cancelled';

      case 'ONLINE':
        return 'status-online';

      case 'OFFLINE':
        return 'status-offline';

      case 'BLOCKED':
        return 'status-blocked';

      default:
        return '';
    }
  }
}
