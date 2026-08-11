import {
    Injectable,
    BadRequestException,
} from '@nestjs/common';

import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

import { IProductApiService } from './product-api.interface';

@Injectable()
export class HttpProductApiService
    implements IProductApiService
{
    constructor(
        private readonly httpService: HttpService,
        private readonly configService: ConfigService,
    ) {}

    private get baseUrl(): string {
        return this.configService.getOrThrow<string>(
            'PRODUCT_SERVICE_URL',
        );
    }

    async getProductById(productId: string) {
        try {

            const response = await firstValueFrom(
                this.httpService.get(
                    `${this.baseUrl}/products/internal/${productId}`,
                ),
            );

            return response.data.data;

        } catch (error) {

            console.error(error);

            throw new BadRequestException(
                'Unable to communicate with Product Service.',
            );

        }
    }
}