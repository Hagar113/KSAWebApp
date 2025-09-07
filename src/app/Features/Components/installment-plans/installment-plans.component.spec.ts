import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InstallmentPlansComponent } from './installment-plans.component';

describe('InstallmentPlansComponent', () => {
  let component: InstallmentPlansComponent;
  let fixture: ComponentFixture<InstallmentPlansComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InstallmentPlansComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InstallmentPlansComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
