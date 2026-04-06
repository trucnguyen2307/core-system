import { DataSource } from 'typeorm';
import { Staff } from './src/modules/admin/staffs/staffs.entity';
import { Role } from './src/modules/admin/roles/roles.entity';
import { StaffStatus } from './src/common/enums/staff-status.enum';
import * as bcrypt from 'bcrypt';

const AppDataSource = new DataSource({
  type: 'mysql',
  host: 'localhost',
  port: 3306,
  username: 'root',
  password: '123456',
  database: 'core_system',
  entities: [__dirname + '/src/**/*.entity{.ts,.js}'],
  synchronize: true,
});

async function seed() {
  await AppDataSource.initialize();

  const staffRepo = AppDataSource.getRepository(Staff);
  const roleRepo = AppDataSource.getRepository(Role);

  // 🔥 LẤY ROLE ADMIN (QUAN TRỌNG)
  const role = await roleRepo.findOne({
    where: { name: 'ADMIN' },
  });

  if (!role) {
    console.log('❌ Chưa có role ADMIN → tạo trong DB trước');
    process.exit();
  }

  const exist = await staffRepo.findOne({
    where: { email: 'admin@gmail.com' },
  });

  if (!exist) {
    const hash = await bcrypt.hash('123', 10);

    await staffRepo.save({
      email: 'admin@gmail.com',
      password: hash,
      status: StaffStatus.ACTIVE,
      role: role, // 🔥 FIX QUAN TRỌNG
    });

    console.log('✅ Admin created');
  } else {
    console.log('⚠️ Admin already exists');
  }

  process.exit();
}

seed();