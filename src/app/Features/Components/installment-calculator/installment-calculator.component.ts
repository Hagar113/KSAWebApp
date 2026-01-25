import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LoanService } from '../../../Shared/Services/LoanService/loan-service';
import { InstallmentPlans } from '../../../Shared/Models/installment-plan';
import { ApiResponse } from '../../../Shared/Models/api-response';
import { CMSService } from '../../../Shared/Services/CMSService/cms.service';

@Component({
  selector: 'app-installment-calculator',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './installment-calculator.component.html',
  styleUrls: ['./installment-calculator.component.css']
})
export class InstallmentCalculatorComponent implements OnInit {
  productPrice: number | null = null;
  loading = false;

  // =================== CMS Content Properties ===================
  cmsContent: Record<string, string> = {};
  currentLang: 'ar' | 'en' = 'ar';

  constructor(
    private loanService: LoanService,
    private router: Router,
    private cmsService: CMSService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Set language to Arabic
    this.currentLang = 'ar';

    // Load CMS content for calculate installment screen
    this.loadCMSContent();
  }

  // =================== CMS Methods ===================
  private loadCMSContent(): void {
    this.cmsService.getSectionStrings('calculate_installment_screen', this.currentLang).subscribe({
      next: (strings) => {
        this.cmsContent = strings;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading Calculate Installment screen CMS content:', err);
        this.cmsContent = {};
      },
    });
  }
  //#endregion

  onBack(): void {
    this.router.navigate(['/HomePage']);
  }

  onDownloadApp(): void {
  }

  calculateInstallments(): void {
    if (!this.productPrice || this.productPrice <= 0) {
      alert('يرجى إدخال سعر صحيح للمنتج');
      return;
    }

    this.loading = true;

    this.loanService.getPlans(1, this.productPrice).subscribe({
      next: (res: ApiResponse<InstallmentPlans>) => {
        this.loading = false;

        if (res && res.data) {
          this.router.navigate(['/PlanCalculater'], {
            state: { plans: res.data, price: this.productPrice }
          });
        }
      },
      error: (err) => {
        this.loading = false;
        console.error(err);
        alert('حصل خطأ أثناء جلب الخطط');
      }
    });
  }
}
