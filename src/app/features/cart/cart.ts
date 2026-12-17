import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CartStore } from '../../core/stores/cart.store';

@Component({
  selector: 'app-cart',
  imports: [CommonModule, ButtonModule],
  templateUrl: './cart.html',
  styleUrl: './cart.css'
})

export class Cart {
  readonly cartStore = inject(CartStore);
  private readonly router = inject(Router);

  goToProducts(): void {
    this.router.navigateByUrl('/products');
  }

  goToProduct(id: number): void {
    this.router.navigate(['/products', id]);
  }
}
