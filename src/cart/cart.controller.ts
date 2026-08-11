import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards, } from '@nestjs/common';

import { ApiOperation, ApiResponse, ApiTags, ApiBearerAuth,} from '@nestjs/swagger';
import { CartService } from './cart.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';

@ApiTags('Cart')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('cart')
export class CartController {
    constructor( private readonly cartService: CartService, ) {}

    //Add Cart
    @Post()
    @ApiOperation({ summary: 'Add product to cart', })
    async addToCart( @CurrentUser() user: any,  @Body() dto: AddToCartDto, ) {
        return this.cartService.addToCart( user.userId, dto, );
    }

    // Get Cart Details
    @Get()
    @ApiOperation({ summary: 'Get my cart', })
    async getCart( @CurrentUser() user: any, ) {
        return this.cartService.getCart( user.userId, );
    }

    //Update cart
    @Patch()
    @ApiOperation({ summary: 'Update quantity',  })
    async updateCartItem( @CurrentUser() user: any,  @Body() dto: UpdateCartItemDto, ) {
        return this.cartService.updateQuantity( user.userId,  dto, );
    }

    //Delete specific product from Cart
    @Delete(':productId/:sku')
    @ApiOperation({  summary: 'Remove item', })
    async removeItem( @CurrentUser() user: any,  @Param('productId') productId: string,  @Param('sku') sku: string, ) {
        return this.cartService.removeItem( user.userId,  productId,  sku, );
    }

    //Clear Cart
    @Delete()
    @ApiOperation({  summary: 'Clear cart', })
    async clearCart(@CurrentUser() user: any,) {
        return this.cartService.clearCart( user.userId,);
    }
}