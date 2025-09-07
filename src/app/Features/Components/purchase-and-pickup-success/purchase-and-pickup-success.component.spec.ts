import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PurchaseAndPickupSuccessComponent } from './purchase-and-pickup-success.component';

describe('PurchaseAndPickupSuccessComponent', () => {
  let component: PurchaseAndPickupSuccessComponent;
  let fixture: ComponentFixture<PurchaseAndPickupSuccessComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PurchaseAndPickupSuccessComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PurchaseAndPickupSuccessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
