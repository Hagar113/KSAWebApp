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

  response!: TransactionResponse;         
  currentIndex: number = 0;               
  selectedChoices: SelectedChoice[] = []; 
  validationMessage: string | null = null;

  creditLimit: number = 0;     
  remainingDBR: number = 0;    // Remaining DBR

  ngOnInit(): void {
    // Mock response (multiple items)
    this.response = {
      transactionId: 2,
      minDownPayment: 2000,
      limit: 10000,
      dbr: 600,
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
          minDownPayment: 0,
          InstallmentAmount: 6000,
          plans: [
            { months: 6, monthlyPaid: 500, promo: true, promoMessage: 'Pay 50% Now, 50% After 3 Months' },
            { months: 12, monthlyPaid: 300 }
          ]
        }
      ]
    };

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
  if (!this.response) return; 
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

  const mockResponse = {
    installmentAmount: item.InstallmentAmount - downPayment, 
    plans: [
      { months: 3, monthlyPaid: 700, promo: true, promoMessage: 'عرض 3 شهور' },
      { months: 6, monthlyPaid: 400 },
      { months: 9, monthlyPaid: 300 },
      { months: 12, monthlyPaid: 250 }
    ]
      };

      this.response.items[index].plans = mockResponse.plans;
      this.response.items[index].InstallmentAmount = mockResponse.installmentAmount;
      (item as any).downPayment = downPayment; 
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

isPlanDisabled(plan: Plan, itemIndex: number): boolean {
  const otherSelected = this.selectedChoices
    .filter(c => c.itemIndex !== itemIndex)
    .reduce((sum, c) => sum + c.plan.monthlyPaid, 0);

  return (otherSelected + plan.monthlyPaid) > this.response.dbr;
}


selectPlan(plan: Plan, itemIndex: number) {
  if (this.isPlanDisabled(plan, itemIndex)) return;

  const item = this.response.items[itemIndex];
  const choice: SelectedChoice = {
    itemIndex,
    itemName: item.itemName,
    plan,
    downPayment: (item as any).downPayment || 0
  };

  this.selectedChoices = this.selectedChoices.filter(c => c.itemIndex !== itemIndex);
  this.selectedChoices.push(choice);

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

onBack() {
  if (this.currentIndex > 0) {
    this.currentIndex--;   
  } else {
    this.router.navigate(['/HomePage']); 
  }
}
  onDownloadApp() {}
}
