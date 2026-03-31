import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StudentRegisteration } from './student-registeration';

describe('StudentRegisteration', () => {
  let component: StudentRegisteration;
  let fixture: ComponentFixture<StudentRegisteration>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StudentRegisteration]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StudentRegisteration);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
