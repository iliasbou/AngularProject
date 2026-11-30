import { CurrencyPipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { ProductService } from '../../services/product.service';
import type {
  Product,
  ProductImage,
  ProductVariant,
} from '../../models/product';
import { CartService } from '../../services/cart.service';

@Component({
  imports: [RouterLink, CurrencyPipe],
  selector: 'app-product-details',
  styleUrl: './product-details.css',
  templateUrl: './product-details.html',
})
export class ProductDetails implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly productService = inject(ProductService);
  private readonly cartService = inject(CartService);

  readonly slug = this.route.snapshot.paramMap.get('slug') ?? '';

  readonly product = signal<Product | undefined>(undefined);
  readonly isLoading = signal(true);
  readonly loadError = signal(false);

  readonly selectedImageUrl = signal('');
  readonly selectedColor = signal<string | null>(null);
  readonly selectedSize = signal<string | null>(null);

  ngOnInit(): void {
    this.productService
      .getProductBySlug(this.slug)
      .then((product) => {
        this.product.set(product);
        this.selectedImageUrl.set(this.primaryImage?.url ?? '');
      })
      .catch((error: unknown) => {
        console.error('Δεν ήταν δυνατή η φόρτωση του προϊόντος.', error);
        this.loadError.set(true);
      })
      .finally(() => {
        this.isLoading.set(false);
      });
  }

  get primaryImage(): ProductImage | undefined {
    const product = this.product();

    if (!product) {
      return undefined;
    }

    return (
      product.images.find((image) => image.primary) ??
      product.images[0]
    );
  }

  get currentPrice(): number {
    const product = this.product();

    if (!product) {
      return 0;
    }

    return product.salePrice ?? product.price;
  }

  get hasDiscount(): boolean {
    const product = this.product();

    return (
      product !== undefined &&
      product.salePrice !== null &&
      product.salePrice < product.price
    );
  }

  get discountPercentage(): number {
    const product = this.product();

    if (
      !product ||
      product.salePrice === null ||
      product.price === 0
    ) {
      return 0;
    }

    const discountAmount = product.price - product.salePrice;

    return Math.round((discountAmount / product.price) * 100);
  }

  get colors(): ProductVariant[] {
    const product = this.product();

    if (!product) {
      return [];
    }

    return product.variants.filter((variant, index, variants) => {
      return (
        variants.findIndex((item) => item.color === variant.color) === index
      );
    });
  }

  get sizes(): string[] {
    const product = this.product();

    if (!product) {
      return [];
    }

    const selectedColor = this.selectedColor();

    const variants = selectedColor
      ? product.variants.filter((variant) => variant.color === selectedColor)
      : product.variants;

    return [...new Set(variants.map((variant) => variant.size))];
  }

  get selectedVariant(): ProductVariant | undefined {
    const product = this.product();
    const selectedColor = this.selectedColor();
    const selectedSize = this.selectedSize();

    if (!product || !selectedColor || !selectedSize) {
      return undefined;
    }

    return product.variants.find((variant) => {
      return (
        variant.color === selectedColor &&
        variant.size === selectedSize
      );
    });
  }

  get canAddToCart(): boolean {
    const variant = this.selectedVariant;

    return variant !== undefined && variant.stock > 0;
  }

  selectImage(image: ProductImage): void {
    this.selectedImageUrl.set(image.url);
  }

  selectColor(color: string): void {
    this.selectedColor.set(color);
    this.selectedSize.set(null);
  }

  selectSize(size: string): void {
    this.selectedSize.set(size);
  }

  isSizeAvailable(size: string): boolean {
    const product = this.product();

    if (!product) {
      return false;
    }

    const selectedColor = this.selectedColor();

    return product.variants.some((variant) => {
      const matchesColor =
        !selectedColor || variant.color === selectedColor;

      return (
        variant.size === size &&
        matchesColor &&
        variant.stock > 0
      );
    });
  }

  addToCart(): void {
    const product = this.product();
    const selectedColor = this.selectedColor();
    const selectedSize = this.selectedSize();

    if (!product) {
      return;
    }

    if (!selectedColor) {
      alert('Επίλεξε πρώτα χρώμα.');
      return;
    }

    if (!selectedSize) {
      alert('Επίλεξε μέγεθος.');
      return;
    }

    const variant = this.selectedVariant;

    if (!variant) {
      alert('Η συγκεκριμένη παραλλαγή δεν υπάρχει.');
      return;
    }

    if (variant.stock <= 0) {
      alert('Η συγκεκριμένη παραλλαγή έχει εξαντληθεί.');
      return;
    }

    this.cartService.addItem(product, variant, 1);

    alert(
      `${product.name} - ${variant.color} - ${variant.size} προστέθηκε στο καλάθι.`
    );
  }
}