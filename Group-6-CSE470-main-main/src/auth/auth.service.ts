import { ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcryptjs';
import type { Repository } from 'typeorm';
import { businessRules } from '../common/rules.config.js';
import { User, UserRole } from '../entities/user.entity.js';
import type { LoginDto, RegisterDto } from './dto/auth.dto.js';
import type { SessionUser } from './session-user.js';

const BCRYPT_ROUNDS = 10;

@Injectable()
export class AuthService {
  constructor(@InjectRepository(User) private readonly users: Repository<User>) {}

  async register(dto: RegisterDto): Promise<SessionUser> {
    const email = dto.email.trim().toLowerCase();
    if (await this.users.existsBy({ email })) {
      throw new ConflictException('An account with this email already exists.');
    }

    const user = await this.users.save(
      this.users.create({
        name: dto.name.trim(),
        email,
        passwordHash: await bcrypt.hash(dto.password, BCRYPT_ROUNDS),
        role: UserRole.Customer, // new sign-ups are always customers; admins promote others
        trustScore: businessRules.baselineTrust,
      }),
    );
    return this.toSessionUser(user);
  }

  async login(dto: LoginDto): Promise<SessionUser> {
    // passwordHash has select:false, so ask for it explicitly here and nowhere else.
    const user = await this.users
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email: dto.email.trim().toLowerCase() })
      .getOne();

    // Same message for "no such user" and "wrong password" so attackers cannot probe emails.
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Email or password is incorrect.');
    }
    return this.toSessionUser(user);
  }

  /** Fresh profile from the database (trust score changes while the user is logged in). */
  async getProfile(userId: number) {
    const user = await this.users.findOneBy({ id: userId });
    if (!user) throw new NotFoundException('User not found.');
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      trustScore: user.trustScore,
      brandId: user.brandId,
    };
  }

  private toSessionUser(user: User): SessionUser {
    return { id: user.id, name: user.name, email: user.email, role: user.role };
  }
}
