import { NgIf } from '@angular/common';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LoanService } from '../../../Shared/Services/LoanService/loan-service';
import { UploadBankStatementComponent } from '../upload-bank-statement/upload-bank-statement.component';
import { NewPurchaseOrderComponent } from '../new-purchase-order/new-purchase-order.component';
import { AuthService } from '../../../Shared/Services/AuthService/auth-service';
import { CMSService } from '../../../Shared/Services/CMSService/cms.service';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    NgIf,
    NewPurchaseOrderComponent,
    UploadBankStatementComponent,
  ],
  templateUrl: './home-page.component.html',
  styleUrls: ['./home-page.component.css'],
})
export class HomePageComponent implements OnInit {
  /** Data from API */
  couponCode: string | null = null;
  customerStatus: number | null = null;
  customerName: string | null = null;

  userType: 'gray' | 'regular' = 'gray';
  showUploadBankStatementPopup: boolean = false;
  showNewPurchaseOrderPopup: boolean = false;

  /** UI State */
  showSuccessPopup = false;

  // =================== CMS Content Properties ===================
  cmsContent: Record<string, string> = {};
  currentLang: 'ar' | 'en' = 'ar';

  constructor(
    private router: Router,
    private cdr: ChangeDetectorRef,
    private loanService: LoanService,
    private auth: AuthService,
    private cmsService: CMSService
  ) {}

  ngOnInit(): void {
    // Set language to Arabic
    this.currentLang = 'ar';

    // Load CMS content for main menu screen
    this.loadCMSContent();

    this.getCoupon();
  }

  // =================== CMS Methods ===================
  private loadCMSContent(): void {
    this.cmsService.getSectionStrings('main_menu_screen', this.currentLang).subscribe({
      next: (strings) => {
        this.cmsContent = strings;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading Main Menu screen CMS content:', err);
        // Fallback to empty object - component will use default strings
        this.cmsContent = {};
      },
    });
  }

  /** Fetch Coupon from API */
 getCoupon(): void {
  this.loanService.getCoupon().subscribe({
    next: (res) => {
      if (res?.data) {
        this.customerStatus = res.data.customerStatus; 
        this.customerName = res.data.customerName;

        if (this.customerStatus === 1) {
          this.couponCode = res.data.couponCode;
        } else {
          this.couponCode = null;
        }
      }
      this.cdr.detectChanges();
    },
    error: (err) => {
      console.error('Error fetching coupon:', err);
      this.customerStatus = null;
      this.couponCode = null;
    },
  });
}


  /** Navigation / Actions */
  handleServiceClick(service: string) {
    if (service === 'transfer') {
      this.router.navigate(['/Purchases']);
    } else if (service === 'documents') {
      this.router.navigate(['/MyInstallment']);
    } else if (service === 'calculator') {
      this.router.navigate(['/InstallmentCalculator']);
    }
  }

  handleLogout() {
    const confirmed = confirm('هل أنت متأكد من رغبتك في تسجيل الخروج؟');
    if (confirmed) {
      localStorage.removeItem('token');
      this.router.navigate(['/login']);
    }
  }
  goToCoupon() {
    this.router.navigate(['/CouponApproval']);
  }
  // /** Clipboard */
  // copyCouponCode() {
  //   if (!this.couponCode) return;

  //   navigator.clipboard.writeText(this.couponCode).then(() => {
  //     this.showToast('تم نسخ الكوبون');
  //   });
  //   this.goToCoupon();
  // }

  /** Toast */
  private showToast(message: string) {
    const toast = document.createElement('div');
    toast.textContent = message;
    toast.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #4CAF50;
      color: white;
      padding: 12px 20px;
      border-radius: 8px;
      font-family: 'Tajawal', sans-serif;
      font-size: 14px;
      z-index: 1000;
      transform: translateX(100%);
      transition: transform 0.3s ease;
    `;
    document.body.appendChild(toast);

    setTimeout(() => (toast.style.transform = 'translateX(0)'), 100);
    setTimeout(() => {
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => document.body.removeChild(toast), 300);
    }, 2000);
  }

  /** Installment */

  createNewPurchaseOrder() {
    this.showNewPurchaseOrderPopup = true;
    this.cdr.detectChanges();
  }

  onBack(): void {
    window.history.back();
  }

  goToPage() {
    this.router.navigate(['/HowToInstallment']);
  }

  onDownloadApp(): void {}

  /** Documents Popup */
  completeDocs() {
    this.showUploadBankStatementPopup = true;
    this.cdr.detectChanges();
  }

onUploadBankStatementPopupClosed() {
  this.showUploadBankStatementPopup = false;

  this.getCoupon();

  this.cdr.detectChanges();
}

  onNewPuschaseOrderPopupClosed() {
    this.showNewPurchaseOrderPopup = false;
    // throw new Error('Method not implemented.');
  }
}
