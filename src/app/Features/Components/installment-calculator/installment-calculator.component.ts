import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LoanService } from '../../../Shared/Services/LoanService/loan-service';
import { InstallmentPlans } from '../../../Shared/Models/installment-plan';
import { ApiResponse } from '../../../Shared/Models/api-response';

@Component({
  selector: 'app-installment-calculator',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './installment-calculator.component.html',
  styleUrls: ['./installment-calculator.component.css']
})
export class InstallmentCalculatorComponent {
  productPrice: number | null = null;
  loading = false;

  constructor(
    private loanService: LoanService,
    private router: Router
  ) {}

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
