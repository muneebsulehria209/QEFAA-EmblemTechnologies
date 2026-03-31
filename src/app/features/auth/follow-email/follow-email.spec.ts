import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FollowEmail } from './follow-email';

describe('FollowEmail', () => {
  let component: FollowEmail;
  let fixture: ComponentFixture<FollowEmail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FollowEmail]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FollowEmail);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
