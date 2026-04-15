import { Module } from '@nestjs/common';
import { RecommendationsController } from './recommendations.controller';
import { RecommendationsService } from './recommendations.service';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [RecommendationsController],
  // PrismaModule is @Global() so PrismaService is already available,
  // but we list it explicitly here for clarity.
  providers: [RecommendationsService, PrismaService],
  exports: [RecommendationsService],
})
export class RecommendationsModule {}
