import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Product, ProductPage } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  getProducts(skip: number, limit: number, search = ''): Observable<ProductPage> {
    const endpoint = search.trim()
      ? `${this.apiUrl}/products/search`
      : `${this.apiUrl}/products`;
    let params = new HttpParams()
      .set('skip', skip)
      .set('limit', limit);

    if (search.trim()) {
      params = params.set('q', search.trim());
    }

    return this.http.get<ProductPage>(endpoint, { params });
  }

  getProduct(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/products/${id}`);
  }

  getCategories(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/products/categories`);
  }

  updateProduct(id: number, productData: Partial<Product>): Observable<Product> {
    return this.http.put<Product>(`${this.apiUrl}/products/${id}`, productData);
  }

}
