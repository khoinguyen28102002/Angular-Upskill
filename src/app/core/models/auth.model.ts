export interface LoginRequest{
  username: string;
  password: string;
  expiresInMins?: number;
}

export interface AuthUser{
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender: string;
  image: any;
}

export interface AuthTokens{
  accessToken: string;
  refreshToken: string;
}

export interface LoginResponse extends AuthTokens, AuthUser{}