import { Module } from '@nestjs/common';
import { SystemConfigModule } from './config.module';
import { FeatureModule } from './modules/feature.module';

@Module({
  imports: [SystemConfigModule, FeatureModule],
})
export class AppModule {}
