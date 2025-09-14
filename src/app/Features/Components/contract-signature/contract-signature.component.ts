import { Component, OnDestroy, OnInit } from '@angular/core';
import { LoanService } from '../../../Shared/Services/LoanService/loan-service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-contract-signature',
  templateUrl: './contract-signature.component.html',
  styleUrls: ['./contract-signature.component.css'],
})
export class ContractSignatureComponent implements OnInit, OnDestroy {
  showNafathPopup = false;
  showSuccessPopup = false;
  nafathTimer = 5;
  transactionId!: number;
  private timerInterval: any;
  transactionStatus!: number;
  constructor(private loan: LoanService, private router: Router) {
    const navigation = this.router.getCurrentNavigation();
    const transaction = navigation?.extras?.state?.['transactionId'];
    const transactionStatus = navigation?.extras?.state?.['transactionStatus'];
    this.transactionId = transaction;
    this.transactionStatus = transactionStatus;
    if (!this.transactionId) {
      this.router.navigate(['/CouponApproval']);
    }
  }
  ngOnInit(): void {
    if (this.transactionStatus && this.transactionStatus == 8) {
      this.showSuccessPopup = true;
      setTimeout(() => {
        this.activateTransaction();
      }, 5000);
    }
  }

  handleAccept() {
    this.signContract(true);
  }

  handleReject() {
    this.signContract(false);
  }

  closePopup() {
    this.showNafathPopup = false;
    this.showSuccessPopup = false;
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
  }

  private startNafathTimer() {
    this.nafathTimer = 5;

    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }

    this.timerInterval = setInterval(() => {
      this.nafathTimer--;

      if (this.nafathTimer <= 0) {
        clearInterval(this.timerInterval);
        this.showNafathPopup = false;
        this.showSuccessPopup = true;
        setTimeout(() => {
          this.activateTransaction();
        }, 1000);
      }
    }, 1000);
  }

  resendReceipt() {
    alert('سيتم إعادة إرسال السند قريباً');
  }

  ngOnDestroy() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
  }

  signContract(sign: boolean) {
    this.loan.signContract(this.transactionId, sign).subscribe({
      next: (resp) => {
        if (sign) {
          this.showNafathPopup = true;
          this.startNafathTimer();
        } else {
          this.router.navigate(['/HomePage']);
        }
      },
    });
  }

  activateTransaction() {
    this.loan.activateTransaction(this.transactionId).subscribe({
      next: (resp) => {
        console.log(resp);
        this.router.navigate(['/PurchaseAndPickupSuccess'], {
          state: { data: resp.data },
        });
      },
    });
  }
}
