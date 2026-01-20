import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { LoanService } from '../../../Shared/Services/LoanService/loan-service';
import { CommonModule } from '@angular/common';
import { WebSocketService } from '../../../Shared/Services/WebSocketService/web-socket-service';
import { AuthService } from '../../../Shared/Services/AuthService/auth-service';
import { QRCodeComponent } from 'angularx-qrcode';
import { CMSService } from '../../../Shared/Services/CMSService/cms.service';

@Component({
  selector: 'app-coupon-approval',
  imports: [CommonModule, QRCodeComponent],
  templateUrl: './coupon-approval.component.html',
  styleUrl: './coupon-approval.component.css',
})
export class CouponApprovalComponent implements OnInit {
  @Output() next = new EventEmitter<void>();
  @Output() getcoupon = new EventEmitter<string>();
  @Output() getcouponAmount = new EventEmitter<number>();
  @Input() source!: number;
  @Input() merchantId!: number;
  @Input() amount!: number;

  // =================== Properties ===================
  totalAmount: number = 0;
  couponId: string = '';
  disabled = true;
  installmentPlans: any[] = [];
  transactionId!: number;
  transactionAmount: number = 0;
  qrCodeData: string = '';
  showPopup: boolean = false;
  transactionStatus: number = 0;
  showErrorPopup: boolean = false;
  errorMessage: string = '';

  // =================== CMS Content Properties ===================
  cmsContent: Record<string, string> = {};
  currentLang: 'ar' | 'en' = 'ar';

  // =================== Constructor ===================
  constructor(
    private router: Router,
    private loan: LoanService,
    private webSocket: WebSocketService,
    private auth: AuthService,
    private cmsService: CMSService
  ) {}

  // =================== Lifecycle Hooks ===================
  ngOnInit(): void {
    // Set language to Arabic
    this.currentLang = 'ar';

    // Load CMS content for coupon approval screen
    this.loadCMSContent();
    
    this.getCouponData();
    if (this.auth.getFromSession('trxId')) {
      this.getNotifications();
    }
    if (this.source) {
      this.disabled = false;
    } else {
      this.WebSocketConnection();
    }
  }

  // =================== CMS Methods ===================
  private loadCMSContent(): void {
    // Load main coupon screen content
    this.cmsService.getSectionStrings('coupon_screen', this.currentLang).subscribe({
      next: (strings) => {
        this.cmsContent = { ...this.cmsContent, ...strings };
      },
      error: (err) => {
        console.error('Error loading coupon_screen CMS content:', err);
      },
    });

    // Load QR popup screen content
    this.cmsService.getSectionStrings('coupon_qr_screen', this.currentLang).subscribe({
      next: (strings) => {
        this.cmsContent = { ...this.cmsContent, ...strings };
      },
      error: (err) => {
        console.error('Error loading coupon_qr_screen CMS content:', err);
      },
    });

    // Load error popup content
    this.cmsService.getSectionStrings('coupon_fail_popup', this.currentLang).subscribe({
      next: (strings) => {
        this.cmsContent = { ...this.cmsContent, ...strings };
      },
      error: (err) => {
        console.error('Error loading coupon_fail_popup CMS content:', err);
      },
    });
  }

  // =================== Navigation Methods ===================

  getCouponData() {
    this.loan.getCoupon().subscribe({
      next: (res) => {
        if (res.data.customerStatus == 1) {
          console.log(res);
          this.totalAmount = res.data.amount;
          this.couponId = res.data.couponCode;
          if (this.source) {
            this.getcouponAmount.emit(this.totalAmount);
            this.getcoupon.emit(this.couponId);
          }
        } else {
          this.router.navigate(['/HomePage']);
        }
      },
      error: (err) => {},
    });
  }

  private handleCouponResponse(res: any) {
    this.totalAmount = res.data.amount;
    this.couponId = res.data.couponCode;
    this.getcouponAmount.emit(this.totalAmount);
    this.getcoupon.emit(this.couponId);
  }

  private showError(message: string) {
    this.showErrorPopup = true;
    this.getNotifications();
    this.errorMessage = message;
  }

  WebSocketConnection() {
    let userId = this.auth.getuserId();
    this.webSocket.Connect(userId).subscribe({
      next: (res) => {
        let result = JSON.parse(res);
        try {
          let event = JSON.parse(result.Data);
          if (event.Event && event.Event == 2) {
            console.log(event);
            // this.showFirstPopup = false;
          } else {
            this.transactionId = event.TransacionId;
            // this.acceptTransaction(event.TransacionId);
            this.transactionAmount = event.TransactionAmount;
            this.disabled = false;
            // this.showFirstPopup = true;
          }
        } catch {}
      },
    });
  }

  acceptTransaction(transactionId: number) {
    this.auth.saveIntoSession('trxId', transactionId.toString());
    if (this.transactionStatus && this.transactionStatus == 3) {
      this.router.navigate(['/FinanceConfirmationCall'], {
        state: { transactionId: transactionId },
      });
    } else if (this.transactionStatus && this.transactionStatus == 8) {
      this.router.navigate(['/ContractSignature'], {
        state: {
          transactionId: transactionId,
          transactionStatus: this.transactionStatus,
        },
      });
    } else {
      this.loan.ConfirmTransaction(transactionId, true).subscribe({
        next: (resp) => {
          console.log(resp);
          this.installmentPlans = resp.data;
          // this.next.emit();
          this.router.navigate(['/InstallmentItemPlans'], {
            state: {
              plans: this.installmentPlans,
              amount: this.transactionAmount,
              transactionId: this.transactionId,
            },
          });
        },
      });
    }
  }

  getNotifications() {
    this.loan.getNotifications().subscribe({
      next: (response) => {
        console.log(response);
        let firstclickableNotifications = response.data.find(
          (x: any) => x.clickable
        );
        console.log(firstclickableNotifications);
        if (firstclickableNotifications) {
          this.disabled = false;
          this.transactionId = firstclickableNotifications.transactionId;
          // this.totalAmount = firstclickableNotifications.transactionAmount;
          this.transactionAmount =
            firstclickableNotifications.transactionAmount;
          this.transactionStatus = firstclickableNotifications.status;
          if (this.transactionStatus == 3) {
            this.errorMessage =
              'لديك معامله متوقفه علي امضاء سند الأمر من فضلك اضعط استمرار لإمضاء سند الأمر';
          }
        }
      },
    });
  }
  goToInstallmentPlans(): void {
    if (!this.disabled) {
      if (!this.source) {
        this.acceptTransaction(this.transactionId);
      } else {
        this.next.emit();
      }
    }
  }

  erroContinue() {
    if (this.transactionStatus && this.transactionStatus == 3) {
      this.auth.saveIntoSession('trxId', this.transactionId.toString());
      this.router.navigate(['/SuccessRequest'], {
        state: { transactionId: this.transactionId },
      });
    } else {
      this.router.navigate(['/HomePage']);
    }
  }
}
