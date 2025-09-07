import { NgIf } from '@angular/common';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';

type UserType = 'white' | 'gray';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [ReactiveFormsModule, NgIf],
  templateUrl: './home-page.component.html',
  styleUrls: ['./home-page.component.css']
})
export class HomePageComponent implements OnInit {
  
  /** Mock Data */
  userType: UserType = 'white'; 
  hasPurchaseNumber = false;
  purchaseNumber: string | null = '24A23daf3567';

  /** UI State */
  showSuccessPopup = false;

  constructor(
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {}

  /** Navigation / Actions */
   handleServiceClick(service: string) {
    if (service === 'transfer') {
      this.router.navigate(['/Purchases']);
    } else if (service === 'documents') {
      this.router.navigate(['/InstallmentPlans']);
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

  /** Clipboard */
  copyPurchaseNumber() {
    if (!this.purchaseNumber) return;

    navigator.clipboard.writeText(this.purchaseNumber).then(() => {
      this.showToast('تم نسخ رقم الشراء');
    });
  }

  /** Toast (Temporary inline implementation) */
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

    setTimeout(() => toast.style.transform = 'translateX(0)', 100);
    setTimeout(() => {
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => document.body.removeChild(toast), 300);
    }, 2000);
  }

  /** Installment */
  sendInstallmentRequest() {
    alert('سيتم إرسال طلب التقسيط');
    // TODO: Replace with backend API call
  }
  onBack(): void {
    window.history.back();
  }

goToPage() {
  this.router.navigate(['/HowToInstallment']);
}

  onDownloadApp(): void {
    const userAgent = navigator.userAgent || navigator.vendor;

    if (/android/i.test(userAgent))
      window.open('https://play.google.com/store/apps/details?id=APP_ID', '_blank');
    else if (/iPad|iPhone|iPod/.test(userAgent))
      window.open('https://apps.apple.com/app/idAPP_ID', '_blank');
    else alert('الرابط متاح فقط على الهواتف المحمولة');
  }
  /** Documents Popup */
  completeDocs() {
    this.showSuccessPopup = true;
    this.cdr.detectChanges(); // ensure UI update
  }

  closePopup() {
    this.showSuccessPopup = false;
    this.cdr.detectChanges();
  }
}
