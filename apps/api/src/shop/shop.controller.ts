import {
  Body,
  Controller,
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
  PaginatedResponse,
  PlaceShopOrderResult,
  SellerShopListingItem,
  SellerShopOrderItem,
  ShopCatalogProductItem,
  ShopOrderMutationResult,
  ShopOrderRecord,
  ShopOrdersListResponse,
  ShopProductsListResponse,
} from '@agrochord/types';
import {
  type CreateShopListingInput,
  createShopListingInputSchema,
  type CreateShopOrderInput,
  createShopOrderInputSchema,
  type ShopOrdersListQueryInput,
  shopOrdersListQuerySchema,
  type ShopProductsListQueryInput,
  shopProductsListQuerySchema,
  type UpdateShopListingInput,
  updateShopListingInputSchema,
  type UpdateShopOrderStatusInput,
  updateShopOrderStatusInputSchema,
} from '@agrochord/validators';
import type { AuthenticatedUser } from '../auth/auth.types';
import { CurrentUser, Public } from '../auth/decorators/auth.decorators';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { ShopService } from './shop.service';

@ApiTags('Shop')
@Controller('shop')
export class ShopController {
  public constructor(private readonly shopService: ShopService) {}

  @Public()
  @Get('products')
  @ApiOperation({
    summary: 'Browse Farm Shop catalog with separate seller produce listings',
  })
  @ApiResponse({ status: 200, description: 'Paginated shop products list' })
  public async listProducts(
    @Query(new ZodValidationPipe(shopProductsListQuerySchema))
    query: ShopProductsListQueryInput,
  ): Promise<ApiSuccessResponse<ShopProductsListResponse>> {
    const result = await this.shopService.listProducts(query);
    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };
  }

  @Public()
  @Get('products/:idOrSlug')
  @ApiOperation({
    summary: 'Get Farm Shop product details, seller profile, and traceability',
  })
  @ApiResponse({ status: 200, description: 'Shop product detail' })
  @ApiResponse({ status: 404, description: 'Shop product not found' })
  public async getProductDetail(
    @Param('idOrSlug') idOrSlug: string,
  ): Promise<ApiSuccessResponse<ShopCatalogProductItem>> {
    const result = await this.shopService.getProductDetail(idOrSlug);
    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };
  }

  @ApiBearerAuth()
  @Get('seller/listings')
  @ApiOperation({ summary: 'List caller Farm Shop seller listings' })
  @ApiResponse({ status: 200, description: 'Seller listings' })
  public async listSellerListings(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
  ): Promise<ApiSuccessResponse<SellerShopListingItem[]>> {
    const result = await this.shopService.listSellerListings(
      authenticatedUser.id,
    );
    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };
  }

  @ApiBearerAuth()
  @Post('seller/listings')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Publish a new separate seller produce listing on Farm Shop',
  })
  @ApiResponse({ status: 201, description: 'Seller listing published' })
  public async createSellerListing(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
    @Body(new ZodValidationPipe(createShopListingInputSchema))
    payload: CreateShopListingInput,
  ): Promise<ApiSuccessResponse<SellerShopListingItem>> {
    const result = await this.shopService.createSellerListing(
      authenticatedUser.id,
      payload,
    );
    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };
  }

  @ApiBearerAuth()
  @Patch('seller/listings/:id')
  @ApiOperation({
    summary: 'Update price, stock count, delivery mode, or status of a listing',
  })
  @ApiResponse({ status: 200, description: 'Seller listing updated' })
  public async updateSellerListing(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
    @Param('id') listingId: string,
    @Body(new ZodValidationPipe(updateShopListingInputSchema))
    payload: UpdateShopListingInput,
  ): Promise<ApiSuccessResponse<SellerShopListingItem>> {
    const result = await this.shopService.updateSellerListing(
      authenticatedUser.id,
      listingId,
      payload,
    );
    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };
  }

  @ApiBearerAuth()
  @Get('seller/orders')
  @ApiOperation({
    summary: 'List incoming Farm Shop orders containing caller produce items',
  })
  @ApiResponse({ status: 200, description: 'Paginated seller orders' })
  public async listSellerOrders(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
    @Query(new ZodValidationPipe(shopOrdersListQuerySchema))
    query: ShopOrdersListQueryInput,
  ): Promise<ApiSuccessResponse<PaginatedResponse<SellerShopOrderItem>>> {
    const result = await this.shopService.listSellerOrders(
      authenticatedUser.id,
      query,
    );
    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };
  }

  @ApiBearerAuth()
  @Post('orders')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary:
      'Checkout Farm Shop items into escrow with atomic stock locking and wallet debit',
  })
  @ApiResponse({ status: 201, description: 'Shop order created in escrow' })
  @ApiResponse({ status: 409, description: 'Insufficient stock or wallet balance' })
  public async placeOrder(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
    @Body(new ZodValidationPipe(createShopOrderInputSchema))
    payload: CreateShopOrderInput,
  ): Promise<ApiSuccessResponse<PlaceShopOrderResult>> {
    const result = await this.shopService.placeOrder(
      authenticatedUser.id,
      payload,
    );
    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };
  }

  @ApiBearerAuth()
  @Get('orders')
  @ApiOperation({ summary: 'List caller Farm Shop buyer orders' })
  @ApiResponse({ status: 200, description: 'Paginated buyer orders' })
  public async listBuyerOrders(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
    @Query(new ZodValidationPipe(shopOrdersListQuerySchema))
    query: ShopOrdersListQueryInput,
  ): Promise<ApiSuccessResponse<ShopOrdersListResponse>> {
    const result = await this.shopService.listBuyerOrders(
      authenticatedUser.id,
      query,
    );
    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };
  }

  @ApiBearerAuth()
  @Get('orders/:id')
  @ApiOperation({ summary: 'Get Farm Shop order detail and tracking stages' })
  @ApiResponse({ status: 200, description: 'Shop order detail' })
  public async getBuyerOrderDetail(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
    @Param('id') orderId: string,
  ): Promise<ApiSuccessResponse<ShopOrderRecord>> {
    const result = await this.shopService.getBuyerOrderDetail(
      authenticatedUser.id,
      orderId,
    );
    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };
  }

  @ApiBearerAuth()
  @Post('orders/:id/confirm-delivery')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Confirm Farm Shop order delivery and release escrow payouts',
  })
  @ApiResponse({
    status: 200,
    description: 'Delivery confirmed and escrow released',
  })
  public async confirmOrderDelivery(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
    @Param('id') orderId: string,
  ): Promise<ApiSuccessResponse<ShopOrderMutationResult>> {
    const result = await this.shopService.confirmOrderDelivery(
      authenticatedUser.id,
      orderId,
    );
    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };
  }

  @ApiBearerAuth()
  @Post('orders/:id/cancel')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Cancel an undispatched Farm Shop order, restore stock, and refund escrow',
  })
  @ApiResponse({
    status: 200,
    description: 'Order cancelled and refunded from escrow',
  })
  public async cancelOrder(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
    @Param('id') orderId: string,
  ): Promise<ApiSuccessResponse<ShopOrderMutationResult>> {
    const result = await this.shopService.cancelOrder(
      authenticatedUser.id,
      orderId,
    );
    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };
  }

  @ApiBearerAuth()
  @Patch('orders/:id/status')
  @ApiOperation({
    summary:
      'Advance Farm Shop order lifecycle status (Admin/Ops or single seller before delivery)',
  })
  @ApiResponse({ status: 200, description: 'Order status updated' })
  public async updateOrderStatus(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
    @Param('id') orderId: string,
    @Body(new ZodValidationPipe(updateShopOrderStatusInputSchema))
    payload: UpdateShopOrderStatusInput,
  ): Promise<ApiSuccessResponse<ShopOrderMutationResult>> {
    const result = await this.shopService.updateOrderStatus(
      authenticatedUser,
      orderId,
      payload,
    );
    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };
  }
}
