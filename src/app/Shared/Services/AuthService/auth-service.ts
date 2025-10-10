import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { JwtHelperService } from '@auth0/angular-jwt';
import { CookieService } from 'ngx-cookie-service';
import { environment } from '../../Environment/environment';
import { ApiResponse } from '../../Models/api-response';
import { IRegister } from '../../Models/iregister';
import { OtpData } from '../../Models/otp-data';
import { IveifyOtp } from '../../Models/iveify-otp';
import { ResetPinResponse } from '../../Models/ResetPinResponse ';
import { CreatePinResponse } from '../../Models/CreatePinResponse ';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  baseUrl = environment.auth;
  constructor(private http: HttpClient, private cookie: CookieService) {}

  Register(model: IRegister) {
    return this.http.post<ApiResponse<OtpData>>(
      `${this.baseUrl}/Users/ValidateAndSendOTP`,
      model
    );
  }

  loginWithMobileNumber(mobile: string) {
    return this.http.post<ApiResponse<OtpData>>(
      `${this.baseUrl}/Otps/CreateSendOtp`,
      {
        mobileNumber: mobile,
        type: 1,
        email: null,
      }
    );
  }

  verifyLoginCode(mobile: string, code: string) {
    return this.http.post<ApiResponse<any>>(
      `${this.baseUrl}/WebAppLogin/VerifyOTPForLogin`,
      {
        mobileNumber: mobile,
        otp: code,
      }
    );
  }
  verifyCode(model: IveifyOtp) {
    return this.http.post<ApiResponse<any>>(
      `${this.baseUrl}/Otps/VerifyOtp`,
      model
    );
  }

  evaluateCustomer(mobile: string, code: number, nid: string) {
    return this.http.post<ApiResponse<any>>(
      `${this.baseUrl}/Users/CreateUserAndEvaluateEligibility`,
      {
        mobileNumber: mobile,
        nafathCode: code,
        idNumber: nid,
      }
    );
  }

  storeToken(token: string) {
    var expirationDate = new Date();
    expirationDate.setDate(expirationDate.getDate() + 10);
    this.cookie.set('access', token, expirationDate);
    localStorage.setItem('access', token);
  }

  clearToken() {
    this.cookie.deleteAll();
    localStorage.removeItem('access');
  }
  getToken() {
    return localStorage.getItem('access');
    //this.cookie.get('access');
  }
  decodeToken() {
    const jwtHelper = new JwtHelperService();
    const token = this.getToken();
    if (token) return jwtHelper.decodeToken(token);
  }

  getuserId() {
    console.log(this.decodeToken());
    let userPayload = this.decodeToken();
    console.log(userPayload);
    if (userPayload)
      return userPayload[
        'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'
      ];
  }

  getuserFullName() {
    console.log(this.decodeToken());
    let userPayload = this.decodeToken();
    console.log(userPayload);
    if (userPayload) return userPayload['Name'];
  }
  newLoanRequest(amount: number) {
    return this.http.post(`${this.baseUrl}/Customers/LoanForExistCustomer`, {
      amount: amount,
    });
  }

  saveIntoSession(key: string, value: string) {
    sessionStorage.setItem(key, value);
  }

  getFromSession(key: string) {
    return sessionStorage.getItem(key);
  }

  clearSession() {
    sessionStorage.clear();
  }

  existUserPin(nid: string, mobile: string) {
    return this.http.post(`${this.baseUrl}/Users/ExistUserPIN`, {
      nid,
      mobileNumber: mobile,
    });
  }

  createPin(newPIN: string, confirmPIN: string, userId: number) {
    return this.http.post<CreatePinResponse>(
      `${this.baseUrl}/Passwords/CreatePIN`,
      {
        userID: userId,
        pin: newPIN,
        confirmPIN: confirmPIN,
      }
    );
  }
    changePin(payload: {
        oldPIN: string;
        newPIN: string;
        confirmNewPIN: string;
      }): Observable<ApiResponse<string>> {
        return this.http.post<ApiResponse<string>>(
          `${this.baseUrl}/Passwords/ChangePIN`,
          payload
        );
      }
  mobileAppLogin(mobile: string, pin: string) {
    return this.http.post<ApiResponse<any>>(
      `${this.baseUrl}/Authentication/MobileAppLogin`,
      {
        mobileNumber: mobile,
        pin: pin,
      }
    );
  }

  SendOtpForChangePIN(mobile: string) {
    return this.http.post<ApiResponse<OtpData>>(
      `${this.baseUrl}/Otps/CreateSendOtp`,
      {
        mobileNumber: mobile,
        type: 2,
        email: null,
      }
    );
  }

  resetPin(payload: {
    mobileNumber: string;
    otpCode: string;
    newPIN: string;
    confirmNewPIN: string;
  }) {
    return this.http.post<ResetPinResponse>(
      `${this.baseUrl}/Passwords/ResetPIN`,
      payload
    );
  }

  //#region Upload Documents
  uploadDocuments(model: FormData) {
    return this.http.post<ApiResponse<any>>(
      `${this.baseUrl}/Customers/UploadCustomerDocument`,
      model
    );
  }
  //#endregion
}
