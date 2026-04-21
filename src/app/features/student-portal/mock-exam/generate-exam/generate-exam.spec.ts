import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GenerateExam } from './generate-exam';

describe('GenerateExam', () => {
  let component: GenerateExam;
  let fixture: ComponentFixture<GenerateExam>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GenerateExam]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GenerateExam);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
