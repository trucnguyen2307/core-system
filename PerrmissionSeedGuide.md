# 📑 HƯỚNG DẪN QUẢN LÝ QUYỀN TỰ ĐỘNG

Hệ thống hỗ trợ tự động quét và sinh quyền vào Database. Thực hiện theo các bước sau để tích hợp module mới.

---

### Bước 1: Khai báo Metadata tại Controller

Thêm `@SetMetadata` để định danh Entity. Tiền tố này sẽ dùng để sinh mã quyền (Ví dụ: `CATEGORY_LIST`).

```typescript
@ApiTags('Categories')
@SetMetadata('entity', 'CATEGORY')
@Controller('/admin/categories')
export class CategoriesController extends BaseController<
  Category,
  CreateDto,
  UpdateDto,
  number
> {
  constructor(private readonly service: CategoriesService) {
    super(service, 'Category');
  }
}
```

### Bước 2: Đăng ký vào Permission Seed

Mở file src/modules/admin/permissions/permission.seed.ts, thêm Controller vào mảng controllers.

```TypeScript
const controllers = [
    StaffsController,
    RolesController,
    PermissionsController,
    CategoriesController, // ⬅️ Thêm vào đây để Seed quét qua
];
```

### Bước 3: Chạy lệnh Seed dữ liệu

Chạy lệnh sau tại terminal để đồng bộ quyền mới vào Database:

```Bash
npm run seed:run
```

### Bước 4: Ghi đè mã quyền (Tùy chọn)

Nếu không muốn dùng mã tự động (như CATEGORY_LIST), hãy dùng Decorator @Permissions. Hệ thống sẽ ưu tiên giá trị này thay vì tự sinh.

```TypeScript
@Permissions('VIEW_ALL_CATEGORY_SPECIAL')
@Get()
async findAll(...) { ... }

```
