import { Global, Module } from '@nestjs/common';
import { HashingService } from './services/hashing.service';
import { PrismaService } from './services/prisma/prisma.service';
import { JwtModule } from '@nestjs/jwt';
import { TokenService } from './services/token/token.service';
import { APP_GUARD } from '@nestjs/core';
import { AuthenticationGuard } from './guards/authentication.guard';
import { AccessTokenGuard } from './guards/access.token.guard';
import { ApiKeyGuard } from './guards/api.key.guard';

const sharedServices = [HashingService, PrismaService, TokenService, AccessTokenGuard, ApiKeyGuard];

@Global()
@Module({
  providers: [
    ...sharedServices,
    {
      provide: APP_GUARD,
      useClass: AuthenticationGuard,
    },
  ],
  exports: sharedServices,
  imports: [JwtModule],
})
export class SharedModule {}
