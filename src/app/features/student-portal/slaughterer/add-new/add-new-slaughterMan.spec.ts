import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddNewSlaughterMan } from './add-new-slaughterMan';

describe('AddNewSlaughterMan', () => {
  let component: AddNewSlaughterMan;
  let fixture: ComponentFixture<AddNewSlaughterMan>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddNewSlaughterMan]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddNewSlaughterMan);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
