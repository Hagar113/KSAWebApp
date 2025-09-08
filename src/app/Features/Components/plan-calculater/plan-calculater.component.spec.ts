import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PlanCalculaterComponent } from './plan-calculater.component';

describe('PlanCalculaterComponent', () => {
  let component: PlanCalculaterComponent;
  let fixture: ComponentFixture<PlanCalculaterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlanCalculaterComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PlanCalculaterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
