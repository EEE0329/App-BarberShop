import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NetworkBannerComponent } from './network-banner.component';

describe('NetworkBannerComponent', () => {
  let component: NetworkBannerComponent;
  let fixture: ComponentFixture<NetworkBannerComponent>;

  beforeEach(() => {
    fixture = TestBed.createComponent(NetworkBannerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
