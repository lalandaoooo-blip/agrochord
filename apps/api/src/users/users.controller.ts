import { Body, Controller, Delete, Get, Patch } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type {
  ApiSuccessResponse,
  DeleteCurrentUserAccountResult,
} from '@agrochord/types';
import {
  type DeleteAccountInput,
  deleteAccountInputSchema,
  type UpdateProfileInput,
  updateProfileInputSchema,
} from '@agrochord/validators';
import type { AuthenticatedUser } from '../auth/auth.types';
import {
  CurrentUser,
  RequireFreshSession,
} from '../auth/decorators/auth.decorators';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { type UserProfileSummary, UsersService } from './users.service';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  public constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({
    summary: 'Get authenticated user profile and NGN wallet summary',
  })
  @ApiResponse({
    status: 200,
    description: 'Authenticated user profile with NGN wallet balances',
  })
  @ApiResponse({ status: 401, description: 'Authentication required' })
  @ApiResponse({ status: 403, description: 'Email verification required' })
  public async getCurrentUserProfile(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
  ): Promise<ApiSuccessResponse<UserProfileSummary>> {
    const profile = await this.usersService.getProfileWithWallet(
      authenticatedUser.id,
    );

    return {
      success: true,
      data: profile,
      timestamp: new Date().toISOString(),
    };
  }

  @Patch('me')
  @ApiOperation({
    summary: 'Update authenticated user full name and phone number',
  })
  @ApiResponse({
    status: 200,
    description: 'Updated user profile and wallet summary',
  })
  @ApiResponse({ status: 400, description: 'Invalid profile input' })
  @ApiResponse({ status: 409, description: 'Phone number already in use' })
  public async updateCurrentUserProfile(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
    @Body(new ZodValidationPipe(updateProfileInputSchema))
    payload: UpdateProfileInput,
  ): Promise<ApiSuccessResponse<UserProfileSummary>> {
    const profile = await this.usersService.updateProfile(
      authenticatedUser.id,
      payload,
    );

    return {
      success: true,
      data: profile,
      timestamp: new Date().toISOString(),
    };
  }

  @Delete('me')
  @RequireFreshSession()
  @ApiOperation({
    summary:
      'Deactivate authenticated user account after password and balance checks',
  })
  @ApiResponse({
    status: 200,
    description: 'Account deactivated and active sessions revoked',
  })
  @ApiResponse({ status: 400, description: 'Incorrect password confirmation' })
  @ApiResponse({
    status: 409,
    description: 'Non-zero wallet balance or active holdings exist',
  })
  public async deactivateCurrentUserAccount(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
    @Body(new ZodValidationPipe(deleteAccountInputSchema))
    payload: DeleteAccountInput,
  ): Promise<ApiSuccessResponse<DeleteCurrentUserAccountResult>> {
    const result = await this.usersService.deactivateAccount(
      authenticatedUser.id,
      payload,
    );

    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };
  }
}
