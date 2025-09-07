import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JarirRedirectComponent } from './jarir-redirect.component';

describe('JarirRedirectComponent', () => {
  let component: JarirRedirectComponent;
  let fixture: ComponentFixture<JarirRedirectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [JarirRedirectComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JarirRedirectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
