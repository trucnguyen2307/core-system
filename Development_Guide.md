

# Hướng dẫn phát triển nhanh trong core-system

## 1. Tạo Entity
- Định nghĩa class Entity kế thừa `BaseEntity` (nếu có).
- Ví dụ:
  ```typescript
  @Entity()
  export class User extends BaseEntity {
    @PrimaryGeneratedColumn()
    id: number;
  
    @Column()
    name: string;
  }
  ```

## 2. Tạo DTO (Create / Update)
- Tạo class DTO cho tạo mới và cập nhật.
- Sử dụng decorator `@ApiProperty` để hiển thị trên Swagger.
- Ví dụ:
  ```typescript
  export class CreateUserDto {
    @ApiProperty()
    name: string;
  }
  export class UpdateUserDto {
    @ApiProperty({ required: false })
    name?: string;
  }
  ```

## 3. Tạo Service (có thể kế thừa BaseService)
- Kế thừa `BaseService<Entity>` nếu phù hợp.
- Inject Repository qua constructor.
- Ví dụ:
  ```typescript
  @Injectable()
  export class UserService extends BaseService<User> {
    constructor(
      @InjectRepository(User) repo: Repository<User>,
    ) {
      super(repo);
    }
  }
  ```

## 4. Tạo Controller (có thể kế thừa BaseController)
- Kế thừa `BaseController<Entity, CreateDto, UpdateDto>` nếu phù hợp.
- Sử dụng decorator `@ApiTags` để hiển thị trên Swagger.
- Ví dụ:
  ```typescript
  @ApiTags('users')
  @Controller('users')
  export class UserController extends BaseController<User, CreateUserDto, UpdateUserDto> {
    constructor(private readonly userService: UserService) {
      super(userService);
    }
  }
  ```

## 5. Tạo Module và import các phần trên
- Đăng ký Entity trong `TypeOrmModule.forFeature`.
- Import Service, Controller.
- Ví dụ:
  ```typescript
  @Module({
    imports: [TypeOrmModule.forFeature([User])],
    controllers: [UserController],
    providers: [UserService],
  })
  export class UserModule {}
  ```

## 6. Thêm Swagger (decorator + cấu hình Swagger trong main.ts)
- Thêm decorator `@ApiProperty`, `@ApiTags` vào DTO/Controller.
- Cấu hình Swagger trong `main.ts`:
  ```typescript
  import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
  // ...
  const config = new DocumentBuilder()
    .setTitle('Core System API')
    .setVersion('1.0')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);
  ```

---
> Tham khảo thêm NestJS docs: https://docs.nestjs.com/