
import { Component, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-checkout',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    CurrencyPipe
  ],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css'
})
export class Checkout {

  readonly cartService = inject(CartService);

  private readonly formBuilder = inject(FormBuilder);
  private readonly router = inject(Router);

  orderCompleted = false;
  orderNumber = '';
  completeOrderTotal = 0;

  readonly checkoutForm = this.formBuilder.nonNullable.group({

    firstName: [
      '',
      [Validators.required, Validators.minLength(2)]
    ],

    lastName: [
      '',
      [Validators.required, Validators.minLength(2)]
    ],

    email: [
      '',
      [Validators.required, Validators.email]
    ],

    phone: [
      '',
      [
        Validators.required,
        Validators.pattern(/^[0-9]{10}$/)
      ]
    ],

    adress: [
      '',
      [Validators.required, Validators.minLength(5)]
    ],

    city: [
      '',
      [Validators.required, Validators.minLength(2)]
    ],

    postalCode: [
      '',
      [
        Validators.required,
        Validators.pattern(/^[0-9]{5}$/)
      ]
    ],

    paymentMethod: ['cash', Validators.required],

    notes: [''],

    acceptTerms: [false, Validators.requiredTrue]
  });

  submitOrder(): void {

    // Έλεγχος καλαθιού
    if (this.cartService.items().length === 0) {
      this.router.navigate(['/cart']);
      return;
    }

    // Έλεγχος φόρμας
    if (this.checkoutForm.invalid) {
      this.checkoutForm.markAllAsTouched();
      return;
    }

    // Αποθήκευση ποσού ΠΡΙΝ αδειάσει το καλάθι
    const total = this.cartService.subtotal();

    if (!Number.isFinite(total) || total <= 0) {
      console.error('Μη έγκυρο σύνολο:', total);
      return;
    }

    const customerData = this.checkoutForm.getRawValue();

    const orderData = {
      customer: customerData,
      items: this.cartService.items(),
      total: total,
      createdAt: new Date().toISOString()
    };

    console.log('Νέα παραγγελία:', orderData);

    // Αποθήκευση ποσού για την οθόνη επιτυχίας
    this.completeOrderTotal = total;

    // Δημιουργία αριθμού παραγγελίας
    this.orderNumber = `ORD-${Date.now().toString().slice(-6)}`;

    // Εμφάνιση επιτυχίας
    this.orderCompleted = true;

    // Άδειασμα καλαθιού
    this.cartService.clearCart();

    // Επαναφορά φόρμας
    this.checkoutForm.reset({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      adress: '',
      city: '',
      postalCode: '',
      paymentMethod: 'cash',
      notes: '',
      acceptTerms: false
    });
  }
}
