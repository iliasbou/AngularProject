import { CurrencyPipe } from '@angular/common';

import { Component,inject } from '@angular/core';

import { RouterLink } from '@angular/router';

import { CartItem } from '../../models/cart-item';

import { CartService } from '../../services/cart.service';

@Component({
  imports: [RouterLink, CurrencyPipe],
  selector: 'app-cart',
  styleUrl: './cart.css',
  templateUrl: './cart.html',
})
export class Cart {

  readonly cartService = inject(CartService);

  getProductImage(item: CartItem): string{
    const primaryImage = item.product.images.find((image)=>{
      return image.primary;
    });
    //?? = nullish coalescing operator

    // ?. = optional Chaining

    /*

    const primaryImage = {
      url:'sofa.jpg',
      primary:true
    };

    console.lgo(primaryimage?.url) //sofa.jpg
    
    */
    return ( primaryImage?.url ?? 
      item.product.images[0]?.url ?? '');
  }

  getUnitPrice(item: CartItem): number{
    return (
      item.product.salePrice ?? item.product.price
    )
  }

  getItemTotal(item: CartItem): number {
    return(
      this.getUnitPrice(item) * item.quantity
    );
  }

  increaseQuantity(variantId: number): void {
    this.cartService.increaseQuantity(variantId);
  }

  decreaseQuantity(variantId: number): void {
    this.cartService.decreaseQuantity(variantId);
  }

  removeItem(variantId: number): void {
    this.cartService.removeItem(variantId);
  }

  clearCart(): void {
    const confirmed = confirm("Θέλεις σίγουρα να αδειάσεις το καλάθι");

    if(!confirmed){
      return;
    }

    this.cartService.clearCart();
  }
  
}
