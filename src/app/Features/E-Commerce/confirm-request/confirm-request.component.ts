import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { LoanService } from '../../../Shared/Services/LoanService/loan-service';
import { ISubmitWebTransaction } from '../../../Shared/Models/isubmit-web-transaction';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-request',
  imports: [CommonModule],
  templateUrl: './confirm-request.component.html',
  styleUrl: './confirm-request.component.css',
})
export class ConfirmRequestComponent implements OnInit {
  @Input() plan!: any;
  @Input() merchantId!: number;
  @Input() amount!: number;
  @Input() price!: number;
  @Input() transactionId!: number;
  @Input() phoneNumber!: string;
  @Input() couponCode!: string;
  @Input() source!: number;
  @Output() next = new EventEmitter<void>();
  @Output() back = new EventEmitter<void>();
  @Output() gettransactionId = new EventEmitter<number>();
  date = new Date();
  months: number = 0;
  interest: number = 0;
  monthlyAmount: string = '';
  currentDate: string = '';
  currentTime: string = '';
  showSuccess = false;
  totalAmount: number = 0;
  showFinalSuccess: boolean = false;
  promissoryNote: boolean = false;
  disabled = false;
  deliveryCode: string = '';

  constructor(private router: Router, private loan: LoanService) {}
  ngOnInit(): void {
    if (this.plan) {
      this.months = this.plan.months;
      this.interest = this.plan.interestRate;
      this.monthlyAmount = this.plan.monthlyPaid.toFixed(2);
      this.totalAmount = this.plan.price;
      console.log('Plan received in confirm payment:', this.plan);
    }
  }

  mockData = {
    time: '21:56 م',
    monthlyAmount: '400 SAR',
    creditLimit: '3,000 SAR',
    downPayment: '2,000 SAR',
    requestedAmount: '5,000 SAR',
  };
  goToPlans() {
    this.back.emit();
  }

  submit() {
    if (this.price - this.amount > 0) {
      this.next.emit();
    } else {
      this.submitWebTransaction();
    }
  }

  submitWebTransaction() {
    let model: ISubmitWebTransaction = {
      amount: this.price,
      merchantId: this.merchantId,
      mobileNumber: this.phoneNumber,
      months: this.months,
      monthlyPaid: +this.monthlyAmount,
      interestRate: this.interest,
      couponCode: this.couponCode,
    };

    this.loan.submitWebTransaction(model).subscribe({
      next: (response) => {
        console.log(response);
        this.transactionId = response.data.transactionId;
        this.gettransactionId.emit(this.transactionId);
        this.next.emit();
        this.showSuccess = true;
        this.disabled = false;
      },
      error: (err) => {
        this.disabled = false;
      },
    });
  }
}
