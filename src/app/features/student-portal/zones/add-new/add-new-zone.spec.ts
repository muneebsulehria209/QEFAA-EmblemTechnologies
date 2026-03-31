import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddNewZone } from './add-new-zone';

describe('AddNewZone', () => {
  let component: AddNewZone;
  let fixture: ComponentFixture<AddNewZone>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddNewZone]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddNewZone);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
