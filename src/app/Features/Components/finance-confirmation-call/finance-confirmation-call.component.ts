import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-finance-confirmation-call',
  templateUrl: './finance-confirmation-call.component.html',
  styleUrls: ['./finance-confirmation-call.component.css'],
})
export class FinanceConfirmationCallComponent implements OnInit, OnDestroy {
  timeRemaining = 119;
  timerValue = '1:59';
  private intervalId: any;
  private timeoutId: any;
  transactionId!: number;
  constructor(private router: Router) {
    const navigation = this.router.getCurrentNavigation();
    const transaction = navigation?.extras?.state?.['transactionId'];
    this.transactionId = transaction;
    if (!this.transactionId) {
      this.router.navigate(['/CouponApproval']);
    }
  }

  ngOnInit(): void {
    this.startTimer();

    this.timeoutId = setTimeout(() => {
      this.router.navigate(['/ContractSignature'], {
        state: {
          transactionId: this.transactionId,
        },
      });
    }, 5000);
  }

  ngOnDestroy(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }
  }

  private startTimer(): void {
    this.updateTimer();
    this.intervalId = setInterval(() => {
      if (this.timeRemaining > 0) {
        this.timeRemaining--;
        this.updateTimer();
      } else {
        this.timerValue = '0:00';
        clearInterval(this.intervalId);
      }
    }, 1000);
  }

  private updateTimer(): void {
    const minutes = Math.floor(this.timeRemaining / 60);
    const seconds = this.timeRemaining % 60;
    this.timerValue = `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  onReconnect(): void {
    alert('جاري إعادة الاتصال...');
    this.resetTimer();
  }

  onDownload(): void {
    alert('جاري تحميل التطبيق...');
  }

  onBack(): void {
    window.history.back();
  }

  onDownloadApp(): void {}

  private resetTimer(): void {
    clearInterval(this.intervalId);
    this.timeRemaining = 119;
    this.startTimer();
  }
}
