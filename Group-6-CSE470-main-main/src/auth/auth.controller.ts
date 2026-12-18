import { Body, Controller, Get, HttpCode, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { AuthService } from './auth.service.js';
import { LoginDto, RegisterDto } from './dto/auth.dto.js';
import { CurrentUser, SessionAuthGuard } from './guards/auth.guards.js';
import type { SessionUser } from './session-user.js';

/** Controller: only HTTP concerns (session in/out). All logic lives in AuthService. */
@Controller('api/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() dto: RegisterDto, @Req() req: Request) {
    const user = await this.authService.register(dto);
    await startSession(req, user);
    return { success: true, message: 'Registration complete. You are now logged in.', user };
  }

  @Post('login')
  @HttpCode(200)
  async login(@Body() dto: LoginDto, @Req() req: Request) {
    const user = await this.authService.login(dto);
    await startSession(req, user);
    return { success: true, message: `Welcome back, ${user.name}!`, user };
  }

  @Post('logout')
  @HttpCode(200)
  async logout(@Req() req: Request) {
    await new Promise<void>((resolve) => req.session.destroy(() => resolve()));
    return { success: true, message: 'Logged out.' };
  }

  @Get('me')
  @UseGuards(SessionAuthGuard)
  async me(@CurrentUser() user: SessionUser, @Req() req: Request) {
    const profile = await this.authService.getProfile(user.id);
    // B1: an approval or an accepted invite changes the role in the database; keep the session in step.
    if (profile.role !== user.role) req.session.user = { ...user, role: profile.role };
    return profile;
  }
}

/** New session id on login prevents session-fixation attacks. */
function startSession(req: Request, user: SessionUser): Promise<void> {
  return new Promise((resolve, reject) => {
    req.session.regenerate((err) => {
      if (err) return reject(err);
      req.session.user = user;
      req.session.save((saveErr) => (saveErr ? reject(saveErr) : resolve()));
    });
  });
}
