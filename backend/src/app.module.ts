import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { AnalyticsModule } from './analytics/analytics.module';
import { AuthModule } from './auth/auth.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { validateEnv } from './config/env.validation';
import { ExercisesModule } from './exercises/exercises.module';
import { HealthModule } from './health/health.module';
import { PersonalRecordsModule } from './personal-records/personal-records.module';
import { PrismaModule } from './prisma/prisma.module';
import { RecommendationsModule } from './recommendations/recommendations.module';
import { SetsModule } from './sets/sets.module';
import { StreaksModule } from './streaks/streaks.module';
import { UserSettingsModule } from './user-settings/user-settings.module';
import { UsersModule } from './users/users.module';
import { WorkoutExercisesModule } from './workout-exercises/workout-exercises.module';
import { WorkoutTemplatesModule } from './workout-templates/workout-templates.module';
import { WorkoutsModule } from './workouts/workouts.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    PrismaModule,
    AuthModule,
    UsersModule,
    WorkoutsModule,
    WorkoutExercisesModule,
    WorkoutTemplatesModule,
    ExercisesModule,
    HealthModule,
    SetsModule,
    PersonalRecordsModule,
    UserSettingsModule,
    StreaksModule,
    AnalyticsModule,
    RecommendationsModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
