export interface User {
  id: string;
  name: string;
  email: string;
  lastLoginAt: string;
  signedUpAt: string;
  isEmailVerified: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  errors: unknown;
  timestamp: string;
}
