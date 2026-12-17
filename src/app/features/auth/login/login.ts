import { Component, inject } from '@angular/core';
import {
  FormGroup,
  FormControl,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';
import { CardModule } from 'primeng/card';
import { PasswordModule } from 'primeng/password';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { InputIcon } from 'primeng/inputicon';
import { IconField } from 'primeng/iconfield';
import { AuthStore } from '../../../core/stores/auth.store';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    CardModule,
    InputTextModule,
    PasswordModule,
    ButtonModule,
    InputIcon,
    IconField,
  ],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  readonly authStore = inject(AuthStore);
  private readonly router = inject(Router);

  loginForm = new FormGroup({
    username: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    })
  })

  onSubmit() {
    if (this.loginForm.invalid || this.authStore.loading()) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { username, password } = this.loginForm.getRawValue();
    this.authStore.login({ username, password }).subscribe({
      next: () => this.router.navigateByUrl('/'),
      error: () => {
        // The store exposes the user-friendly error through authStore.error().
      },
    });
  }
}
