import { CommonModule, NgClass, NgFor, NgIf } from '@angular/common';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { LoanService } from '../../../Shared/Services/LoanService/loan-service';
import { AuthService } from '../../../Shared/Services/AuthService/auth-service';
import { CMSService } from '../../../Shared/Services/CMSService/cms.service';

@Component({
  selector: 'app-request-details',
  imports: [NgFor, NgIf, NgClass, CommonModule],
  templateUrl: './request-details.component.html',
  styleUrl: './request-details.component.css',
})
export class RequestDetailsComponent implements OnInit {
  // =================== Properties ===================
  remainingAmount: number = 4000;
  totalAmount: number = 5000;
  transactionId: number = 0;
  readonly radius = 45;
  productImage = '';
  product: any = {
    name: 'Airpods Pro',
    purchaseDate: '2024-04-21',
    interestRate: '5%',
    totalAmount: '5000 SAR',
    referenceNumber: 'BN231EB23234',
    status: 'انتهى',
    serialNumber: 'SN-123456789',
    warrantyPeriod: '12 شهر',
    price: 999,
    currency: 'SAR',
    imageUrl: 'https://example.com/images/airpods.jpg',
  };
  installments: any[] = [];

  showAll: boolean = false;
  maxVisible = 2;

  // =================== CMS Content Properties ===================
  cmsContent: Record<string, string> = {};
  currentLang: 'ar' | 'en' = 'ar';

  // =================== Constructor ===================
  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private loan: LoanService,
    private auth: AuthService,
    private cmsService: CMSService,
    private cdr: ChangeDetectorRef
  ) {
    this.route.queryParams.subscribe((params) => {
      console.log(params['id']);
      this.transactionId = params['id'];
    });

    const navigation = this.router.getCurrentNavigation();
    const image = navigation?.extras?.state?.['image'];
    this.productImage = image;
  }
  ngOnInit(): void {
    // Set language to Arabic
    this.currentLang = 'ar';

    // Load CMS content for request details screen
    this.loadCMSContent();

    this.getRequestDetails();
  }

  // =================== CMS Methods ===================
  private loadCMSContent(): void {
    this.cmsService.getSectionStrings('request_details_screen', this.currentLang).subscribe({
      next: (strings) => {
        this.cmsContent = strings;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading Request Details screen CMS content:', err);
        this.cmsContent = {};
      },
    });
  }
  //#endregion

  // =================== Getters ===================

  get progressPercentage(): number {
    if (!this.totalAmount || this.totalAmount === 0) return 0;
    const paid = this.totalAmount - this.remainingAmount;
    return Math.round((paid / this.totalAmount) * 100);
  }

  get circumference(): number {
    return 2 * Math.PI * this.radius;
  }

  // =================== Helper Methods ===================

  calcStrokeOffset(): number {
    return this.circumference * (1 - this.progressPercentage / 100);
  }

  get visibleInstallments() {
    return this.showAll
      ? this.installments
      : this.installments.slice(0, this.maxVisible);
  }
  // =================== Navigation Methods ===================
  canPay: boolean = true; 

  getRequestDetails() {
    this.loan.getTransactionDetails(this.transactionId).subscribe({
      next: (response) => {
        console.log(response);
        this.totalAmount = response.data.totalAmount;
        this.remainingAmount =
          response.data.totalAmount - response.data.restAmount;
        this.installments = response.data.depositsResponses;
        this.product = response.data;
        this.canPay = response.data.canPay;

      },
    });
  }
  goBackToPurchases() {
    this.router.navigate(['/Purchases']);
  }

  formatDateToDMY(date: Date | string): string {
    const d = new Date(date);
    const day = d.getDate();
    const month = d.getMonth() + 1; // Months are zero-based
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  }

  goToPaymentPage(deposit: any): void {
    if (deposit.status == 1) {
      this.router.navigate(['/InstallmentPayment'], {
        state: {
          deposit: deposit,
          source: '2',
          transactionId: this.transactionId,
        },
      });
    }
    console.log(deposit);
  }

  earlyPayment() {
    if (this.transactionId) {
      this.auth.saveIntoSession('PaymentType', 'earyl');
      this.auth.saveIntoSession('PaymentId', this.transactionId.toString());
      this.router.navigate(['/InstallmentPayment'], {
        state: { transaction: { id: this.transactionId } },
      });
    }
  }
}
