import { TestBed } from '@angular/core/testing';
import { OfflineSyncc } from './offline-sync.service';

describe('OfflineSyncc', () => {
  let service: OfflineSyncc;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(OfflineSyncc);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
