import {
    IsMongoId,
    IsString,
    IsNotEmpty,
    IsInt,
    Min,
} from 'class-validator';

export class AddToCartDto {

    @IsMongoId()
    productId: string;

    @IsString()
    @IsNotEmpty()
    sku: string;

    @IsInt()
    @Min(1)
    quantity: number;

}