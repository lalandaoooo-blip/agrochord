import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import {
  UserRole,
  type AcceptStaffInviteResponse,
  type AdminAssetItem,
  type AdminAuditLogItem,
  type AdminFulfillmentQueueItem,
  type AdminHoldingRow,
  type AdminListResponse,
  type AdminOperatorItem,
  type AdminOverviewResponse,
  type AdminSystemWalletResponse,
  type AdminUserRow,
  type ApiSuccessResponse,
  type FarmerApplicationItem,
  type FarmUpdateItem,
  type InviteStaffOperatorResponse,
  type MyFarmerVerificationResponse,
  type StaffInviteItem,
  type UploadImageResponse,
  type VerifyStaffInviteResponse,
} from '@agrochord/types';
import {
  acceptStaffInviteInputSchema,
  adminListQuerySchema,
  advanceFulfillmentOrderInputSchema,
  createAdminAssetInputSchema,
  createFarmUpdateInputSchema,
  createStaffOperatorInputSchema,
  inviteStaffOperatorInputSchema,
  reviewFarmerApplicationInputSchema,
  submitFarmerApplicationInputSchema,
  updateAdminAssetInputSchema,
  updateHoldingStatusInputSchema,
  updateUserKycInputSchema,
  updateUserRoleInputSchema,
  updateUserStatusInputSchema,
  uploadImageInputSchema,
  type AcceptStaffInviteInput,
  type AdminListQueryInput,
  type AdvanceFulfillmentOrderInput,
  type CreateAdminAssetInput,
  type CreateFarmUpdateInput,
  type CreateStaffOperatorInput,
  type InviteStaffOperatorInput,
  type ReviewFarmerApplicationInput,
  type SubmitFarmerApplicationInput,
  type UpdateAdminAssetInput,
  type UpdateHoldingStatusInput,
  type UpdateUserKycInput,
  type UpdateUserRoleInput,
  type UpdateUserStatusInput,
  type UploadImageInput,
} from '@agrochord/validators';
import type { AuthenticatedUser } from '../auth/auth.types';
import {
  CurrentUser,
  Public,
  Roles,
} from '../auth/decorators/auth.decorators';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { AdminService } from './admin.service';

@ApiTags('Admin')
@Controller()
export class AdminController {
  public constructor(private readonly adminService: AdminService) {}

  @Roles(UserRole.ADMIN, UserRole.FARM_OPS)
  @Get('admin/overview')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get Admin / Farm Ops overview metrics' })
  public async getOverview(
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<ApiSuccessResponse<AdminOverviewResponse>> {
    const data = await this.adminService.getOverview(actor.role);
    return { success: true, data, timestamp: new Date().toISOString() };
  }

  @Roles(UserRole.ADMIN, UserRole.FARM_OPS)
  @Get('admin/holdings')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List investor holdings for ops management' })
  public async listHoldings(
    @Query(new ZodValidationPipe(adminListQuerySchema))
    query: AdminListQueryInput,
  ): Promise<ApiSuccessResponse<AdminListResponse<AdminHoldingRow>>> {
    const data = await this.adminService.listHoldings(query);
    return { success: true, data, timestamp: new Date().toISOString() };
  }

  @Roles(UserRole.ADMIN, UserRole.FARM_OPS)
  @Patch('admin/holdings/:id/status')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update holding lifecycle status (e.g. MATURED)' })
  public async updateHoldingStatus(
    @Param('id') holdingId: string,
    @Body(new ZodValidationPipe(updateHoldingStatusInputSchema))
    payload: UpdateHoldingStatusInput,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<ApiSuccessResponse<AdminHoldingRow>> {
    const data = await this.adminService.updateHoldingStatus(
      holdingId,
      payload,
      actor,
    );
    return { success: true, data, timestamp: new Date().toISOString() };
  }

  @Roles(UserRole.ADMIN, UserRole.FARM_OPS)
  @Get('admin/farm-updates')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List all posted farm updates' })
  public async listFarmUpdates(
    @Query(new ZodValidationPipe(adminListQuerySchema))
    query: AdminListQueryInput,
  ): Promise<ApiSuccessResponse<AdminListResponse<FarmUpdateItem>>> {
    const data = await this.adminService.listFarmUpdates(query);
    return { success: true, data, timestamp: new Date().toISOString() };
  }

  @Roles(UserRole.ADMIN, UserRole.FARM_OPS)
  @Post('admin/farm-updates')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Post a new farm update visible to investors' })
  public async createFarmUpdate(
    @Body(new ZodValidationPipe(createFarmUpdateInputSchema))
    payload: CreateFarmUpdateInput,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<ApiSuccessResponse<FarmUpdateItem>> {
    const data = await this.adminService.createFarmUpdate(payload, actor);
    return { success: true, data, timestamp: new Date().toISOString() };
  }

  @Public()
  @Get('assets/:slugOrId/updates')
  @ApiOperation({ summary: 'List public farm updates for an asset' })
  public async listAssetFarmUpdates(
    @Param('slugOrId') slugOrId: string,
  ): Promise<ApiSuccessResponse<FarmUpdateItem[]>> {
    const data = await this.adminService.listAssetFarmUpdates(slugOrId);
    return { success: true, data, timestamp: new Date().toISOString() };
  }

  @Get('holdings/:id/updates')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List farm updates for an owned holding' })
  public async listHoldingFarmUpdates(
    @Param('id') holdingId: string,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<ApiSuccessResponse<FarmUpdateItem[]>> {
    const data = await this.adminService.listHoldingFarmUpdates(
      holdingId,
      actor.id,
    );
    return { success: true, data, timestamp: new Date().toISOString() };
  }

  @Roles(UserRole.ADMIN, UserRole.FARM_OPS)
  @Get('admin/fulfillment-orders')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List processing and delivery fulfillment orders' })
  public async listFulfillmentOrders(
    @Query(new ZodValidationPipe(adminListQuerySchema))
    query: AdminListQueryInput,
  ): Promise<ApiSuccessResponse<AdminListResponse<AdminFulfillmentQueueItem>>> {
    const data = await this.adminService.listFulfillmentOrders(query);
    return { success: true, data, timestamp: new Date().toISOString() };
  }

  @Roles(UserRole.ADMIN, UserRole.FARM_OPS)
  @Patch('admin/fulfillment-orders/:id/status')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Advance fulfillment order status' })
  public async advanceFulfillmentOrder(
    @Param('id') orderId: string,
    @Body(new ZodValidationPipe(advanceFulfillmentOrderInputSchema))
    payload: AdvanceFulfillmentOrderInput,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<ApiSuccessResponse<AdminFulfillmentQueueItem>> {
    const data = await this.adminService.advanceFulfillmentOrder(
      orderId,
      payload,
      actor,
    );
    return { success: true, data, timestamp: new Date().toISOString() };
  }

  @Roles(UserRole.ADMIN, UserRole.FARM_OPS)
  @Get('admin/assets')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List all assets including paused (Admin/Ops)' })
  public async listAssets(): Promise<ApiSuccessResponse<AdminAssetItem[]>> {
    const data = await this.adminService.listAssets();
    return { success: true, data, timestamp: new Date().toISOString() };
  }

  @Roles(UserRole.ADMIN, UserRole.FARM_OPS)
  @Post('admin/assets')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new market asset (Admin/Ops)' })
  public async createAsset(
    @Body(new ZodValidationPipe(createAdminAssetInputSchema))
    payload: CreateAdminAssetInput,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<ApiSuccessResponse<AdminAssetItem>> {
    const data = await this.adminService.createAsset(payload, actor);
    return { success: true, data, timestamp: new Date().toISOString() };
  }

  @Roles(UserRole.ADMIN, UserRole.FARM_OPS)
  @Patch('admin/assets/:id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update or pause/resume an asset (Admin/Ops)' })
  public async updateAsset(
    @Param('id') assetId: string,
    @Body(new ZodValidationPipe(updateAdminAssetInputSchema))
    payload: UpdateAdminAssetInput,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<ApiSuccessResponse<AdminAssetItem>> {
    const data = await this.adminService.updateAsset(assetId, payload, actor);
    return { success: true, data, timestamp: new Date().toISOString() };
  }

  @Roles(UserRole.ADMIN)
  @Get('admin/users')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List platform users and KYC status (Admin only)' })
  public async listUsers(
    @Query(new ZodValidationPipe(adminListQuerySchema))
    query: AdminListQueryInput,
  ): Promise<ApiSuccessResponse<AdminListResponse<AdminUserRow>>> {
    const data = await this.adminService.listUsers(query);
    return { success: true, data, timestamp: new Date().toISOString() };
  }

  @Roles(UserRole.ADMIN)
  @Patch('admin/users/:id/kyc')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Approve or reject user KYC status (Admin only)' })
  public async updateUserKyc(
    @Param('id') userId: string,
    @Body(new ZodValidationPipe(updateUserKycInputSchema))
    payload: UpdateUserKycInput,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<ApiSuccessResponse<AdminUserRow>> {
    const data = await this.adminService.updateUserKyc(userId, payload, actor);
    return { success: true, data, timestamp: new Date().toISOString() };
  }

  @Roles(UserRole.ADMIN)
  @Patch('admin/users/:id/role')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update user role (Admin only)' })
  public async updateUserRole(
    @Param('id') userId: string,
    @Body(new ZodValidationPipe(updateUserRoleInputSchema))
    payload: UpdateUserRoleInput,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<ApiSuccessResponse<AdminUserRow>> {
    const data = await this.adminService.updateUserRole(userId, payload, actor);
    return { success: true, data, timestamp: new Date().toISOString() };
  }

  @Roles(UserRole.ADMIN)
  @Patch('admin/users/:id/status')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Suspend or activate user account (Admin only)' })
  public async updateUserStatus(
    @Param('id') userId: string,
    @Body(new ZodValidationPipe(updateUserStatusInputSchema))
    payload: UpdateUserStatusInput,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<ApiSuccessResponse<AdminUserRow>> {
    const data = await this.adminService.updateUserStatus(
      userId,
      payload,
      actor,
    );
    return { success: true, data, timestamp: new Date().toISOString() };
  }

  @Roles(UserRole.ADMIN)
  @Post('admin/staff')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a Farm Ops or Admin account (Admin only)' })
  public async createStaffOperator(
    @Body(new ZodValidationPipe(createStaffOperatorInputSchema))
    payload: CreateStaffOperatorInput,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<ApiSuccessResponse<AdminOperatorItem>> {
    const data = await this.adminService.createStaffOperator(payload, actor);
    return { success: true, data, timestamp: new Date().toISOString() };
  }

  @Roles(UserRole.ADMIN)
  @Get('admin/wallet/system')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'View Agrochord system wallet and ledger (Admin)' })
  public async getSystemWallet(): Promise<
    ApiSuccessResponse<AdminSystemWalletResponse>
  > {
    const data = await this.adminService.getSystemWallet();
    return { success: true, data, timestamp: new Date().toISOString() };
  }

  @Roles(UserRole.ADMIN)
  @Get('admin/audit-logs')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'View admin and farm ops audit log (Admin only)' })
  public async listAuditLogs(
    @Query(new ZodValidationPipe(adminListQuerySchema))
    query: AdminListQueryInput,
  ): Promise<ApiSuccessResponse<AdminListResponse<AdminAuditLogItem>>> {
    const data = await this.adminService.listAuditLogs(query);
    return { success: true, data, timestamp: new Date().toISOString() };
  }

  @Roles(UserRole.ADMIN, UserRole.FARM_OPS)
  @Post('admin/uploads/image')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Upload farm update or asset image (Admin/Ops)' })
  public async uploadImage(
    @Body(new ZodValidationPipe(uploadImageInputSchema))
    payload: UploadImageInput,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<ApiSuccessResponse<UploadImageResponse>> {
    const data = await this.adminService.uploadImage(payload, actor);
    return { success: true, data, timestamp: new Date().toISOString() };
  }

  @Roles(UserRole.ADMIN)
  @Get('admin/staff/invites')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List staff operator invitations (Admin only)' })
  public async listStaffInvites(): Promise<
    ApiSuccessResponse<StaffInviteItem[]>
  > {
    const data = await this.adminService.listStaffInvites();
    return { success: true, data, timestamp: new Date().toISOString() };
  }

  @Roles(UserRole.ADMIN)
  @Post('admin/staff/invites')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Send email invite to new Admin or Farm Ops' })
  public async inviteStaffOperator(
    @Body(new ZodValidationPipe(inviteStaffOperatorInputSchema))
    payload: InviteStaffOperatorInput,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<ApiSuccessResponse<InviteStaffOperatorResponse>> {
    const data = await this.adminService.inviteStaffOperator(payload, actor);
    return { success: true, data, timestamp: new Date().toISOString() };
  }

  @Roles(UserRole.ADMIN)
  @Delete('admin/staff/invites/:id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Revoke a pending staff invitation (Admin only)' })
  public async revokeStaffInvite(
    @Param('id') inviteId: string,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<ApiSuccessResponse<StaffInviteItem>> {
    const data = await this.adminService.revokeStaffInvite(inviteId, actor);
    return { success: true, data, timestamp: new Date().toISOString() };
  }

  @Public()
  @Get('admin/staff/invites/verify')
  @ApiOperation({ summary: 'Verify a staff invitation token' })
  public async verifyStaffInvite(
    @Query('token') token: string,
  ): Promise<ApiSuccessResponse<VerifyStaffInviteResponse>> {
    const data = await this.adminService.verifyStaffInvite(token);
    return { success: true, data, timestamp: new Date().toISOString() };
  }

  @Public()
  @Post('admin/staff/invites/accept')
  @ApiOperation({ summary: 'Accept invite and set login password' })
  public async acceptStaffInvite(
    @Body(new ZodValidationPipe(acceptStaffInviteInputSchema))
    payload: AcceptStaffInviteInput,
  ): Promise<ApiSuccessResponse<AcceptStaffInviteResponse>> {
    const data = await this.adminService.acceptStaffInvite(payload);
    return { success: true, data, timestamp: new Date().toISOString() };
  }

  @Get('verification/farmer')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user Verified Farmer status' })
  public async getMyFarmerVerification(
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<ApiSuccessResponse<MyFarmerVerificationResponse>> {
    const data = await this.adminService.getMyFarmerVerification(actor.id);
    return { success: true, data, timestamp: new Date().toISOString() };
  }

  @Post('verification/farmer')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Submit Verified Farmer application' })
  public async submitFarmerApplication(
    @Body(new ZodValidationPipe(submitFarmerApplicationInputSchema))
    payload: SubmitFarmerApplicationInput,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<ApiSuccessResponse<MyFarmerVerificationResponse>> {
    const data = await this.adminService.submitFarmerApplication(
      actor.id,
      payload,
    );
    return { success: true, data, timestamp: new Date().toISOString() };
  }

  @Roles(UserRole.ADMIN)
  @Get('admin/farmer-applications')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List Verified Farmer applications (Admin only)' })
  public async listFarmerApplications(
    @Query(new ZodValidationPipe(adminListQuerySchema))
    query: AdminListQueryInput,
  ): Promise<ApiSuccessResponse<AdminListResponse<FarmerApplicationItem>>> {
    const data = await this.adminService.listFarmerApplications(query);
    return { success: true, data, timestamp: new Date().toISOString() };
  }

  @Roles(UserRole.ADMIN)
  @Patch('admin/farmer-applications/:id/review')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Approve or reject a farmer application (Admin)' })
  public async reviewFarmerApplication(
    @Param('id') applicationId: string,
    @Body(new ZodValidationPipe(reviewFarmerApplicationInputSchema))
    payload: ReviewFarmerApplicationInput,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<ApiSuccessResponse<FarmerApplicationItem>> {
    const data = await this.adminService.reviewFarmerApplication(
      applicationId,
      payload,
      actor,
    );
    return { success: true, data, timestamp: new Date().toISOString() };
  }
}
