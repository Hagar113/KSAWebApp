import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UploadBankStatementComponent } from './upload-bank-statement.component';

describe('UploadBankStatementComponent', () => {
  let component: UploadBankStatementComponent;
  let fixture: ComponentFixture<UploadBankStatementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UploadBankStatementComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UploadBankStatementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
