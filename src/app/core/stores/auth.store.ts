import { computed, inject, Injectable, signal } from "@angular/core";
import { AuthUser, LoginRequest, LoginResponse } from "../models/auth.model";
import { catchError, finalize, Observable, of, switchMap, tap } from "rxjs";
import { AuthService } from "../services/auth.service";
import { HttpErrorResponse } from "@angular/common/http";


@Injectable({providedIn: 'root'})
export class AuthStore{

  private readonly authService = inject(AuthService);

  private readonly _user = signal<AuthUser | null>(null);
  private readonly _accessToken = signal<string | null>(null);
  private readonly _refreshToken = signal<string | null>(null);
  private readonly _loading = signal<boolean>(false);
  private readonly _error = signal<string | null>(null);

  readonly user = this._user.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly accessToken = this._accessToken.asReadonly();
  readonly refreshToken = this._refreshToken.asReadonly();

  readonly isAuthenticated = computed(() =>
    !!this._accessToken() && !!this._user()
  );

  readonly fullName = computed(() =>{
    const user = this._user();

    return user
      ? `${user.firstName} ${user.lastName}`
      : '';
  });
  
  login(request: LoginRequest): Observable<LoginResponse>{
    this._loading.set(true);
    this._error.set(null);

    return this.authService.login(request).pipe(
      tap(res => {
        this._user.set(res);
        
        this._accessToken.set(res.accessToken);
        this._refreshToken.set(res.refreshToken);
        
        localStorage.setItem('accessToken', res.accessToken);
        localStorage.setItem('refreshToken', res.refreshToken);
      }),
      finalize(() => {
        this._loading.set(false);
      }),
      catchError((err: HttpErrorResponse) => {
        this._error.set(
          typeof err.error?.message === 'string'
            ? err.error.message
            : err.status === 0
              ? 'Unable to connect to the server. Please try again.'
              : 'Invalid username or password.'
        );
        throw err;
      })
    )
  }

  logout(): void {
    this._user.set(null);
    this._accessToken.set(null);
    this._refreshToken.set(null);
    this._error.set(null);
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }

  restoreSession(): Observable<AuthUser | null> {
    const accessToken = localStorage.getItem('accessToken');
    const refreshToken = localStorage.getItem('refreshToken');

    if (!accessToken) {
      return of(null);
    }

    return this.authService.getCurrentUser(accessToken).pipe(
      tap(user => {
        this._user.set(user);
        this._accessToken.set(accessToken);
        this._refreshToken.set(refreshToken);
      }),
      catchError(() => {
        if (!refreshToken) {
          this.logout();
          return of(null);
        }

        return this.authService.refreshToken(refreshToken).pipe(
          tap(tokens => {
            this._accessToken.set(tokens.accessToken);
            this._refreshToken.set(tokens.refreshToken);
            localStorage.setItem('accessToken', tokens.accessToken);
            localStorage.setItem('refreshToken', tokens.refreshToken);
          }),
          switchMap(tokens => this.authService.getCurrentUser(tokens.accessToken)),
          tap(user => this._user.set(user)),
          catchError(() => {
            this.logout();
            return of(null);
          })
        );
      })
    );
  }
}
