import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GestosPage } from './gestos.page';

describe('GestosPage', () => {
  let component: GestosPage;
  let fixture: ComponentFixture<GestosPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(GestosPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
