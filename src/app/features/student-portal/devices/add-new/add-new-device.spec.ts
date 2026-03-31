import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddNewDevice } from './add-new-device';

describe('AddNewDevice', () => {
  let component: AddNewDevice;
  let fixture: ComponentFixture<AddNewDevice>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddNewDevice]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddNewDevice);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
