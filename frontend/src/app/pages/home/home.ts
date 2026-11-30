import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ProductCard } from '../../components/product-card/product-card';
import { Product } from '../../models/product';
import { ProductService } from '../../services/product.service';

@Component({
  imports: [RouterLink, ProductCard],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home implements OnInit {
  private readonly productService = inject(ProductService);

  readonly featuredProducts = signal<Product[]>([]);
  readonly isLoading = signal(true);
  readonly loadError = signal(false);

  ngOnInit(): void {
    this.productService
      .getFeaturedProducts()
      .then((products) => {
        this.featuredProducts.set(products);
      })
      .catch((error: unknown) => {
        console.error('Δεν ήταν δυνατή η φόρτωση των προϊόντων.', error);
        this.loadError.set(true);
      })
      .finally(() => {
        this.isLoading.set(false);
      });
  }
}