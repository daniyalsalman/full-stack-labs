import { Injectable, ConflictException, UnauthorizedException, BadRequestException } from '@nestjs/common';
import * as crypto from 'crypto';
import { StoreService } from '../store/store.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(private readonly store: StoreService) {}

  signup(body: SignupDto): { message: string } {
    const { name, email, password } = body;
    if (!name || !email || !password || password.length < 8) {
      throw new BadRequestException('Name, email, and a password of at least 8 characters are required');
    }
    const store = this.store.read();
    const normalizedEmail = email.trim().toLowerCase();

    if (store.users.some((user) => user.email === normalizedEmail)) {
      throw new ConflictException('An account with this email already exists');
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = crypto.scryptSync(password, salt, 64).toString('hex');

    store.users.push({
      name: name.trim(),
      email: normalizedEmail,
      salt,
      passwordHash,
    });
    this.store.write(store);

    return { message: 'Account created' };
  }

  login(body: LoginDto): { message: string; name: string } {
    const { email, password } = body;
    const store = this.store.read();
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const user = store.users.find((u) => u.email === normalizedEmail);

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

