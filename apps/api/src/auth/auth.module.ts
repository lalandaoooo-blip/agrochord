import { Global, Module } from '@nestjs/common';
import { BetterAuthService } from './better-auth.service';
import { EmailService } from './email.service';
import { AuthGuard } from './guards/auth.guard';
import { RolesGuard } from './guards/roles.guard';

@Global()
@Module({
  providers: [EmailService, BetterAuthService, AuthGuard, RolesGuard],
  exports: [EmailService, BetterAuthService, AuthGuard, RolesGuard],
})
export class AuthModule {}
