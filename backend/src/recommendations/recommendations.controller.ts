import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Headers,
  Res,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { Response } from 'express';
import { RecommendationsService } from './recommendations.service';

@ApiTags('Recommendations')
@Controller('recommendations')
export class RecommendationsController {
  constructor(private readonly recommendationsService: RecommendationsService) {}

  @Get('events')
  @ApiOperation({ summary: 'Get all events from recommendation service' })
  async getEvents(@Res() res: Response) {
    const result = await this.recommendationsService.getEvents();
    return res.status(result.status).json(result.data);
  }

  @Post('login')
  @ApiOperation({ summary: 'Login to recommendation service' })
  async login(
    @Body() body: { username: string; password: string },
    @Res() res: Response,
  ) {
    const result = await this.recommendationsService.login(
      body.username,
      body.password,
    );

    if (result.setCookie) {
      res.setHeader('Set-Cookie', result.setCookie);
    }

    return res.status(result.status).json(result.data);
  }

  @Get()
  @ApiOperation({ summary: 'Get personalized event recommendations' })
  async getRecommendations(
    @Headers('cookie') cookie: string,
    @Res() res: Response,
  ) {
    const result = await this.recommendationsService.getRecommendations(
      cookie ?? '',
    );
    return res.status(result.status).json(result.data);
  }

  @Post('events/:eventId/action')
  @ApiOperation({ summary: 'Record an event action (view, like, dislike, attend)' })
  async eventAction(
    @Param('eventId') eventId: string,
    @Body() body: { action: string; duration?: number },
    @Headers('cookie') cookie: string,
    @Res() res: Response,
  ) {
    const result = await this.recommendationsService.eventAction(
      eventId,
      body.action,
      cookie ?? '',
      body.duration,
    );
    return res.status(result.status).json(result.data);
  }

  @Post('preferences')
  @ApiOperation({ summary: 'Update user preference segments' })
  async updatePreferences(
    @Body() body: { segments: string[] },
    @Headers('cookie') cookie: string,
    @Res() res: Response,
  ) {
    const result = await this.recommendationsService.updatePreferences(
      body.segments,
      cookie ?? '',
    );
    return res.status(result.status).json(result.data);
  }
}
