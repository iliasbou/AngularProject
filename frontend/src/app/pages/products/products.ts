import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { ProductCard } from '../../components/product-card/product-card';
import { ProductService } from '../../services/product.service';
import type { Product } from '../../models/product';

type GenderFilter = 'all' | 'men' | 'women' | 'unisex';

@Component({
  imports: [ProductCard],
  selector: 'app-products',
  styleUrl: './products.css',
  templateUrl: './products.html',
})
export class Products implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly route = inject(ActivatedRoute);

  readonly products = signal<Product[]>([]);
  readonly isLoading = signal(true);
  readonly loadError = signal(false);

  readonly selectedGender = signal<GenderFilter>('all');
  readonly selectedCategory = signal('all');

  private readonly routeGender = signal<'men' | 'women' | null>(null);

  readonly isGenderPage = computed(() => this.routeGender() !== null);

  readonly pageTitle = computed(() => {
    const gender = this.selectedGender();

    if (gender === 'men') {
      return 'Ανδρική Συλλογή';
    }

    if (gender === 'women') {
      return 'Γυναικεία Συλλογή';
    }

    if (gender === 'unisex') {
      return 'Unisex Συλλογή';
    }

    return 'Όλα τα προϊόντα';
  });

  readonly pageDescription = computed(() => {
    const gender = this.selectedGender();

    if (gender === 'men') {
      return 'Ανακάλυψε ανδρικά κομμάτια για καθημερινές εμφανίσεις, άνεση και προσωπικό στιλ.';
    }

    if (gender === 'women') {
      return 'Ανακάλυψε γυναικεία κομμάτια που συνδυάζουν σύγχρονο στιλ και άνεση.';
    }

    if (gender === 'unisex') {
      return 'Ευέλικτα κομμάτια σχεδιασμένα για κάθε στιλ και κάθε μέρα.';
    }

    return 'Ανακάλυψε τη συλλογή μας και επίλεξε τα κομμάτια που ταιριάζουν στο προσωπικό σου στιλ.';
  });

  readonly categories = computed(() => {
    const gender = this.selectedGender();

    const relevantProducts =
      gender === 'all'
        ? this.products()
        : this.products().filter(
            (product) =>
              product.gender === gender || product.gender === 'unisex'
          );

    return [...new Set(relevantProducts.map((product) => product.category))];
  });

  readonly filteredProducts = computed(() => {
    const gender = this.selectedGender();
    const category = this.selectedCategory();

    return this.products().filter((product) => {
      const matchesGender =
        gender === 'all' ||
        product.gender === gender ||
        product.gender === 'unisex';

      const matchesCategory =
        category === 'all' || product.category === category;

      return matchesGender && matchesCategory;
    });
  });

  constructor() {
    this.route.data.subscribe((data) => {
      const gender = data['gender'];

      const routeGender =
        gender === 'men' || gender === 'women' ? gender : null;

      this.routeGender.set(routeGender);
      this.selectedGender.set(routeGender ?? 'all');
      this.selectedCategory.set('all');
    });
  }

  ngOnInit(): void {
    this.productService
      .getProducts()
      .then((products) => {
        this.products.set(products);
      })
      .catch((error: unknown) => {
        console.error('Δεν ήταν δυνατή η φόρτωση των προϊόντων.', error);
        this.loadError.set(true);
      })
      .finally(() => {
        this.isLoading.set(false);
      });
  }

  selectGender(gender: GenderFilter): void {
    this.selectedGender.set(gender);
    this.selectedCategory.set('all');
  }

  selectCategory(category: string): void {
    this.selectedCategory.set(category);
  }

  clearFilters(): void {
    this.selectedGender.set(this.routeGender() ?? 'all');
    this.selectedCategory.set('all');
  }
}