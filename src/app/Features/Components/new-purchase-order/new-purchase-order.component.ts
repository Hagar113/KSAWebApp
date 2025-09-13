import { Component, EventEmitter, Output } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../Shared/Services/AuthService/auth-service';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-new-purchase-order',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, CommonModule],
  templateUrl: './new-purchase-order.component.html',
  styleUrls: ['./new-purchase-order.component.css'] 
})
export class NewPurchaseOrderComponent {
  purchaseForm!: FormGroup;
  @Output() closed = new EventEmitter<void>();
@Output() success = new EventEmitter<void>();

constructor(private http: HttpClient,    private auth: AuthService
) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm() {
    this.purchaseForm = new FormGroup({
      requiredAmount: new FormControl(null, [Validators.required, Validators.min(1)]),
    });
  }

  close() {
    this.purchaseForm.reset();
    this.closed.emit();
  }

sendPurchaseRequest() {
  if (this.purchaseForm.valid) {
    const amount = this.purchaseForm.get('requiredAmount')?.value;

    this.auth.newLoanRequest(amount).subscribe({
      next: (res) => {
        this.success.emit();  
        this.close();
      },
      error: (err) => {
      }
    });
  }
}
}
