import { computed, effect, Injectable, signal } from '@angular/core';

import type { Product, ProductVariant } from '../models/product';
import type { CartItem } from '../models/cart-item';

@Injectable({
    providedIn: 'root'
})
export class CartService {

    private readonly storageKey = 'urbanwear-cart';

    // Το signal αποθηκεύει τα προϊόντα του καλαθιού.
    private readonly cartItems = signal<CartItem[]>(this.loadCart());

    // Τα components μπορούν να διαβάζουν τα προϊόντα,
    // χωρίς να μπορούν να αλλάξουν απευθείας το signal.
    readonly items = this.cartItems.asReadonly();

    // Συνολική ποσότητα προϊόντων στο καλάθι.
    readonly totalQuantity = computed(() => {
        return this.cartItems().reduce((total, item) => {
            return total + item.quantity;
        }, 0);
    });

    // Συνολικό κόστος προϊόντων πριν από τυχόν έξοδα αποστολής.
    readonly subtotal = computed(() => {
        return this.cartItems().reduce((total, item) => {
            const price = item.product.salePrice ?? item.product.price;

            return total + price * item.quantity;
        }, 0);
    });

    constructor() {
        // Κάθε φορά που αλλάζει το καλάθι, αποθηκεύεται στο localStorage.
        effect(() => {
            this.saveCart(this.cartItems());
        });
    }

    private loadCart(): CartItem[] {
        try {
            // Το localStorage δεν είναι διαθέσιμο, για παράδειγμα,
            // κατά την εκτέλεση σε server.
            if (typeof localStorage === 'undefined') {
                return [];
            }

            const savedCart = localStorage.getItem(this.storageKey);

            if (savedCart === null) {
                return [];
            }

            // Τα δεδομένα από το localStorage θεωρούνται αρχικά άγνωστα.
            const parsedCart: unknown = JSON.parse(savedCart);

            if (!Array.isArray(parsedCart)) {
                return [];
            }

            // Κρατάμε μόνο τις εγγραφές που έχουν έγκυρη δομή.
            return parsedCart.filter(
                (item): item is CartItem => this.isValidCartItem(item)
            );
        } catch (error) {
            console.error('Δεν ήταν δυνατή η φόρτωση του καλαθιού.', error);
            return [];
        }
    }

    private saveCart(items: CartItem[]): void {
        try {
            if (typeof localStorage === 'undefined') {
                return;
            }

            const cartAsJson = JSON.stringify(items);

            localStorage.setItem(this.storageKey, cartAsJson);
        } catch (error) {
            console.error('Δεν ήταν δυνατή η αποθήκευση του καλαθιού.', error);
        }
    }

    private isValidCartItem(value: unknown): value is CartItem {
        if (
            value === null ||
            typeof value !== 'object'
        ) {
            return false;
        }

        const item = value as Partial<CartItem>;

        if (
            !item.product ||
            typeof item.product !== 'object' ||
            !item.variant ||
            typeof item.variant !== 'object'
        ) {
            return false;
        }

        const product = item.product as Partial<Product>;
        const variant = item.variant as Partial<ProductVariant>;

        if (
            typeof item.quantity !== 'number' ||
            !Number.isInteger(item.quantity) ||
            item.quantity <= 0
        ) {
            return false;
        }

        if (
            typeof product.id !== 'number' ||
            !Number.isFinite(product.id) ||
            typeof product.name !== 'string' ||
            typeof product.slug !== 'string' ||
            typeof product.price !== 'number' ||
            !Number.isFinite(product.price) ||
            product.price < 0
        ) {
            return false;
        }

        // Το salePrice μπορεί να απουσιάζει ή να είναι null.
        if (
            product.salePrice !== undefined &&
            product.salePrice !== null &&
            (
                typeof product.salePrice !== 'number' ||
                !Number.isFinite(product.salePrice) ||
                product.salePrice < 0
            )
        ) {
            return false;
        }

        if (
            typeof variant.id !== 'number' ||
            !Number.isFinite(variant.id) ||
            typeof variant.sku !== 'string' ||
            typeof variant.stock !== 'number' ||
            !Number.isFinite(variant.stock) ||
            variant.stock < 0
        ) {
            return false;
        }

        return true;
    }

    addItem(
        product: Product,
        variant: ProductVariant,
        quantity: number = 1
    ): void {
        if (
            variant.stock <= 0 ||
            !Number.isInteger(quantity) ||
            quantity <= 0
        ) {
            return;
        }

        this.cartItems.update((currentItems) => {
            const existingItem = currentItems.find((item) => {
                return item.variant.id === variant.id;
            });

            if (existingItem) {
                return currentItems.map((item) => {
                    if (item.variant.id !== variant.id) {
                        return item;
                    }

                    const newQuantity = Math.min(
                        item.quantity + quantity,
                        variant.stock
                    );

                    return {
                        ...item,
                        product,
                        variant,
                        quantity: newQuantity
                    };
                });
            }

            const safeQuantity = Math.min(quantity, variant.stock);

            const newItem: CartItem = {
                product,
                variant,
                quantity: safeQuantity
            };

            return [...currentItems, newItem];
        });
    }

    increaseQuantity(variantId: number): void {
        this.cartItems.update((currentItems) => {
            return currentItems.map((item) => {
                if (item.variant.id !== variantId) {
                    return item;
                }

                if (item.quantity >= item.variant.stock) {
                    return item;
                }

                return {
                    ...item,
                    quantity: item.quantity + 1
                };
            });
        });
    }

    decreaseQuantity(variantId: number): void {
        this.cartItems.update((currentItems) => {
            return currentItems
                .map((item) => {
                    if (item.variant.id !== variantId) {
                        return item;
                    }

                    return {
                        ...item,
                        quantity: item.quantity - 1
                    };
                })
                .filter((item) => item.quantity > 0);
        });
    }

    removeItem(variantId: number): void {
        this.cartItems.update((currentItems) => {
            return currentItems.filter((item) => {
                return item.variant.id !== variantId;
            });
        });
    }

    clearCart(): void {
        this.cartItems.set([]);
    }
}