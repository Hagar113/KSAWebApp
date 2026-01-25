import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { LoanService } from '../../../Shared/Services/LoanService/loan-service';
import { ISubmitWebTransaction } from '../../../Shared/Models/isubmit-web-transaction';
import { CMSService } from '../../../Shared/Services/CMSService/cms.service';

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

  // =================== CMS Content Properties ===================
  cmsContent: Record<string, string> = {};
  currentLang: 'ar' | 'en' = 'ar';

  constructor(
    private router: Router,
    private loan: LoanService,
    private cmsService: CMSService,
    private cdr: ChangeDetectorRef
  ) {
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
    // Set language to Arabic
    this.currentLang = 'ar';

    // Load CMS content for early settlement screen
    this.loadCMSContent();

    if (!this.source) {
      if (!this.depositDetails && (!this.transaction)) {
        this.title = 'طريقه الدفع';
        this.router.navigate(['/MyInstallment']);
      } else if (this.transaction) {
        this.title = this.cmsContent['EarlySettlement_1'] || 'الدفع المبكر';
        this.loan
          .getEarlySettlementAmount(this.transaction.id ?? this.trxId)
          .subscribe({
            next: (res) => {
              console.log(res);
              this.installment = res.data;
              this.amount = res.data.totalAmount;
            },
          });
      } else {
        this.title = 'دفع القسط';
        this.loan.getDepositAmount(this.depositDetails.id).subscribe({
          next: (Response) => {
            console.log(Response);
            this.installment = Response.data;
            this.amount = Response.data.totalAmount;
            this.installmentDueDate = this.depositDetails.dueDate;
          },
        });
      }
    }
  }

  // =================== CMS Methods ===================
  private loadCMSContent(): void {
    this.cmsService.getSectionStrings('early_settlement_screen', this.currentLang).subscribe({
      next: (strings) => {
        this.cmsContent = strings;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading Early Settlement screen CMS content:', err);
        this.cmsContent = {};
      },
    });
  }
  //#endregion
  ngAfterViewInit() {
    setTimeout(() => {
      this.enableMouseDragScrolling();
    }, 1500);
  }
  // =================== Properties ===================
  selectedPaymentMethod: string = '';

  installment: any = {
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

  enableMouseDragScrolling() {
    const containers = document.querySelectorAll('.Frame421 .deposit-items');

    containers.forEach((container) => {
      let isDown = false;
      let startX: number;
      let scrollLeft: number;
      let hasMoved = false;
      let rafId: number;

      container.addEventListener('mousedown', (e) => {
        const event = e as MouseEvent;
        isDown = true;
        hasMoved = false;
        container.classList.add('dragging');

        const rect = container.getBoundingClientRect();
        startX = event.clientX - rect.left;
        scrollLeft = container.scrollLeft;

        (container as HTMLElement).style.cursor = 'grabbing';
        event.preventDefault();
      });

      container.addEventListener('mouseleave', () => {
        if (isDown) {
          isDown = false;
          hasMoved = false;
          container.classList.remove('dragging');
          (container as HTMLElement).style.cursor = 'grab';
        }
      });

      container.addEventListener('mouseup', (e) => {
        const event = e as MouseEvent;
        if (isDown) {
          isDown = false;
          container.classList.remove('dragging');
          (container as HTMLElement).style.cursor = 'grab';

          // Handle click if no significant movement
          if (!hasMoved) {
            const clickedItem = event.target as Element;
            const depositItem = clickedItem.closest('.deposit-item');
          }

          hasMoved = false;
        }
      });

      container.addEventListener('mousemove', (e) => {
        const event = e as MouseEvent;
        if (!isDown) return;
        event.preventDefault();

        if (rafId) {
          cancelAnimationFrame(rafId);
        }

        rafId = requestAnimationFrame(() => {
          const rect = container.getBoundingClientRect();
          const x = event.clientX - rect.left;
          const walk = (x - startX) * 1.5;

          if (Math.abs(walk) > 3) {
            hasMoved = true;
          }

          container.scrollLeft = scrollLeft - walk;
        });
      });

      container.addEventListener(
        'wheel',
        (e: Event) => {
          const wheelEvent = e as WheelEvent;
          if (Math.abs(wheelEvent.deltaY) > Math.abs(wheelEvent.deltaX)) {
            wheelEvent.preventDefault();
            container.scrollLeft += wheelEvent.deltaY * 0.5;
          }
        },
        { passive: false }
      );
    });
  }
}
