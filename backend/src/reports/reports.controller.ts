import {
  Body,
  Controller,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateReportDto } from './dto/create-report.dto';
import { ReportsService } from './reports.service';

@ApiTags('Reports')
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Post('comments/:commentId')
  @ApiOperation({ summary: 'Report a comment' })
  reportComment(
    @Param('commentId', ParseUUIDPipe) commentId: string,
    @Body() dto: CreateReportDto,
  ) {
    return this.reportsService.reportComment(commentId, dto);
  }

  @Post('messages/:messageId')
  @ApiOperation({ summary: 'Report a direct message' })
  reportMessage(
    @Param('messageId', ParseUUIDPipe) messageId: string,
    @Body() dto: CreateReportDto,
  ) {
    return this.reportsService.reportMessage(messageId, dto);
  }

  @Post('users/:userId')
  @ApiOperation({ summary: 'Report a user' })
  reportUser(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Body() dto: CreateReportDto,
  ) {
    return this.reportsService.reportUser(userId, dto);
  }
}
