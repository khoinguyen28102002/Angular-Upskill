import { Component, inject } from "@angular/core";
import { Router, RouterOutlet } from "@angular/router";
import { ButtonModule } from "primeng/button";
import { BadgeModule } from "primeng/badge";
import { ToastModule } from "primeng/toast";
import { CartStore } from "../../core/stores/cart.store";

@Component({
  selector: "app-main-layout",
  imports: [RouterOutlet, ButtonModule, BadgeModule, ToastModule],
  templateUrl: "./main-layout.html",
  styleUrl: "./main-layout.css",
})
export class MainLayout {
  private readonly router = inject(Router);
  readonly cartStore = inject(CartStore);

  goTo(url: string): void {
    this.router.navigateByUrl(url);
  }
}
