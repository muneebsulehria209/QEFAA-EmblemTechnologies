import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AIPractice } from './ai-practice';

describe('AIPractice', () => {
  let component: AIPractice;
  let fixture: ComponentFixture<AIPractice>; 
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AIPractice]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AIPractice);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
