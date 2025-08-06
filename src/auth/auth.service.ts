import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from 'src/users/users.service';

type AuthInput = {
  username: string;
  password: string;
};
type SignInData = {
  userId: number;
  userName: string;
};
type AuthResult = {
  accessToken: string;
  user: SignInData;
};

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async authenticate(authInput: AuthInput): Promise<AuthResult> {
    const user = await this.validateUser(authInput);

    if (!user) {
      throw new UnauthorizedException();
    }

    return this.signIn(user);
  }

  async validateUser(authInput: AuthInput): Promise<SignInData | null> {
    const { username, password } = authInput;
    // Implement user validation logic
    const user = await this.usersService.findUserByName(username);

    if (user && user.password === password) {
      return {
        userId: user.userId,
        userName: user.username,
      };
    }

    return null;
  }

  async signIn(user: SignInData): Promise<AuthResult> {
    const tokenPayload = {
      sub: user.userId,
      username: user.userName,
    };

    const accessToken = await this.jwtService.signAsync(tokenPayload);
    return {
      accessToken,
      user,
    };
  }
}
