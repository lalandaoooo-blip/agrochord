import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type {
  ApiSuccessResponse,
  NigerianBankOption,
  PaginatedResponse,
  SavedBankAccountItem,
  WalletLedgerTransactionItem,
  WalletSummaryResponse,
} from '@agrochord/types';
import {
  type CreateBankAccountInput,
  createBankAccountInputSchema,
  type DevCreditWalletInput,
  devCreditWalletInputSchema,
  type WalletTransactionsQueryInput,
  walletTransactionsQuerySchema,
} from '@agrochord/validators';
import type { AuthenticatedUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/decorators/auth.decorators';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { WalletService } from './wallet.service';

@ApiTags('Wallet')
@ApiBearerAuth()
@Controller('wallet')
export class WalletController {
  public constructor(private readonly walletService: WalletService) {}

  @Get()
  @ApiOperation({ summary: 'Get authenticated user NGN wallet summary' })
  @ApiResponse({ status: 200, description: 'Wallet balance summary' })
  public async getWalletSummary(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
  ): Promise<ApiSuccessResponse<WalletSummaryResponse>> {
    const summary = await this.walletService.getWalletSummary(
      authenticatedUser.id,
    );
    return {
      success: true,
      data: summary,
      timestamp: new Date().toISOString(),
    };
  }

  @Get('transactions')
  @ApiOperation({ summary: 'List paginated ledger transactions for caller' })
  @ApiResponse({ status: 200, description: 'Paginated ledger transactions' })
  public async listTransactions(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
    @Query(new ZodValidationPipe(walletTransactionsQuerySchema))
    query: WalletTransactionsQueryInput,
  ): Promise<ApiSuccessResponse<PaginatedResponse<WalletLedgerTransactionItem>>> {
    const transactions = await this.walletService.listTransactions(
      authenticatedUser.id,
      query,
    );
    return {
      success: true,
      data: transactions,
      timestamp: new Date().toISOString(),
    };
  }

  @Get('transactions/:id')
  @ApiOperation({ summary: 'Get single wallet transaction receipt details' })
  @ApiResponse({ status: 200, description: 'Transaction receipt details' })
  @ApiResponse({ status: 404, description: 'Transaction not found' })
  public async getTransactionById(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
    @Param('id') transactionId: string,
  ): Promise<ApiSuccessResponse<WalletLedgerTransactionItem>> {
    const transaction = await this.walletService.getTransactionById(
      authenticatedUser.id,
      transactionId,
    );
    return {
      success: true,
      data: transaction,
      timestamp: new Date().toISOString(),
    };
  }

  @Get('banks')
  @ApiOperation({ summary: 'List supported Nigerian banks for payouts' })
  @ApiResponse({ status: 200, description: 'Supported Nigerian banks' })
  public getSupportedBanks(): ApiSuccessResponse<NigerianBankOption[]> {
    return {
      success: true,
      data: this.walletService.listSupportedBanks(),
      timestamp: new Date().toISOString(),
    };
  }

  @Get('bank-accounts')
  @ApiOperation({ summary: 'List saved bank accounts for caller' })
  @ApiResponse({ status: 200, description: 'Saved bank accounts' })
  public async listBankAccounts(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
  ): Promise<ApiSuccessResponse<SavedBankAccountItem[]>> {
    const accounts = await this.walletService.listBankAccounts(
      authenticatedUser.id,
    );
    return {
      success: true,
      data: accounts,
      timestamp: new Date().toISOString(),
    };
  }

  @Post('bank-accounts')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Save a 10-digit NUBAN bank account' })
  @ApiResponse({ status: 201, description: 'Bank account created' })
  @ApiResponse({ status: 409, description: 'Duplicate bank account' })
  public async createBankAccount(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
    @Body(new ZodValidationPipe(createBankAccountInputSchema))
    payload: CreateBankAccountInput,
  ): Promise<ApiSuccessResponse<SavedBankAccountItem>> {
    const account = await this.walletService.createBankAccount(
      authenticatedUser.id,
      payload,
    );
    return {
      success: true,
      data: account,
      timestamp: new Date().toISOString(),
    };
  }

  @Patch('bank-accounts/:id/default')
  @ApiOperation({ summary: 'Set a saved bank account as default payout account' })
  @ApiResponse({ status: 200, description: 'Default bank account updated' })
  @ApiResponse({ status: 404, description: 'Bank account not found' })
  public async setDefaultBankAccount(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
    @Param('id') bankAccountId: string,
  ): Promise<ApiSuccessResponse<SavedBankAccountItem>> {
    const account = await this.walletService.setDefaultBankAccount(
      authenticatedUser.id,
      bankAccountId,
    );
    return {
      success: true,
      data: account,
      timestamp: new Date().toISOString(),
    };
  }

  @Delete('bank-accounts/:id')
  @ApiOperation({ summary: 'Delete a saved bank account' })
  @ApiResponse({ status: 200, description: 'Bank account deleted' })
  @ApiResponse({ status: 404, description: 'Bank account not found' })
  public async deleteBankAccount(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
    @Param('id') bankAccountId: string,
  ): Promise<ApiSuccessResponse<{ deleted: boolean }>> {
    const result = await this.walletService.deleteBankAccount(
      authenticatedUser.id,
      bankAccountId,
    );
    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };
  }

  @Post('dev/credit')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary:
      'Credit caller wallet in non-production environments for E2E API testing',
  })
  @ApiResponse({ status: 201, description: 'Wallet credited in dev mode' })
  @ApiResponse({ status: 403, description: 'Disabled in production' })
  public async creditWalletInDev(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
    @Body(new ZodValidationPipe(devCreditWalletInputSchema))
    payload: DevCreditWalletInput,
  ): Promise<
    ApiSuccessResponse<{
      wallet: WalletSummaryResponse;
      transactionId: string;
      reference: string;
      replayed: boolean;
    }>
  > {
    const result = await this.walletService.creditWalletInDev(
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
