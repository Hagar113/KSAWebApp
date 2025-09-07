import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { LoanService } from '../../../Shared/Services/LoanService/loan-service';
import { AuthService } from '../../../Shared/Services/AuthService/auth-service';

@Component({
  selector: 'app-success-request',
  imports: [],
  templateUrl: './success-request.component.html',
  styleUrl: './success-request.component.css',
})
export class SuccessRequestComponent implements OnInit {
  transactionId: number = 0;
  constructor(
    private router: Router,
    private loan: LoanService,
    private auth: AuthService
  ) {
    const navigation = this.router.getCurrentNavigation();
    const transaction = navigation?.extras?.state?.['transactionId'];
    this.transactionId = transaction;
  }
  ngOnInit(): void {
    const transactionId = this.auth.getFromSession('trxId');
    console.log(transactionId);
    this.transactionId = parseInt(transactionId ?? '0');
    console.log(this.transactionId);
    if (this.transactionId == 0) {
      // There is No TransactionId Redirect To The Coupon Page
      this.router.navigate(['/CouponApproval']);
    }
  }

  activateTransction() {
    this.loan.activateTransaction(this.transactionId).subscribe({
      next: (resp) => {
        console.log(resp);
        this.auth.clearSession();
        this.router.navigate(['/PurchaseAndPickupSuccess'], {
          state: { data: resp.data },
        });
      },
    });
  }
}
