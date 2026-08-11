export interface IProductApiService {
    getProductById(productId: string): Promise<any>;
}