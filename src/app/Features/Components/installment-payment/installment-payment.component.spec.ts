import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InstallmentPaymentComponent } from './installment-payment.component';

describe('InstallmentPaymentComponent', () => {
  let component: InstallmentPaymentComponent;
  let fixture: ComponentFixture<InstallmentPaymentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InstallmentPaymentComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InstallmentPaymentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
