import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AIprocessing } from './ai-processing';

describe('AIprocessing', () => {
  let component: AIprocessing;
  let fixture: ComponentFixture<AIprocessing>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AIprocessing]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AIprocessing);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
