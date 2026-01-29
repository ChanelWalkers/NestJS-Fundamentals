import { ConflictException, Injectable, UnauthorizedException, UnprocessableEntityException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { isNotFoundPrismaError, isUniquePrismaError } from 'src/shared/helpers';
import { HashingService } from 'src/shared/services/hashing.service';
import { PrismaService } from 'src/shared/services/prisma/prisma.service';
import { TokenService } from 'src/shared/services/token/token.service';
import { LoginBodyDTO, RegisterBodyDTO } from 'src/shared/shared.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly hashingService: HashingService,
    private readonly prismaService: PrismaService,
    private readonly tokenService: TokenService,
  ) {}

  async register(body: RegisterBodyDTO) {
    try {
      const result = this.prismaService.user.create({
        data: {
          email: body.email,
          name: body.name,
          password: await this.hashingService.hashPwd(body.password),
        },
      });
      return result;
    } catch (error) {
      if (isUniquePrismaError(error)) {
        throw new ConflictException('Email da ton tai');
      }
      throw error;
    }
  }

  async login(body: LoginBodyDTO) {
    const user = await this.prismaService.user.findUnique({
      where: {
        email: body.email,
      },
    });

    if (!user) {
      throw new UnauthorizedException('Account does not Exist');
    }

    const isPasswordMatched = await this.hashingService.compare(body.password, user.password);
    if (!isPasswordMatched) {
      throw new UnprocessableEntityException([
        {
          field: 'password',
          message: 'Mat khau khong dung',
        },
      ]);
    }

    const { accessToken, refreshToken } = await this.generateToken({ userId: user.id });
    return { accessToken, refreshToken };
  }

  async generateToken(payload: { userId: number }) {
    const [accessToken, refreshToken] = await Promise.all([
      this.tokenService.signAccessToken(payload),
      this.tokenService.signRefreshToken(payload),
    ]);

    const decodedRefreshToken = await this.tokenService.verifyRefreshToken(refreshToken);

    await this.prismaService.refreshToken.create({
      data: {
        expiresAt: new Date(decodedRefreshToken.exp * 1000),
        userId: decodedRefreshToken.userId,
        token: refreshToken,
      },
    });

    return { accessToken, refreshToken };
  }

  async generateRefreshToken(refreshToken: string) {
    try {
      const { userId } = await this.tokenService.verifyRefreshToken(refreshToken);

      await this.prismaService.refreshToken.findUniqueOrThrow({
        where: {
          token: refreshToken,
        },
      });

      await this.prismaService.refreshToken.delete({
        where: {
          token: refreshToken,
        },
      });

      return await this.generateToken({ userId: userId });
    } catch (error) {
      if (isNotFoundPrismaError(error)) {
        throw new UnauthorizedException('Refresh token has been revoked');
      }
      throw new UnauthorizedException();
    }
  }

  async logout(refreshToken: string) {
    try {
      await this.tokenService.verifyRefreshToken(refreshToken);

      await this.prismaService.refreshToken.delete({
        where: {
          token: refreshToken,
        },
      });

      return { message: 'Logout successfully!' };
    } catch (error) {
      if (isNotFoundPrismaError(error)) {
        throw new UnauthorizedException('Refresh token has been revoked');
      }
      throw new UnauthorizedException();
    }
  }
}
