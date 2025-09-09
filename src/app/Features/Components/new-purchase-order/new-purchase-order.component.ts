import { Component, EventEmitter, Output } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-new-purchase-order',
  imports: [FormsModule, ReactiveFormsModule],
  templateUrl: './new-purchase-order.component.html',
  styleUrl: './new-purchase-order.component.css'
})
export class NewPurchaseOrderComponent {
  requiredAmount: number | null = null;
  purchaseForm!: FormGroup;
  @Output() closed = new EventEmitter<void>();


  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm() {
    this.purchaseForm = new FormGroup({
      'requiredAmount': new FormControl(null, [Validators.required, Validators.min(1)]),
    })
  }
  close() {
    this.purchaseForm.reset();
    this.closed.emit();
  }
  sendPurchaseRequest() {
    throw new Error('Method not implemented.');
  }

}
