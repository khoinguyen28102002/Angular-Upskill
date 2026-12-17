import { Component, DestroyRef, inject, OnInit, signal } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Router } from "@angular/router";
import { ButtonModule } from "primeng/button";
import { InputTextModule } from "primeng/inputtext";
import { CartStore } from "../../../core/stores/cart.store";
import { MessageService } from "primeng/api";
import { ProductService } from "../../../core/services/product.service";
import { Product } from "../../../core/models/product.model";

@Component({
  selector: "app-product-list",
  imports: [CommonModule, FormsModule, ButtonModule, InputTextModule],
  templateUrl: "./product-list.html",
  styleUrl: "./product-list.css",
})
export class ProductList implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  readonly cartStore = inject(CartStore);
  private readonly messageService = inject(MessageService);

  readonly products = signal<Product[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly search = signal("");
  readonly page = signal(0);
  readonly pageSize = 12;
  readonly total = signal(0);

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading.set(true);
    this.error.set(null);
    this.productService
      .getProducts(this.page() * this.pageSize, this.pageSize, this.search())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          this.products.set(result.products);
          this.total.set(result.total);
          this.loading.set(false);
        },
        error: () => {
          this.error.set("Unable to load products. Please try again.");
          this.loading.set(false);
        },
      });
  }

  submitSearch(): void {
    this.page.set(0);
    this.loadProducts();
  }

  changePage(nextPage: number): void {
    if (nextPage < 0 || nextPage >= this.pageCount()) {
      return;
    }
    this.page.set(nextPage);
    this.loadProducts();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  pageCount(): number {
    return Math.ceil(this.total() / this.pageSize);
  }

  discountPrice(product: Product): number {
    return product.price * (1 - product.discountPercentage / 100);
  }

  addToCart(product: Product): void {
    try {
      this.cartStore.add(product);
      this.messageService.add({
        severity: "success",
        summary: "Added to cart",
        detail: `${product.title} was added successfully.`,
        life: 2500,
      });
    } catch {
      this.messageService.add({
        severity: "error",
        summary: "Unable to add product",
        detail: "Please try again.",
      });
    }
  }

  goToProduct(id: number): void {
    this.router.navigate(["/products", id]);
  }

  trackById(_: number, product: Product): number {
    return product.id;
  }
}
