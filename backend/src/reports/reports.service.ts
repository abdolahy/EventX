import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReportDto } from './dto/create-report.dto';

type ReportTarget = 'COMMENT' | 'MESSAGE' | 'USER';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async reportComment(commentId: string, dto: CreateReportDto) {
    const reason = this.normalizeReason(dto.reason);

    await this.ensureReporterExists(dto.reporterUserId);

    const comment = await this.prisma.eventComment.findUnique({
      where: { id: commentId },
      select: { id: true, isDeleted: true },
    });

    if (!comment || comment.isDeleted) {
      throw new NotFoundException('Comment not found');
    }

    return this.createOrGetReport(
      dto.reporterUserId,
      'COMMENT',
      commentId,
      reason,
    );
  }

  async reportMessage(messageId: string, dto: CreateReportDto) {
    const reason = this.normalizeReason(dto.reason);

    await this.ensureReporterExists(dto.reporterUserId);

    const message = await this.prisma.directMessage.findUnique({
      where: { id: messageId },
      select: { id: true },
    });

    if (!message) {
      throw new NotFoundException('Message not found');
    }

    return this.createOrGetReport(
      dto.reporterUserId,
      'MESSAGE',
      messageId,
      reason,
    );
  }

  async reportUser(userId: string, dto: CreateReportDto) {
    const reason = this.normalizeReason(dto.reason);

    await this.ensureReporterExists(dto.reporterUserId);

    if (dto.reporterUserId === userId) {
      throw new BadRequestException('You cannot report yourself');
    }

    const targetUser = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });

    if (!targetUser) {
      throw new NotFoundException('Target user not found');
    }

    return this.createOrGetReport(
      dto.reporterUserId,
      'USER',
      userId,
      reason,
    );
  }

  private normalizeReason(reason: string) {
    const normalized = reason.trim();
    if (!normalized) {
      throw new BadRequestException('Report reason cannot be empty');
    }

    return normalized;
  }

  private async ensureReporterExists(reporterUserId: string) {
    const reporter = await this.prisma.user.findUnique({
      where: { id: reporterUserId },
      select: { id: true },
    });

    if (!reporter) {
      throw new NotFoundException('Reporter user not found');
    }
  }

  private async createOrGetReport(
    reporterUserId: string,
    targetType: ReportTarget,
    targetId: string,
    reason: string,
  ) {
    const existing = await this.prisma.report.findFirst({
      where: {
        reporterUserId,
        targetType,
        targetId,
      },
    });

    if (existing) {
      return {
        ...existing,
        alreadyReported: true,
      };
    }

    const report = await this.prisma.report.create({
      data: {
        reporterUserId,
        targetType,
        targetId,
        reason,
      },
    });

    return {
      ...report,
      alreadyReported: false,
    };
  }
}
