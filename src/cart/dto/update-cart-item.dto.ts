import {
    IsMongoId,
    IsString,
    IsInt,
    Min,
} from 'class-validator';

export class UpdateCartItemDto {

    @IsMongoId()
    productId: string;

    @IsString()
    sku: string;

    @IsInt()
    @Min(1)
    quantity: number;

}