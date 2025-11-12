import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { McpController } from './mcp/mcp.controller';
import { AttendanceService } from './services/attendance.service';
import { GithubService } from './services/github.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
  ],
  controllers: [McpController],
  providers: [AttendanceService, GithubService],
})
export class AppModule {}

