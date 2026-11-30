import { Component, Input } from '@angular/core';

import { RouterLink } from '@angular/router';

import { CurrencyPipe } from '@angular/common';

import { Product } from '../../models/product';

@Component({
  imports: [CurrencyPipe, RouterLink],
  selector: 'app-product-card',
  styleUrl: './product-card.css',
  templateUrl: './product-card.html',
})
export class ProductCard {

  @Input({required:true}) product!:Product; //input property
  //! = definit assignment assertion

  get PrimaryImage(){ //computed property
    return this.product.images.find((image)=>{
      return image.primary;
    }) ?? this.product.images[0];
    // ?? = nullish coalescing operator
  }


  get currentPrice() : number { // {{ currentPrice }}
    return this.product.salePrice ?? this.product.price;
  }

  get hasDiscount(): boolean {
    return this.product.salePrice !==null && 
    this.product.salePrice < this.product.price;
  }


  get discountPercentage(): number {
    if(!this.hasDiscount) {
      return 0;
    }

    return Math.round(
      ((this.product.price - this.currentPrice) / this.product.price) * 100
    );
    
  }

  get totalStock(): number {
    return this.product.variants.reduce(
      (total, variant) => {
        return total + variant.stock;
      },
      0
    );
  }

  get isAvailable(): boolean { //getter
    return this.totalStock > 0;
  }


}
