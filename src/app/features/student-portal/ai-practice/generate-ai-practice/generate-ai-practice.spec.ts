import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GenerateAIPractice } from './generate-ai-practice';

describe('GenerateAIPractice', () => {
  let component: GenerateAIPractice;
  let fixture: ComponentFixture<GenerateAIPractice>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GenerateAIPractice]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GenerateAIPractice);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
