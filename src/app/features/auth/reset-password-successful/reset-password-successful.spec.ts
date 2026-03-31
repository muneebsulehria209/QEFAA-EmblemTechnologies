import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResetPasswordSuccessful } from './reset-password-successful';

describe('ResetPasswordSuccessful', () => {
  let component: ResetPasswordSuccessful;
  let fixture: ComponentFixture<ResetPasswordSuccessful>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ResetPasswordSuccessful]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ResetPasswordSuccessful);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
