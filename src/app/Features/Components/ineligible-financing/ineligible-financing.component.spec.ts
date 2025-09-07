import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IneligibleFinancingComponent } from './ineligible-financing.component';

describe('IneligibleFinancingComponent', () => {
  let component: IneligibleFinancingComponent;
  let fixture: ComponentFixture<IneligibleFinancingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IneligibleFinancingComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IneligibleFinancingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
