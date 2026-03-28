import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';

export const databaseConfig = {
  inject: [ConfigService],
  useFactory: (config: ConfigService): TypeOrmModuleOptions => {
    const dbType = config.get<'mysql' | 'mssql'>('DB_TYPE', 'mysql');

    return {
      type: dbType,
      host: config.get<string>('DB_HOST'),
      port: config.get<number>('DB_PORT'),
      username: config.get<string>('DB_USER'),
      password: config.get<string>('DB_PASS'),
      database: config.get<string>('DB_NAME'),
      entities: [__dirname + '/../modules/**/*.entity{.ts,.js}'],
      // Tự động tạo bảng (chỉ dùng khi Dev)
      synchronize: true,
      extra:
        dbType === 'mssql'
          ? {
              options: {
                encrypt: false,
                trustServerCertificate: true,
              },
            }
          : {},
    };
  },
};
