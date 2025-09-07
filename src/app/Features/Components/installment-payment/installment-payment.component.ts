import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { LoanService } from '../../../Shared/Services/LoanService/loan-service';
import { ISubmitWebTransaction } from '../../../Shared/Models/isubmit-web-transaction';

@Component({
  selector: 'app-installment-payment',
  imports: [CommonModule, DatePipe, DecimalPipe],
  templateUrl: './installment-payment.component.html',
  styleUrl: './installment-payment.component.css',
})
export class InstallmentPaymentComponent implements OnInit {
  // =================== Constructor ===================
  @Input() plan!: any;
  @Input() merchantId!: number;
  @Input() couponamount!: number;
  @Input() price!: number;
  @Input() transactionId!: number;
  @Input() phoneNumber!: string;
  @Input() couponCode!: string;
  @Input() source!: number;
  @Output() next = new EventEmitter<void>();
  @Output() back = new EventEmitter<void>();
  @Output() gettransactionId = new EventEmitter<number>();
  currentDate = new Date();
  depositDetails: any;
  amount: number = 0;
  installmentDueDate: string = '';
  disabled = true;
  title: string = 'طريقه الدفع';
  transaction: any;
  showErrorPopup: boolean = false;
  errorMessage: string = '';
  showsuccessPopup: boolean = false;
  successMessage: string = '';
  trxId: any;
  depositSource: any;
  constructor(private router: Router, private loan: LoanService) {
    const navigation = this.router.getCurrentNavigation();
    const deposit = navigation?.extras?.state?.['deposit'];
    const transaction = navigation?.extras?.state?.['transaction'];
    const transactionId = navigation?.extras?.state?.['transactionId'];
    this.depositSource = navigation?.extras?.state?.['source'];
    this.transaction = transaction;
    this.depositDetails = deposit;
    this.trxId = transactionId;
  }
  ngOnInit(): void {
    if (!this.source) {
      if (!this.depositDetails && !this.transaction) {
        this.title = 'طريقه الدفع';
        this.router.navigate(['/MyInstallment']);
      } else if (this.transaction) {
        this.title = 'الدفع المبكر';
        this.loan.getEarlySettlementAmount(this.transaction.id).subscribe({
          next: (res) => {
            console.log(res);
            this.amount = res.data.totalAmount;
          },
        });
      } else {
        this.title = 'دفع القسط';
        this.loan.getDepositAmount(this.depositDetails.id).subscribe({
          next: (Response) => {
            console.log(Response);
            this.amount = Response.data.totalAmount;
            this.installmentDueDate = this.depositDetails.dueDate;
          },
        });
      }
    }
  }

  // =================== Properties ===================
  selectedPaymentMethod: string = '';

  installment = {
    productName: 'Airpods Pro',
    imageUrl: 'https://example.com/images/airpods.png',
    installmentDueDate: '2024-10-26',
    installmentPaidDate: '2024-10-26',
    amount: 666.67,
  };

  // =================== Navigation Methods ===================

  goToMyInstallment() {
    if (this.source) {
      this.back.emit();
    } else {
      if (this.depositDetails) {
        if (this.depositSource && this.depositSource == 2) {
          this.router.navigate(['/RequestDetails'], {
            queryParams: { id: this.trxId },
          });
        } else {
          this.router.navigate(['/MyInstallment']);
        }
      } else {
        this.router.navigate(['/MyInstallment']);
      }
    }
  }
  // =================== Helper Methods =======================

  selectPayment(method: string) {
    console.log(method);
    console.log('Payment Selected', method);
    this.selectedPaymentMethod = method;
    this.disabled = false;
  }

  pay() {
    if (!this.source) {
      if (this.depositDetails) {
        this.loan.submitDeposit(this.depositDetails.id, this.amount).subscribe({
          next: (Response) => {
            this.showsuccessPopup = true;
            setTimeout(() => {
              this.showsuccessPopup = false;
              if (this.depositSource && this.depositSource == 2) {
                this.router.navigate(['/RequestDetails'], {
                  queryParams: { id: this.trxId },
                });
              } else {
                this.goToMyInstallment();
              }
            }, 3000);
          },
          error: (err) => {
            this.showErrorPopup = true;

            setTimeout(() => {
              this.showErrorPopup = false;
            }, 3000);
            this.errorMessage = err.error.message ?? 'خطأ اثناء ';
          },
        });
      }
      if (this.transaction) {
        this.loan
          .submitEarlySettlement(this.transaction.id, this.amount)
          .subscribe({
            next: (response) => {
              this.showsuccessPopup = true;
              setTimeout(() => {
                this.showsuccessPopup = false;
                this.goToMyInstallment();
              }, 3000);
              console.log(response);
            },
          });
      }
    } else {
      let submitModel: ISubmitWebTransaction = {
        amount: this.price > this.couponamount ? this.couponamount : this.price,
        couponCode: this.couponCode,
        interestRate: this.plan.interestRate,
        merchantId: this.merchantId,
        mobileNumber: this.phoneNumber,
        monthlyPaid: this.plan.monthlyPaid,
        months: this.plan.months,
      };
      this.loan.submitWebTransaction(submitModel).subscribe({
        next: (response) => {
          console.log(response);
          this.gettransactionId.emit(response.data.transactionId);
          this.next.emit();
        },
      });
    }
  }
}
