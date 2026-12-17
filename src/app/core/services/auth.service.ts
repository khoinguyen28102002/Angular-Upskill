import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "../../../environments/environment";
import { AuthTokens, AuthUser, LoginRequest, LoginResponse } from "../models/auth.model";
import { Observable } from "rxjs";


@Injectable({providedIn: 'root'})
export class AuthService{
  private readonly httpService = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  login(request: LoginRequest): Observable<LoginResponse>{
    return this.httpService.post<LoginResponse>(
      `${this.apiUrl}/auth/login`,
      request
    );
  }

  getCurrentUser(accessToken: string): Observable<AuthUser>{
    return this.httpService.get<AuthUser>(
      `${this.apiUrl}/auth/me`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      }
    )
  }

  refreshToken(refreshToken: string): Observable<AuthTokens>{
    return this.httpService.post<AuthTokens>(
      `${this.apiUrl}/auth/refresh`,
      { refreshToken, expiresInMins: 30 }
    )
  }
}
