import { Routes } from '@angular/router';
import { Login } from './features/auth/login/login';
import { ProductList } from './features/products/product-list/product-list';
import { MainLayout } from './layouts/main-layout/main-layout';
import { Cart } from './features/cart/cart';
import { authGuard } from './core/guards/auth.guard';
import { unsavedChangesGuard } from './core/guards/unsave-changes.guard';

export const routes: Routes = [
  {
    path: 'login',
    component: Login,
    title: 'Login',
  },
  {
    path: '',
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    component: MainLayout,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'products',
      },
      {
        path: 'products/:id',
        loadComponent: () => 
          import('./features/products/product-detail/product-detail').then(m => m.ProductDetail),
        title: 'Product Detail',
      },
      {
        path: 'products/:id/edit',
        canDeactivate: [unsavedChangesGuard],
        loadComponent: () => 
          import('./features/products/product-form/product-form').then(m => m.ProductForm),
        title: 'Edit Product'
      },
      {
        path: 'products',
        pathMatch: 'full',
        component: ProductList,
        title: 'Products',
      },
      {
        path: 'cart',
        loadComponent: () =>
          import('./features/cart/cart').then(m => m.Cart),
        title: 'Cart',
      }
    ]
  }
];
