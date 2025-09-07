import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HowToInstallmentComponent } from './how-to-installment.component';

describe('HowToInstallmentComponent', () => {
  let component: HowToInstallmentComponent;
  let fixture: ComponentFixture<HowToInstallmentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HowToInstallmentComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HowToInstallmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
