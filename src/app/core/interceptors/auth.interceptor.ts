import { HttpInterceptorFn } from "@angular/common/http";
import { inject } from "@angular/core";
import { AuthStore } from "../stores/auth.store";
import { environment } from "../../../environments/environment";

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authStore = inject(AuthStore);
  const token = authStore.accessToken();

  const isApiRequest = req.url.startsWith(environment.apiUrl);
  const isAuthRequest = /\/auth\/(login|refresh)$/.test(req.url);

  if (!isApiRequest || isAuthRequest || !token) {
    return next(req);
  }

  return next(req.clone({
    setHeaders: { Authorization: `Bearer ${token}` },
  }));
};
