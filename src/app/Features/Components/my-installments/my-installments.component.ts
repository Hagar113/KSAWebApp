import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LoanService } from '../../../Shared/Services/LoanService/loan-service';
import { IGetCustomerTrx } from '../../../Shared/Models/iget-customer-trx';
import { AuthService } from '../../../Shared/Services/AuthService/auth-service';
import { CMSService } from '../../../Shared/Services/CMSService/cms.service';

@Component({
  selector: 'app-my-installments',
  imports: [FormsModule, CommonModule],
  templateUrl: './my-installments.component.html',
  styleUrl: './my-installments.component.css',
})
export class MyInstallmentsComponent implements OnInit {
  // =================== Constructor ===================
  constructor(
    private router: Router,
    private loan: LoanService,
    private auth: AuthService,
    private cmsService: CMSService,
    private cdr: ChangeDetectorRef
  ) {}
  purchases: any[] = [];
  // =================== Properties ===================

  selectedTab: 'installments' | 'early' = 'installments';

  selectAllChecked: boolean = false;

  installments: any[] = [];

  // =================== CMS Content Properties ===================
  cmsContent: Record<string, string> = {};
  currentLang: 'ar' | 'en' = 'ar';
  // =================== Lifecycle Hooks ===================

  ngOnInit(): void {
    // Set language to Arabic
    this.currentLang = 'ar';

    // Load CMS content for my installment screen
    this.loadCMSContent();

    this.getDeposits();
    this.getTransaction();
    // this.installments = [
    //   {
    //     id: 1,
    //     productName: 'iPhone 15Pro',
    //     amount: 833.33,
    //     dueDate: '21/10/2024',
    //     daysLeft: 4,
    //     selected: false,
    //   },
    //   {
    //     id: 2,
    //     productName: 'Samsung Galaxy S24',
    //     amount: 912.0,
    //     dueDate: '15/11/2024',
    //     daysLeft: 20,
    //     selected: false,
    //   },
    //   {
    //     id: 3,
    //     productName: 'Apple Watch Ultra',
    //     amount: 390.5,
    //     dueDate: '01/08/2024',
    //     daysLeft: 7,
    //     selected: false,
    //   },
    // ];
  }

  // =================== CMS Methods ===================
  private loadCMSContent(): void {
    this.cmsService.getSectionStrings('my_installment_screen', this.currentLang).subscribe({
      next: (strings) => {
        this.cmsContent = strings;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading My Installment screen CMS content:', err);
        this.cmsContent = {};
      },
    });
  }
  //#endregion

  // =================== Event Handlers ===================

  toggleSelectAll(): void {
    this.selectAllChecked = !this.selectAllChecked;
    this.installments.forEach((i) => (i.selected = this.selectAllChecked));
  }
  // =================== Navigation Methods ===================

  goToPaymentPage(deposit: any): void {
    this.auth.saveIntoSession('PaymentType', 'earyl');
    this.auth.saveIntoSession('PaymentId', deposit.id);
    this.router.navigate(['/InstallmentPayment'], {
      state: { deposit: deposit },
    });
  }
  goToMenu(): void {
    this.router.navigate(['/HomePage']);
  }

  getDeposits() {
    this.loan.getDeposits().subscribe({
      next: (response) => {
        this.installments = response.data.map((item: any) => {
          const dueDate = new Date(item.dueDate);
          const currentDate = new Date();
          const diffInTime = dueDate.getTime() - currentDate.getTime();
          const leftDays = Math.ceil(diffInTime / (1000 * 3600 * 24));

          return {
            ...item,
            productName: item.productName ?? 'iPhone 15Pro', // fallback if product is missing
            leftDays: leftDays,
            selected: false,
          };
        });

        console.log(this.installments);
      },
    });
  }

  getTransaction() {
    let transactionModel: IGetCustomerTrx = {
      dateFrom: null,
      dateTo: null,
      merchantID: 0,
      pageNumber: 1,
      pageSize: 20,
      status: null,
    };
    this.loan.getTransactions(transactionModel).subscribe({
      next: (response) => {
        console.log(response);
        this.purchases = response.data.filter((x: any) => x.status == 4);
      },
    });
  }

  formatDateToDMY(date: Date | string): string {
    const d = new Date(date);
    const day = d.getDate();
    const month = d.getMonth() + 1; // Months are zero-based
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  }
  selectedTransaction: any;
  selectTransaction(transaction: any) {
    this.selectTransaction = transaction;
  }

  earlyPayment() {
    if (this.selectedTransaction) {
      this.auth.saveIntoSession('PaymentType', 'earyl');
      this.auth.saveIntoSession('PaymentId', this.selectedTransaction.id);
      this.router.navigate(['/InstallmentPayment'], {
        state: { transaction: this.selectedTransaction },
      });
    }
  }
}
