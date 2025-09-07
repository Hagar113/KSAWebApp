import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InstallmentItemPlansComponent } from './installment-item-plans.component';

describe('InstallmentItemPlansComponent', () => {
  let component: InstallmentItemPlansComponent;
  let fixture: ComponentFixture<InstallmentItemPlansComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InstallmentItemPlansComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InstallmentItemPlansComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
