import { DataSource } from 'typeorm';
import { createTypeOrmOptionsFromEnv } from './typeorm-options';

export const AppDataSource = new DataSource({
  ...createTypeOrmOptionsFromEnv(process.env),
  entities: ['src/modules/**/*.entity{.ts,.js}'],
  migrations: ['src/database/migrations/*{.ts,.js}'],
});
