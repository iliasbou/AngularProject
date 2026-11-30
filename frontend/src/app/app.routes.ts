import { Routes } from '@angular/router';

import { Home } from './pages/home/home';

import { Products } from './pages/products/products';

import { ProductDetails } from './pages/product-details/product-details';

import { Cart } from './pages/cart/cart';

import { Checkout } from './pages/checkout/checkout';

export const routes: Routes = [
    {
        path: '',
        component: Home
    },
    {
        path: 'men',
        component: Products,
        data: {gender: 'men'}
    },
    {
        path: 'women',
        component: Products,
        data: {gender: 'women'}
    },
    {
        path: 'products',
        component: Products
    },
    {
        path: 'products/:slug',
        component: ProductDetails
    },
    {
        path: 'cart',
        component: Cart
    },
    {
        path: 'checkout',
        component: Checkout
    }
];
