import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyInstallmentsComponent } from './my-installments.component';

describe('MyInstallmentsComponent', () => {
  let component: MyInstallmentsComponent;
  let fixture: ComponentFixture<MyInstallmentsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyInstallmentsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MyInstallmentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
