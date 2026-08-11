import { Observable } from 'rxjs';

export interface ProductGrpcService {

    GetProductById(data: {
        productId: string;
    }): Observable<any>;

}