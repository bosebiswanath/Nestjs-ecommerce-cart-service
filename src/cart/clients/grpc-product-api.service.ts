import {
    Injectable,
    Inject,
    OnModuleInit,
} from '@nestjs/common';

import type { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

import type { IProductApiService } from './product-api.interface';
import { ProductGrpcService } from './grpc/product.grpc.interface';

@Injectable()
export class GrpcProductApiService
    implements IProductApiService, OnModuleInit
{
    private productGrpcService: ProductGrpcService;

    constructor(
        @Inject('PRODUCT_PACKAGE')
        private readonly client: ClientGrpc,
    ) {}

    onModuleInit() {

        this.productGrpcService =
            this.client.getService<ProductGrpcService>(
                'ProductService',
            );

    }

    async getProductById(productId: string) {

        return await firstValueFrom(
            this.productGrpcService.GetProductById({
                productId,
            }),
        );

    }
}