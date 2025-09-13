import { Injectable } from '@angular/core';
import { environment } from '../../Environment/environment';
import { Isubmitplans } from '../../Models/isubmitplans';
import { HttpClient, HttpInterceptorFn } from '@angular/common/http';
import { ApiResponse } from '../../Models/api-response';
import { IGetCustomerTrx } from './../../Models/iget-customer-trx';
import { InstallmentPlans } from '../../Models/installment-plan';
import { ISubmitWebTransaction } from '../../Models/isubmit-web-transaction';
import { IRecalculateOptions } from '../../Models/i-recalculate-options';

@Injectable({
  providedIn: 'root',
})
export class LoanService {
  baseUrl = environment.LoanUrl;
  constructor(private http: HttpClient) {}

  //#region Transactions APIS

  // ConfirmTransaction
  ConfirmTransaction(transactionId: number, proccess: boolean) {
    return this.http.post<ApiResponse<any>>(
      `${this.baseUrl}/Transactions/ConfirmTransaction`,
      {
        transactionId: transactionId,
        proceed: proccess,
      }
    );
  }

  // SubmitTransaction
  submitTransaction(model: Isubmitplans) {
    return this.http.post(
      `${this.baseUrl}/Transactions/SubmitTransaction`,
      model
    );
  }

  submitWebTransaction(model: ISubmitWebTransaction) {
    return this.http.post<ApiResponse<any>>(
      `${this.baseUrl}/Transactions/SubmitTransactionWeb`,
      model
    );
  }

  // Contract Signture
  signContract(transactionId: number, sign: boolean) {
    return this.http.post<ApiResponse<any>>(
      `${this.baseUrl}/Transactions/SignContract`,
      {
        transactionId: transactionId,
        sign: sign,
      }
    );
  }
  // Activate Transaction
  activateTransaction(transactionId: number) {
    return this.http.post<ApiResponse<any>>(
      `${this.baseUrl}/Transactions/ActivateTransaction`,
      {
        transactionId: transactionId,
      }
    );
  }
  activateTransactionWeb(transactionId: number) {
    return this.http.post<ApiResponse<any>>(
      `${this.baseUrl}/Transactions/ActivateTransactionWeb`,
      {
        transactionId: transactionId,
      }
    );
  }

  // Refetch Transaction Notification
  getNotifications() {
    return this.http.get<ApiResponse<any>>(
      `${this.baseUrl}/Notifications/CustomerNotification`
    );
  }
  //#endregion

  //#region Get Transactions Details

  //Get Customer Transaction
  getTransactions(model: IGetCustomerTrx) {
    return this.http.post<ApiResponse<any>>(
      `${this.baseUrl}/Transactions/GetCustomerTransactions`,
      model
    );
  }

  // Get Customer Deposits
  getDeposits() {
    return this.http.get<ApiResponse<any>>(
      `${this.baseUrl}/Deposits/GetDeposits`
    );
  }

  // Get Transaction Details
  getTransactionDetails(transactionId: number) {
    return this.http.get<ApiResponse<any>>(
      `${this.baseUrl}/Deposits/GetDepositsByTransaction?transactionId=${transactionId}`
    );
  }

  //#endregion

  // Get Coupon
  getCoupon() {
    return this.http.get<ApiResponse<any>>(`${this.baseUrl}/Coupon/GetCoupon`);
  }

  //#region Deposits Payment
  getDepositAmount(depositId: number) {
    return this.http.get<ApiResponse<any>>(
      `${this.baseUrl}/Settlements/DepositSettlement/${depositId}`
    );
  }

  getEarlySettlementAmount(transactionId: number) {
    return this.http.get<ApiResponse<any>>(
      `${this.baseUrl}/Settlements/EarlySettlementAmount/${transactionId}`
    );
  }

  submitDeposit(depositId: number, amount: number) {
    return this.http.post<ApiResponse<any>>(
      `${this.baseUrl}/Settlements/DepositSettlement`,
      {
        depositId: depositId,
        paymentMethod: 1,
        amount: amount,
      }
    );
  }
  submitEarlySettlement(transactionId: number, amount: number) {
    return this.http.post<ApiResponse<any>>(
      `${this.baseUrl}/Settlements/EarlySettlementAmount`,
      {
        transactionId: transactionId,
        paymentMethod: 1,
        amount: amount,
      }
    );
  }
  //#endregion
  //#region Calculate Options
  reCalculateOptions(model: IRecalculateOptions) {
    return this.http.post<ApiResponse<any>>(
      `${environment.LoanUrl}/Transactions/CalculateItemOptions`,
      model
    );
  }

  getPlans(merchant: number, price: number) {
    return this.http.post<ApiResponse<InstallmentPlans>>(
      `${this.baseUrl}/Transactions/CalculateOptions`,
      {
        merchantId: merchant,
        amount: price,
      }
    );
  }
  //#endregion
}
