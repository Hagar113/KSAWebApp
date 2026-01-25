import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { LoanService } from '../../../Shared/Services/LoanService/loan-service';
import { QRCodeComponent } from 'angularx-qrcode';
import { CommonModule } from '@angular/common';
import { CMSService } from '../../../Shared/Services/CMSService/cms.service';

@Component({
  selector: 'app-purchase-and-pickup-success',
  imports: [QRCodeComponent, CommonModule],
  templateUrl: './purchase-and-pickup-success.component.html',
  styleUrl: './purchase-and-pickup-success.component.css',
})
export class PurchaseAndPickupSuccessComponent implements OnInit {
  deliveryCode: string = '1235';
  codeBase: string = '';
  showPopup = false;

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
    const deliveryCodeResp = navigation?.extras?.state?.['data'];
    this.deliveryCode = deliveryCodeResp?.deliveryCode ?? this.deliveryCode;
  }

  ngOnInit(): void {
    // Set language to Arabic
    this.currentLang = 'ar';

    // Load CMS content for delivery code screen
    this.loadCMSContent();
  }

  // =================== CMS Methods ===================
  private loadCMSContent(): void {
    // Load main screen content
    this.cmsService.getSectionStrings('delivery_code_screen', this.currentLang).subscribe({
      next: (strings) => {
        this.cmsContent = strings;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading Delivery Code screen CMS content:', err);
        this.cmsContent = {};
      },
    });

    // Load popup content
    this.cmsService.getSectionStrings('delivery_code_qr_screen', this.currentLang).subscribe({
      next: (strings) => {
        this.cmsContent = { ...this.cmsContent, ...strings };
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading Delivery Code QR screen CMS content:', err);
      },
    });
  }

  finishProcess() {
    this.router.navigate(['/HomePage']);
  }
}
