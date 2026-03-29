1. Cấu trúc thư mục
   Tất cả mã nguồn nằm trong thư mục src và tuân thủ các quy tắc sau:

common/base/
Nơi chứa base.entity.ts và base.service.ts. Mọi Entity và Service mới bắt buộc phải kế thừa từ các lớp cơ sở này.

configs/
Chứa file app.config.ts quản lý toàn bộ biến môi trường. Tuyệt đối không gọi process.env trực tiếp trong mã nguồn.

constants/
Chứa app.constant.ts để quản lý tập trung các biến tĩnh, Enum và thông báo lỗi.

database/
Bao gồm migrations, seeders và data-source.ts. Đây là nơi quản lý cấu trúc và dữ liệu mẫu của cơ sở dữ liệu.

modules/
Chia theo từng tính năng như Users, Roles, Staffs. Mỗi folder là một module độc lập và phải được đăng ký vào features.module.ts.

seed.ts
File thực thi riêng để đổ dữ liệu mẫu từ terminal, chạy độc lập với ứng dụng chính.

---

2. Hệ thống Scripts
   Sử dụng lệnh npm run [tên_lệnh] để tương tác với hệ thống qua terminal.

Quản lý cấu trúc bảng (Migrations)

npm run db:show: Xem trạng thái các bản Migration.

npm run db:gen -- src/database/migrations/[Tên]: Tạo file cập nhật dựa trên thay đổi của Entity.

npm run db:run: Thực thi cập nhật cấu trúc vào database.

npm run db:revert: Hoàn tác một bước Migration gần nhất.

Quản lý dữ liệu mẫu (Seeders)

npm run db:seed: Đổ dữ liệu mặc định vào database.

Làm mới môi trường (Development)

npm run db:fresh: Xóa toàn bộ bảng, chạy lại Migration và đổ dữ liệu Seed.

---

3. Nguyên tắc phát triển
   Path Alias: Luôn sử dụng đường dẫn tuyệt đối bắt đầu từ src/. Không sử dụng đường dẫn tương đối ../../.

Entity: Đặt trong thư mục entities của từng module và bắt buộc kế thừa từ BaseEntity.

Module: Mọi module mới phải được khai báo vào features.module.ts.

Database: Tuyệt đối không dùng synchronize: true. Mọi thay đổi cấu trúc bảng phải thực hiện qua Migration.

Clean Code: Sử dụng hằng số từ thư mục constants thay vì viết cứng giá trị vào logic xử lý.
