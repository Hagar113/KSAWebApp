import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { LoanService } from '../../../Shared/Services/LoanService/loan-service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-purchase-confirmation',
  imports: [CommonModule],
  templateUrl: './purchase-confirmation.component.html',
  styleUrl: './purchase-confirmation.component.css',
})
export class PurchaseConfirmationComponent implements OnInit {
  @Input() transactionId!: number;
  @Output() next = new EventEmitter<void>();
  showPopup: boolean = false;
  constructor(private loan: LoanService) {}
  ngOnInit(): void {
    console.log(this.transactionId);
  }

  submit() {
    this.loan.activateTransactionWeb(this.transactionId).subscribe({
      next: (Response) => {
        console.log(Response);
        this.showPopup = true;
        setTimeout(() => {
          this.next.emit();
        }, 2000);
      },
    });
  }
}
