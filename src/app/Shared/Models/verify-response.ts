export interface VerifyResponse {
  message: string; // JWT token
  isSuccess: boolean;
  errors: string[] | null;
  expireDate: string; // ISO date string
  securityLevel: number;
}
