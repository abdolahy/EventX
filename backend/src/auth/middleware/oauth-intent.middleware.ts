import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class OAuthIntentMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const intent = (req.query.intent as string) || 'user';
    (req as any).oauthIntent = intent;
    next();
  }
}
