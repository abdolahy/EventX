import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateReportDto } from './dto/create-report.dto';

type ReportTarget = 'COMMENT' | 'MESSAGE' | 'USER';
type NotifiedReportTarget = 'MESSAGE' | 'USER';

type ReporterSummary = {
  id: string;
  username: string | null;
  firstName: string;
  lastName: string;
};

@Injectable()
export class ReportsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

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

    const reporter = await this.ensureReporterExists(dto.reporterUserId);

    const message = await this.prisma.directMessage.findUnique({
      where: { id: messageId },
      select: {
        id: true,
        senderId: true,
        receiverId: true,
      },
    });

    if (!message) {
      throw new NotFoundException('Message not found');
    }

    const report = await this.createOrGetReport(
      dto.reporterUserId,
      'MESSAGE',
      messageId,
      reason,
    );

    if (!report.alreadyReported) {
      await this.notifyAdminsAboutReport({
        reportId: report.id,
        targetType: 'MESSAGE',
        targetId: messageId,
        reason,
        reporter,
        extraMetadata: {
          messageId,
          senderId: message.senderId,
          receiverId: message.receiverId,
        },
      });
    }

    return report;
  }

  async reportUser(userId: string, dto: CreateReportDto) {
    const reason = this.normalizeReason(dto.reason);

    const reporter = await this.ensureReporterExists(dto.reporterUserId);

    if (dto.reporterUserId === userId) {
      throw new BadRequestException('You cannot report yourself');
    }

    const targetUser = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        firstName: true,
        lastName: true,
      },
    });

    if (!targetUser) {
      throw new NotFoundException('Target user not found');
    }

    const report = await this.createOrGetReport(
      dto.reporterUserId,
      'USER',
      userId,
      reason,
    );

    if (!report.alreadyReported) {
      await this.notifyAdminsAboutReport({
        reportId: report.id,
        targetType: 'USER',
        targetId: userId,
        reason,
        reporter,
        extraMetadata: {
          reportedUserId: targetUser.id,
          reportedUsername: targetUser.username,
        },
      });
    }

    return report;
  }

  private normalizeReason(reason: string) {
    const normalized = reason.trim();
    if (!normalized) {
      throw new BadRequestException('Report reason cannot be empty');
    }

    return normalized;
  }

  private async ensureReporterExists(reporterUserId: string): Promise<ReporterSummary> {
    const reporter = await this.prisma.user.findUnique({
      where: { id: reporterUserId },
      select: {
        id: true,
        username: true,
        firstName: true,
        lastName: true,
      },
    });

    if (!reporter) {
      throw new NotFoundException('Reporter user not found');
    }

    return reporter;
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

  private async notifyAdminsAboutReport(params: {
    reportId: string;
    targetType: NotifiedReportTarget;
    targetId: string;
    reason: string;
    reporter: ReporterSummary;
    extraMetadata?: Record<string, unknown>;
  }) {
    const admins = await this.prisma.user.findMany({
      where: {
        role: 'SUPER_ADMIN',
      },
      select: {
        id: true,
      },
    });

    if (admins.length === 0) {
      return;
    }

    const reporterDisplay = this.getUserDisplayName(params.reporter);
    const targetLabel =
      params.targetType === 'MESSAGE' ? 'a direct message' : 'a user profile';

    await Promise.all(
      admins.map((admin: { id: string }) =>
        this.notificationsService.create({
          userId: admin.id,
          type: 'GENERAL',
          title: `${params.targetType} report submitted`,
          message: `${reporterDisplay} reported ${targetLabel}: ${this.truncate(params.reason, 150)}`,
          metadata: {
            kind: 'REPORT',
            reportId: params.reportId,
            targetType: params.targetType,
            targetId: params.targetId,
            reporterUserId: params.reporter.id,
            reason: params.reason,
            ...params.extraMetadata,
          },
        }),
      ),
    );
  }

  private getUserDisplayName(user: ReporterSummary) {
    if (user.username) {
      return user.username;
    }

    const fullName = `${user.firstName} ${user.lastName}`.trim();
    return fullName || user.id;
  }

  private truncate(value: string, limit: number) {
    if (value.length <= limit) {
      return value;
    }

    return `${value.slice(0, limit - 3)}...`;
  }
}
