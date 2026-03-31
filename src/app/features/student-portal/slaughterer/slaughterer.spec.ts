import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Slaughterer } from './slaughterer';

describe('Slaughterer', () => {
  let component: Slaughterer;
  let fixture: ComponentFixture<Slaughterer>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Slaughterer]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Slaughterer);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
