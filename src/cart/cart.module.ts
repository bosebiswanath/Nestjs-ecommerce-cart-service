import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { HttpModule } from '@nestjs/axios';
import { AuthModule } from '../auth/auth.module';

import {
    ClientsModule,
    Transport,
} from '@nestjs/microservices';

import { join } from 'path';

import { CartController } from './cart.controller';
import { CartService } from './cart.service';

import { MongooseModule } from '@nestjs/mongoose';
import { Cart, CartSchema } from './schemas/cart.schema';

import { HttpProductApiService } from './clients/http-product-api.service';
import { GrpcProductApiService } from './clients/grpc-product-api.service';
import { PRODUCT_API_SERVICE } from './clients/product-api.token';

@Module({
    imports: [
        ConfigModule,
        HttpModule,
        AuthModule,
        MongooseModule.forFeature([
            {
                name: Cart.name,
                schema: CartSchema,
            },
        ]),

        ClientsModule.registerAsync([
            {
                name: 'PRODUCT_PACKAGE',

                imports: [ConfigModule],

                inject: [ConfigService],

                useFactory: (configService: ConfigService) => {

                    console.log('GRPC_PRODUCT_HOST:', configService.get('GRPC_PRODUCT_HOST'), );
                    console.log('GRPC_PRODUCT_PORT:', configService.get('GRPC_PRODUCT_PORT'), );
                    return {
                        transport: Transport.GRPC,
                        options: {
                            package: 'product',
                            protoPath: join(
                                process.cwd(),
                                '../proto/product.proto',
                            ),
                            url: `${configService.get<string>('GRPC_PRODUCT_HOST')}:${configService.get<string>('GRPC_PRODUCT_PORT')}`,
                        },
                    };
                },
            },
        ]),
    ],

    controllers: [
        CartController,
    ],

    providers: [

        CartService,

        HttpProductApiService,

        GrpcProductApiService,

        {
            provide: PRODUCT_API_SERVICE,

            inject: [
                ConfigService,
                HttpProductApiService,
                GrpcProductApiService,
            ],

            useFactory: (
                configService: ConfigService,
                httpProductApiService: HttpProductApiService,
                grpcProductApiService: GrpcProductApiService,
            ) => {

                const transport =
                    configService.get<string>(
                        'PRODUCT_SERVICE_TRANSPORT',
                    );

                console.log(
                    'Product Service Transport:',
                    transport,
                );

                if (transport === 'grpc') {
                    return grpcProductApiService;
                }

                return httpProductApiService;
            },
        },
    ],

    exports: [
        CartService,
    ],
})
export class CartModule { }