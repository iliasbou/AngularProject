import { Component, inject } from '@angular/core';

import { CartService } from '../../services/cart.service';

import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({ //decorator
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header {

  readonly cartService = inject(CartService);
}
