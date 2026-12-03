import { Injectable, ConflictException, UnauthorizedException, BadRequestException } from '@nestjs/common';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async signup(body: SignupDto): Promise<{ message: string }> {
    const { name, email, password } = body;
    if (!name || !email || !password || password.length < 8) {
      throw new BadRequestException('Name, email, and a password of at least 8 characters are required');
    }
    const normalizedEmail = email.trim().toLowerCase();

    const existing = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });
    if (existing) {
      throw new ConflictException('An account with this email already exists');
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = crypto.scryptSync(password, salt, 64).toString('hex');

    await this.prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        salt,
        passwordHash,
      },
    });

    return { message: 'Account created' };
  }

  async login(body: LoginDto): Promise<{ message: string; name: string }> {
    const { email, password } = body;
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user || !password) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const passwordHash = crypto.scryptSync(password, user.salt, 64).toString('hex');
    const hashBuffer = Buffer.from(passwordHash, 'hex');
    const storedBuffer = Buffer.from(user.passwordHash, 'hex');

    if (!crypto.timingSafeEqual(hashBuffer, storedBuffer)) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return { message: 'Logged in', name: user.name };
  }
}
