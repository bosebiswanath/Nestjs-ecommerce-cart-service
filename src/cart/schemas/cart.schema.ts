import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type CartDocument = Cart & Document;

@Schema({
  _id: false,
})
export class CartItem {
  @Prop({
    type: Types.ObjectId,
    required: true,
  })
  productId: Types.ObjectId;

  @Prop({
    required: true,
    trim: true,
  })
  sku: string;

  @Prop({
    required: true,
    trim: true,
  })
  name: string;

  @Prop({
    required: true,
    trim: true,
  })
  color: string;

  @Prop({
    required: true,
    trim: true,
  })
  size: string;

  @Prop({
    required: true,
  })
  image: string;

  @Prop({
    required: true,
    min: 0,
  })
  price: number;

  @Prop({
    required: true,
    min: 1,
  })
  quantity: number;

  @Prop({
    required: true,
    min: 0,
  })
  subtotal: number;
}

export const CartItemSchema =
  SchemaFactory.createForClass(CartItem);

@Schema({
  timestamps: true,
})
export class Cart {
  @Prop({
    type: Types.ObjectId,
    required: true,
    index: true,
  })
  userId: Types.ObjectId;

  @Prop({
    type: [CartItemSchema],
    default: [],
  })
  items: CartItem[];

  @Prop({
    default: 0,
  })
  totalItems: number;

  @Prop({
    default: 0,
  })
  totalAmount: number;

  @Prop({
    default: true,
  })
  status: boolean;
}

export const CartSchema =
  SchemaFactory.createForClass(Cart);