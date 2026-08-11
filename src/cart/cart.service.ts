import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import {
    Cart,
    CartDocument,
} from './schemas/cart.schema';

import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

import { PRODUCT_API_SERVICE } from './clients/product-api.token';
import type { IProductApiService } from './clients/product-api.interface';

@Injectable()
export class CartService {

    constructor(

        @InjectModel(Cart.name)
        private readonly cartModel: Model<CartDocument>,

        @Inject(PRODUCT_API_SERVICE)
        private readonly productApiService: IProductApiService,

    ) { }


    async addToCart( userId: string, dto: AddToCartDto, ) {
        // 1. Fetch product from Product Service
        const product = await this.productApiService.getProductById(
            dto.productId,
        );

        if (!product) {
            throw new BadRequestException('Product not found.');
        }

        // 2. Find variant
        const variant = product.variants.find(
            (v: any) => v.sku === dto.sku,
        );

        if (!variant) {
            throw new BadRequestException(
                'Product variant not found.',
            );
        }

        // 3. Validate stock
        if (variant.stock < dto.quantity) {
            throw new BadRequestException(
                'Insufficient stock.',
            );
        }

        // 4. Find existing cart
        let cart = await this.cartModel.findOne({
            userId,
        });

        if (!cart) {
            cart = new this.cartModel({
                userId,
                items: [],
                totalItems: 0,
                totalAmount: 0,
            });
        }

        // 5. Check existing cart item
        const existingItem = cart.items.find(
            (item) =>
                item.productId.toString() === dto.productId &&
                item.sku === dto.sku,
        );

        if (existingItem) {
            const newQuantity =
                existingItem.quantity + dto.quantity;

            if (newQuantity > variant.stock) {
                throw new BadRequestException(
                    'Insufficient stock.',
                );
            }

            existingItem.quantity = newQuantity;
            existingItem.subtotal =
                existingItem.quantity *
                existingItem.price;
        } else {
            cart.items.push({
                productId: product.id,
                sku: variant.sku,

                name: product.name,

                color: variant.color,
                size: variant.size,

                image:
                    variant.images &&
                        variant.images.length > 0
                        ? variant.images[0]
                        : '',

                price: variant.price,

                quantity: dto.quantity,

                subtotal:
                    variant.price * dto.quantity,
            } as any);
        }

        // 6. Recalculate totals
        cart.totalItems = cart.items.reduce(
            (sum, item) => sum + item.quantity,
            0,
        );

        cart.totalAmount = cart.items.reduce(
            (sum, item) => sum + item.subtotal,
            0,
        );

        // 7. Save
        await cart.save();

        return {
            message: 'Item added to cart successfully.',
            cart,
        };
    }



    async getCart(userId: string) {
        const cart = await this.cartModel.findOne({
            userId,
            status: true,
        });
        if (!cart) {
            return {
                items: [],
                totalItems: 0,
                totalAmount: 0,
            };
        }
        return cart;
    }



    async updateQuantity(userId: string, dto: UpdateCartItemDto,) {

        const cart = await this.cartModel.findOne({
            userId,
            status: true,
        });

        if (!cart) {
            throw new BadRequestException(
                'Cart not found.',
            );
        }

        const item = cart.items.find(
            (x) =>
                x.productId.toString() === dto.productId &&
                x.sku === dto.sku,
        );

        if (!item) {
            throw new BadRequestException(
                'Cart item not found.',
            );
        }

        const product =
            await this.productApiService.getProductById(
                dto.productId,
            );

        if (!product) {
            throw new BadRequestException(
                'Product not found.',
            );
        }

        const variant = product.variants.find(
            (v: any) => v.sku === dto.sku,
        );

        if (!variant) {
            throw new BadRequestException(
                'Variant not found.',
            );
        }

        if (dto.quantity > variant.stock) {
            throw new BadRequestException(
                'Insufficient stock.',
            );
        }

        item.quantity = dto.quantity;
        item.subtotal = item.price * item.quantity;

        cart.totalItems = cart.items.reduce(
            (sum, i) => sum + i.quantity,
            0,
        );

        cart.totalAmount = cart.items.reduce(
            (sum, i) => sum + i.subtotal,
            0,
        );

        await cart.save();

        return cart;
    }


    async removeItem(
        userId: string,
        productId: string,
        sku: string,
    ) {

        const cart = await this.cartModel.findOne({
            userId,
            status: true,
        });

        if (!cart) {
            throw new BadRequestException(
                'Cart not found.',
            );
        }

        cart.items = cart.items.filter(
            (item) =>
                !(
                    item.productId.toString() === productId &&
                    item.sku === sku
                ),
        );

        cart.totalItems = cart.items.reduce(
            (sum, i) => sum + i.quantity,
            0,
        );

        cart.totalAmount = cart.items.reduce(
            (sum, i) => sum + i.subtotal,
            0,
        );

        await cart.save();

        return {
            message: 'Item removed successfully.',
            cart,
        };
    }


    async clearCart(userId: string) {

        const cart = await this.cartModel.findOne({
            userId,
            status: true,
        });

        if (!cart) {
            throw new BadRequestException(
                'Cart not found.',
            );
        }

        cart.items = [];
        cart.totalItems = 0;
        cart.totalAmount = 0;

        await cart.save();

        return {
            message: 'Cart cleared successfully.',
        };
    }
}
