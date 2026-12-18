import {
  CanActivate,
  createParamDecorator,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { UserRole } from '../../entities/user.entity.js';
import type { SessionUser } from '../session-user.js';

const ROLES_KEY = 'roles';

/** Marks a route as limited to some roles, e.g. @Roles(UserRole.Moderator). Admins always pass. */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);

/** Injects the logged-in user (or undefined) into a controller method parameter. */
export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext): SessionUser | undefined => {
  const request = ctx.switchToHttp().getRequest<Request>();
  return request.session?.user;
});

/** Rejects the request with 401 unless someone is logged in. */
@Injectable()
export class SessionAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    if (!request.session?.user) {
      throw new UnauthorizedException('Please log in first.');
    }
    return true;
  }
}

/** Rejects the request with 403 unless the user's role is listed in @Roles(...). Use after SessionAuthGuard. */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<UserRole[] | undefined>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required || required.length === 0) return true;

    const user = context.switchToHttp().getRequest<Request>().session?.user;
    if (!user) throw new UnauthorizedException('Please log in first.');
    if (user.role === UserRole.Admin || required.includes(user.role)) return true;

    throw new ForbiddenException(`This action needs one of these roles: ${required.join(', ')}.`);
  }
}
