import { appConfig } from 'src/configs/app.config';
import { DataSource, DataSourceOptions } from 'typeorm';

export const AppDataSource = new DataSource(
  appConfig.database as DataSourceOptions,
);
