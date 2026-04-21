import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MockExam } from './mock-exam';

describe('MockExam', () => {
  let component: MockExam;
  let fixture: ComponentFixture<MockExam>; 
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MockExam]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MockExam);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
