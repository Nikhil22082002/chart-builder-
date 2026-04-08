import { TestBed } from '@angular/core/testing';
import { ChartStorageService } from './chart-storage.service';

describe('ChartStorageService', () => {
  let service: ChartStorageService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(ChartStorageService);
  });

  it('creates a chart', () => {
    service.createChart({
      title: 'Revenue',
      type: 'bar',
      labels: ['Jan'],
      datasets: [{ label: '2026', data: [10], backgroundColor: '#0088cc' }]
    });

    expect(service.getSnapshot().length).toBe(1);
  });
});
