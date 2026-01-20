import { CommonModule, NgIf } from '@angular/common';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LoanService } from '../../../Shared/Services/LoanService/loan-service';
import { IGetCustomerTrx } from '../../../Shared/Models/iget-customer-trx';
import { CMSService } from '../../../Shared/Services/CMSService/cms.service';

@Component({
  selector: 'app-purchases',
  imports: [ReactiveFormsModule, NgIf, CommonModule],
  templateUrl: './purchases.component.html',
  styleUrl: './purchases.component.css',
})
export class PurchasesComponent implements OnInit {
  // =================== Constructor ===================
  constructor(
    private router: Router,
    private loan: LoanService,
    private cmsService: CMSService,
    private cdr: ChangeDetectorRef
  ) {}

  // =================== Properties ===================
  showFilterPopup = false;
  showStatusPopup: boolean = false;

  purchases: any[] = [];

  // =================== CMS Content Properties ===================
  cmsContent: Record<string, string> = {};
  currentLang: 'ar' | 'en' = 'ar';

  // =================== Lifecycle Hooks ===================

  ngOnChanges() {
    if (this.showFilterPopup) {
      document.body.classList.add('popup-open');
    } else {
      document.body.classList.remove('popup-open');
    }
  }

  ngOnInit() {
    // Set language to Arabic
    this.currentLang = 'ar';

    // Load CMS content for my purchases screen
    this.loadCMSContent();

    if (this.showFilterPopup) {
      document.body.style.overflow = 'hidden';
    }
    this.getTransactions();
  }

  // =================== CMS Methods ===================
  private loadCMSContent(): void {
    this.cmsService.getSectionStrings('my_purchases_screen', this.currentLang).subscribe({
      next: (strings) => {
        this.cmsContent = strings;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading My Purchases screen CMS content:', err);
        // Fallback to empty object - component will use default strings
        this.cmsContent = {};
      },
    });
  }

  ngOnDestroy() {
    document.body.style.overflow = 'auto';
  }

  // =================== Event Handlers ===================

  toggleFilterPopup() {
    this.showFilterPopup = !this.showFilterPopup;
  }
  // =================== Navigation Methods ===================

  getTransactions() {
    let transactionModel: IGetCustomerTrx = {
      dateFrom: null,
      dateTo: null,
      merchantID: 0,
      status: null,
      pageNumber: 1,
      pageSize: 20,
    };
    this.loan.getTransactions(transactionModel).subscribe({
      next: (response) => {
        console.log(response);
        this.purchases = response.data.sort((a: any, b: any) => {
          // First: compare by status (ascending)
          if (a.status !== b.status) {
            return a.status - b.status;
          }

          // Second: compare by createdDate (descending)
          const dateA = new Date(a.createdDate).getTime();
          const dateB = new Date(b.createdDate).getTime();
          return dateB - dateA;
        });
      },
    });
  }

  goToRequestDetails(item: any) {
    this.router.navigate(['/RequestDetails'], {
      queryParams: { id: item.id },
      state: { image: item.logoPath },
    });
  }

  formatDateToDMY(date: Date | string): string {
    const d = new Date(date);
    const day = d.getDate();
    const month = d.getMonth() + 1; // Months are zero-based
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  }

  goToMenu() {
    this.router.navigate(['/HomePage']);
  }

  onDownloadApp(): void {
    // Handle download app action
  }
}
