import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Product } from '../models/product';
import { firstValueFrom } from 'rxjs'; //observable

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private readonly http = inject(HttpClient);
  private readonly productsUrl = '/data/products.json';

  private productsPromise: Promise<Product[]> | null = null;

  private loadProducts(): Promise<Product []>{
    if (!this.productsPromise){
      this.productsPromise = firstValueFrom(
        this.http.get<Product[]>(this.productsUrl)
      )

      .then((products)=> {
        return products.filter((product) => product.active);
      })
      .catch((error: unknown)=> {
          this.productsPromise = null;
          throw error;
      });
    }

    return this.productsPromise;
}

getProducts(): Promise<Product[]>{
  return this.loadProducts();
}


getFeaturedProducts(): Promise<Product[]> {
  return this.loadProducts().then((products)=>{
      return products.filter((product)=> product.featured);
  })
}


getProductById(id:number): Promise<Product | undefined> {
  return this.loadProducts().then((products)=>{
      return products.find((product)=> product.id === id);
  });
}

getProductBySlug(slug:string): Promise<Product | undefined> {
  return this.loadProducts().then((products)=>{
      return products.find((product)=> product.slug === slug);
  });
}


getProductsGender(gender: 'men' | 'women' | 'unisex'): Promise<Product[]>{
  return this.loadProducts().then((products)=>{
      return products.filter((product)=> product.gender === gender);
  })
}

getProductsByCategory(category: string): Promise<Product[]>{

  const normalizedCategory = category.toLowerCase().trim();

  return this.loadProducts().then((products)=>{
      return products.filter((product)=> {
        return product.category.toLowerCase().trim() === normalizedCategory;
      });
  });
}
}