import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';

import { CartService } from './cart.service';
import { Cart } from './schemas/cart.schema';

import { PRODUCT_API_SERVICE } from './clients/product-api.token';

describe('CartService', () => {
  let service: CartService;

  const mockCartModel = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };

  const mockProductApiService = {
    getProductById: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule =
      await Test.createTestingModule({
        providers: [
          CartService,
          {
            provide: getModelToken(Cart.name),
            useValue: mockCartModel,
          },
          {
            provide: PRODUCT_API_SERVICE,
            useValue: mockProductApiService,
          },
        ],
      }).compile();

    service = module.get<CartService>(CartService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});