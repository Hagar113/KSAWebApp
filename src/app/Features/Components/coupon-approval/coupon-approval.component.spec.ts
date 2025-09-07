import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CouponApprovalComponent } from './coupon-approval.component';

describe('CouponApprovalComponent', () => {
  let component: CouponApprovalComponent;
  let fixture: ComponentFixture<CouponApprovalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CouponApprovalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CouponApprovalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
