import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TeacherRegisteration } from './teacher-registeration';

describe('TeacherRegisteration', () => {
  let component: TeacherRegisteration;
  let fixture: ComponentFixture<TeacherRegisteration>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TeacherRegisteration]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TeacherRegisteration);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
