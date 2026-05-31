import type { ITokenService } from '../ports/ITokenService';
import { DomainError } from '../../domain/errors/DomainError';

export interface AdminLoginInput {
  username: string;
  password: string;
}
export interface AdminLoginOutput {
  token: string;
  username: string;
}

const TOKEN_TTL_SEC = 60 * 60 * 24 * 7;

// Admin login — env'dagi username/password bilan solishtiradi.
// Production'da DB jadvali va bcrypt hash bilan almashtirilishi tavsiya etiladi.
export class AdminLoginUseCase {
  constructor(
    private readonly tokens: ITokenService,
    private readonly adminUsername: string,
    private readonly adminPassword: string
  ) {}

  execute({ username, password }: AdminLoginInput): AdminLoginOutput {
    if (username !== this.adminUsername || password !== this.adminPassword) {
      throw new DomainError("Login yoki parol noto'g'ri");
    }
    const token = this.tokens.sign({ sub: `admin:${username}`, role: 'ADMIN' }, TOKEN_TTL_SEC);
    return { token, username };
  }
}
