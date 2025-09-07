import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IdentityUploadComponent } from './identity-upload.component';

describe('IdentityUploadComponent', () => {
  let component: IdentityUploadComponent;
  let fixture: ComponentFixture<IdentityUploadComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IdentityUploadComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IdentityUploadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
