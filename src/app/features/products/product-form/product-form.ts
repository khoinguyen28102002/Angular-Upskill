import { ChangeDetectorRef, Component, computed, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProductService } from '../../../core/services/product.service';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, finalize } from 'rxjs/operators';
import { HttpErrorResponse } from '@angular/common/http';
import { of } from 'rxjs';
import { SelectModule } from 'primeng/select';
import { ButtonModule } from 'primeng/button';
import { CanLeave } from '../../../core/guards/unsave-changes.guard';

interface CategoryOption {
  label: string;
  value: string;
}

@Component({
  selector: 'app-product-form',
  imports: [ReactiveFormsModule, SelectModule, ButtonModule],
  templateUrl: './product-form.html',
  styleUrl: './product-form.css',
})
export class ProductForm implements CanLeave {
  private readonly productService = inject(ProductService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  private productId: number | null = null;
  productForm = new FormGroup({
    title: new FormControl('', { nonNullable: true, validators: Validators.required }),
    price: new FormControl(0, { nonNullable: true, validators: [Validators.required, Validators.min(0)] }),
    category: new FormControl('', { nonNullable: true, validators: Validators.required }),
    description: new FormControl('', { nonNullable: true }),
  });

  isSavingChanges = false;
  isLoadingProduct = false;

  categoryOptions: CategoryOption[] = [];

  ngOnInit() {
    this.isLoadingProduct = true;

    this.productService.getCategories().pipe(
      catchError((error: HttpErrorResponse) => {
        console.error('Error fetching categories:', error);
        return of([]); // Return an empty array on error
      })
    ).subscribe((categories) => {
      this.categoryOptions = categories.map(category => ({
        label: category.name,
        value: category.slug
      }));
    });
    this.route.paramMap.subscribe((params) => {
      const idParam = params.get('id');
      if (idParam) {
        this.productId = Number(idParam);
        this.productService.getProduct(this.productId)
        .pipe(
          finalize(() => {
            this.isLoadingProduct = false;
            this.changeDetector.markForCheck();
          }),
          catchError((error: HttpErrorResponse) => {
            console.error('Error fetching product:', error);
            return of(); // Return an empty product object on error
          })
        )
        .subscribe((product) => {
          this.productForm.patchValue({
            title: product?.title,
            price: product?.price,
            category: product?.category,
            description: product?.description,
          });
          console.log('Product loaded:', this.productForm.getRawValue());
        });
      }
    });

  }

  hasChanges(): boolean {
    return this.productForm.dirty;
  }

  isInvalidForm(): boolean {
    return this.productForm.invalid;
  }

  editProduct() {
    if (!this.productForm.valid || this.productId === null) {
      return;
    }

    const updatedProduct = {
      title: this.productForm.controls.title.value,
      price: this.productForm.controls.price.value,
      category: this.productForm.controls.category.value,
      description: this.productForm.controls.description.value,
    };

    this.isSavingChanges = true;
    this.productService.updateProduct(this.productId, updatedProduct)
      .pipe(
        finalize(() => {
          this.isSavingChanges = false;
          this.changeDetector.markForCheck();
        }),
        catchError((error: HttpErrorResponse) => {
          console.error('Error updating product:', error);
          return of(); // Handle the error appropriately
        })
      )
      .subscribe(() => {
        this.router.navigate(['/products', this.productId]);
      });
  }

  onSubmit() {
    this.editProduct();
  }

  onCancel() {
    this.router.navigate(['/products', this.productId]);
  }

  backToProductList() {
    this.router.navigate(['/products']);
  }
}
