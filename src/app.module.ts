import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

import { CartModule } from './cart/cart.module';
import { AuthModule } from './auth/auth.module';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
        }),

        MongooseModule.forRoot(
            process.env.MONGO_URI!,
        ),

        CartModule,

        AuthModule,
    ],
})
export class AppModule {}