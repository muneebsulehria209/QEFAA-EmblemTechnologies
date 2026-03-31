import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddNewShift } from './add-new-shift';

describe('AddNewShift', () => {
  let component: AddNewShift;
  let fixture: ComponentFixture<AddNewShift>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddNewShift]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddNewShift);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
