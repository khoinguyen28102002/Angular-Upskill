import { CommonModule } from "@angular/common";
import { Component, DestroyRef, inject, OnInit, signal } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { ActivatedRoute, Router } from "@angular/router";
import { ButtonModule } from "primeng/button";
import { Product } from "../../../core/models/product.model";
import { ProductService } from "../../../core/services/product.service";
import { CartStore } from "../../../core/stores/cart.store";
import { MessageService } from "primeng/api";

@Component({
  selector: "app-product-detail",
  imports: [CommonModule, ButtonModule],
  templateUrl: "./product-detail.html",
  styleUrl: "./product-detail.css",
})
export class ProductDetail implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly productService = inject(ProductService);
  private readonly destroyRef = inject(DestroyRef);
  readonly cartStore = inject(CartStore);
  private readonly messageService = inject(MessageService);

  readonly product = signal<Product | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly selectedImage = signal("");

  ngOnInit(): void {
    this.loadProduct();
  }

  loadProduct(): void {
    const id = Number(this.route.snapshot.paramMap.get("id"));
    if (!Number.isInteger(id) || id < 1) {
      this.error.set("The requested product could not be found.");
      this.loading.set(false);
      return;
    }
    this.loading.set(true);
    this.productService
      .getProduct(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (product) => {
          this.product.set(product);
          this.selectedImage.set(product.images?.[0] || product.thumbnail);
          this.loading.set(false);
        },
        error: () => {
          this.error.set("Unable to load this product. Please try again.");
          this.loading.set(false);
        },
      });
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

  goToProducts(): void {
    this.router.navigate(["/products"]);
  }
  goToCart(): void {
    this.router.navigate(["/cart"]);
  }
  goToEditProduct(): void {
    const productId = this.product()?.id;
    if (productId) {
      this.router.navigate(["/products", productId, "edit"]);
    }
  }
}
