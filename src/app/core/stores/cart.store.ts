import { computed, Injectable, signal } from "@angular/core";
import { CartItem } from "../models/cart.model";
import { Product } from "../models/product.model";

@Injectable({ providedIn: "root" })
export class CartStore {
  private readonly storageKey = "mini-store-cart";
  private readonly _items = signal<CartItem[]>(this.readItems());
  readonly items = this._items.asReadonly();
  readonly count = computed(() =>
    this._items().reduce((sum, item) => sum + item.quantity, 0)
  );
  readonly total = computed(() =>
    this._items().reduce(
      (sum, item) => sum + this.price(item.product) * item.quantity,
      0
    )
  );

  add(product: Product): void {
    const exists = this._items().some((item) => item.product.id === product.id);
    const items = exists
      ? this._items().map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      : [...this._items(), { product, quantity: 1 }];
    this.setItems(items);
  }
  
  decrease(id: number): void {
    this.setItems(
      this._items()
        .map((item) =>
          item.product.id === id
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  remove(id: number): void {
    this.setItems(this._items().filter((item) => item.product.id !== id));
  }

  clear(): void {
    this.setItems([]);
  }

  price(product: Product): number {
    return product.price * (1 - product.discountPercentage / 100);
  }

  private setItems(items: CartItem[]): void {
    this._items.set(items);
    localStorage.setItem(this.storageKey, JSON.stringify(items));
  }

  private readItems(): CartItem[] {
    try {
      return JSON.parse(
        localStorage.getItem(this.storageKey) ?? "[]"
      ) as CartItem[];
    } catch {
      return [];
    }
  }
}
