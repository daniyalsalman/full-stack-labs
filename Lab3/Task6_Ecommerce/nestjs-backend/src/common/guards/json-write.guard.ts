import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnsupportedMediaTypeException,
} from '@nestjs/common';

interface GuardRequest {
  method: string;
  headers: Record<string, string | string[] | undefined>;
}

@Injectable()
export class JsonWriteGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<GuardRequest>();
    if (!['POST', 'PUT', 'PATCH'].includes(request.method.toUpperCase())) {
      return true;
    }

    const contentType = request.headers['content-type'];
    if (typeof contentType !== 'string' || !/^application\/json(?:\s*;|$)/i.test(contentType)) {
      throw new UnsupportedMediaTypeException(
        'Write requests must use application/json',
      );
    }
    return true;
  }
}
