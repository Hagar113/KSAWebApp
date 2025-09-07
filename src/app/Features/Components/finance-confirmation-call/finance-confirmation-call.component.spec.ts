import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FinanceConfirmationCallComponent } from './finance-confirmation-call.component';

describe('FinanceConfirmationCallComponent', () => {
  let component: FinanceConfirmationCallComponent;
  let fixture: ComponentFixture<FinanceConfirmationCallComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FinanceConfirmationCallComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FinanceConfirmationCallComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
