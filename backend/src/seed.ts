import { NestFactory } from '@nestjs/core';

import { Logger } from '@nestjs/common';
import { SeederService } from './database/seeders/seeder.service';
import { SeederModule } from './database/seeders/seeder.module';

async function bootstrap() {
  const appContext = await NestFactory.createApplicationContext(SeederModule);
  const logger = new Logger('Seeder');
  const seeder = appContext.get(SeederService);

  try {
    logger.log('Starting seeding...');
    await seeder.run();
    logger.log('Seeding completed successfully!');
  } catch (error) {
    logger.error('Seeding failed!');
    console.error(error);
  } finally {
    await appContext.close();
  }
}

bootstrap().catch((err) => {
  console.error('Fatal error during seeding:');
  console.error(err);
  process.exit(1);
});
