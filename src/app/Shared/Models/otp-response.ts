import { OtpData } from './otp-data';

export interface OtpResponse {
  data: OtpData;
  isSuccess: boolean;
  message: string;
  exception: string | null;
}
