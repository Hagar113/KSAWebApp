import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TransactionResponse, SelectedChoice, Plan, Item } from '../../InstallmentModel/installment';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-installment-item-plans',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './installment-item-plans.component.html',
  styleUrls: ['./installment-item-plans.component.css']
})
export class InstallmentItemPlansComponent implements OnInit {
  constructor(private router: Router) {}

  response!: TransactionResponse;         // API response (mocked)
  currentIndex: number = 0;               // Current item index
  selectedChoices: SelectedChoice[] = []; // Selected plans across items
  validationMessage: string | null = null;

  creditLimit: number = 0;     // Credit limit
  remainingDBR: number = 0;    // Remaining DBR

  ngOnInit(): void {
    // Mock response (multiple items)
    this.response = {
      transactionId: 2,
      minDownPayment: 1500,
      limit: 25000,
      dbr: 2000,
      items: [
        {
          itemName: 'iPhone 15',
          minDownPayment: 2000,
          InstallmentAmount: 8000,
          plans: [
            { months: 3, monthlyPaid: 600, promo: true, promoMessage: 'First Installment On Us' },
            { months: 6, monthlyPaid: 300 },
            { months: 9, monthlyPaid: 200 },
            { months: 12, monthlyPaid: 100 }
          ]
        },
        {
          itemName: 'Samsung Galaxy S24',
          minDownPayment: 2000,
          InstallmentAmount: 6000,
          plans: [
            { months: 6, monthlyPaid: 500, promo: true, promoMessage: 'Pay 50% Now, 50% After 3 Months' },
            { months: 12, monthlyPaid: 300 }
          ]
        }
      ]
    };

    // set default downPayment لكل item (صفر للباقي)
    this.response.items.forEach((item, i) => {
      (item as any).downPayment = i === 0 ? this.response.minDownPayment : 0;
    });

    this.creditLimit = this.response.limit;
    this.remainingDBR = this.response.dbr;
  }

  // -------------------------------
  // Down Payment Handlers
  // -------------------------------
  onDownPaymentChange(downPayment: number) {
  if (!this.response) return; // تأكد إن response موجود

  if (downPayment < (this.response.minDownPayment ?? 0)) {
    this.validationMessage = `الحد الأدنى للدفعة المقدمة هو ${this.response.minDownPayment}`;
    return;
  }

  this.validationMessage = null;
  this.mockApiGetPlans(0, downPayment);
}

onDownPaymentChangeForItem(downPayment: number, index: number) {
  if (!this.response) return;

  const item = this.response.items[index];
  if (index === 0 && downPayment < (this.response.minDownPayment ?? 0)) {
    this.validationMessage = `الحد الأدنى للدفعة المقدمة هو ${this.response.minDownPayment}`;
    return;
  }

  this.validationMessage = null;
  this.mockApiGetPlans(index, downPayment);
}


  // -------------------------------
  // Mock API Simulation
  // -------------------------------
  mockApiGetPlans(index: number, downPayment: number) {
    const item = this.response.items[index];

    // simulate API updated plans
    const updatedPlans = item.plans.map(p => ({
      ...p,
      monthlyPaid: Math.max(p.monthlyPaid - Math.floor(downPayment / 1000), 50)
    }));

    this.response.items[index].plans = updatedPlans;

    // update InstallmentAmount
    const originalTotal = item.InstallmentAmount + (item as any).downPayment; // fake original
    this.response.items[index].InstallmentAmount = originalTotal - downPayment;

    (item as any).downPayment = downPayment; // update state
  }

  // -------------------------------
  // Plan Selection
  // -------------------------------
  isItemSelected(index: number): boolean {
    return this.selectedChoices.some(c => c.itemIndex === index);
  }

  isSelected(plan: Plan, itemIndex: number): boolean {
    return this.selectedChoices.some(
      c => c.itemIndex === itemIndex && c.plan.months === plan.months
    );
  }

  isPlanDisabled(plan: Plan): boolean {
    return plan.monthlyPaid > this.remainingDBR;
  }

  selectPlan(plan: Plan, itemIndex: number) {
    if (this.isPlanDisabled(plan)) return;

    const item = this.response.items[itemIndex];
    const choice: SelectedChoice = {
      itemIndex,
      itemName: item.itemName,
      plan,
      downPayment: (item as any).downPayment || 0
    };

    // replace choice for this item
    this.selectedChoices = this.selectedChoices.filter(c => c.itemIndex !== itemIndex);
    this.selectedChoices.push(choice);

    // update remaining DBR
    const totalMonthly = this.selectedChoices.reduce((sum, c) => sum + c.plan.monthlyPaid, 0);
    this.remainingDBR = this.response.dbr - totalMonthly;
  }

  // -------------------------------
  // Navigation
  // -------------------------------
  continue() {
    this.router.navigate(['/ConfirmTransaction']);
  }

  nextItem() {
    if (this.currentIndex < this.response.items.length - 1) {
      this.currentIndex++;
    } else {
      this.router.navigate(['/ConfirmTransaction']);
    }
  }

  onBack() {}
  onDownloadApp() {}
}
