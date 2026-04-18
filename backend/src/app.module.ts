import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { ScheduleModule } from '@nestjs/schedule';
import { join } from 'path';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { AdminModule } from './admin/admin.module';
import { EventsModule } from './events/events.module';
import { BookingsModule } from './bookings/bookings.module';
import { NotificationsModule } from './notifications/notifications.module';
import { UploadsModule } from './uploads/uploads.module';
import { OrganizationsModule } from './organizations/organizations.module';
import { CommentsModule } from './comments/comments.module';
import { ReportsModule } from './reports/reports.module';
import { RecommendationsModule } from './recommendations/recommendations.module';
import { MetricsModule } from './metrics/metrics.module';
import { FriendsModule } from './friends/friends.module';
import { ProfileModule } from './profile/profile.module';

@Module({
  imports: [
    // Global config — reads .env
    ConfigModule.forRoot({ isGlobal: true }),

    // Scheduler for cron jobs
    ScheduleModule.forRoot(),

    // Serve static files from /public
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'public'),
      serveRoot: '/',
      exclude: ['/api/(.*)'],
    }),

    // Infrastructure
    PrismaModule,

    // Feature modules
    AuthModule,
    UsersModule,
    AdminModule,
    OrganizationsModule,
    EventsModule,
    BookingsModule,
    CommentsModule,
    NotificationsModule,
    ReportsModule,
    RecommendationsModule,
    UploadsModule,
    ProfileModule,
    FriendsModule,
    MetricsModule,
  ],
})
export class AppModule { }
