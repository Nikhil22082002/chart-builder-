import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { ChartFormValue, ChartModel } from '../models/chart.model';

@Injectable({
  providedIn: 'root'
})
export class ChartStorageService {
  private readonly storageKey = 'chart-builder.charts';
  private readonly chartsSubject = new BehaviorSubject<ChartModel[]>([]);
  private readonly loadingSubject = new BehaviorSubject<boolean>(true);

  readonly charts$: Observable<ChartModel[]> = this.chartsSubject.asObservable();
  readonly loading$: Observable<boolean> = this.loadingSubject.asObservable();

  constructor() {
    this.loadFromStorage();
  }

  getSnapshot(): ChartModel[] {
    return this.chartsSubject.getValue();
  }

  getById(id: string): ChartModel | undefined {
    return this.getSnapshot().find((chart) => chart.id === id);
  }

  createChart(value: ChartFormValue): ChartModel {
    const now = new Date().toISOString();
    const chart: ChartModel = {
      id: this.createId(),
      ...value,
      createdAt: now,
      updatedAt: now
    };

    const next = [chart, ...this.getSnapshot()];
    this.chartsSubject.next(next);
    this.persist(next);

    return chart;
  }

  updateChart(id: string, value: ChartFormValue): ChartModel | undefined {
    let updatedChart: ChartModel | undefined;

    const next = this.getSnapshot().map((chart) => {
      if (chart.id !== id) {
        return chart;
      }

      updatedChart = {
        ...chart,
        ...value,
        updatedAt: new Date().toISOString()
      };

      return updatedChart;
    });

    if (!updatedChart) {
      return undefined;
    }

    this.chartsSubject.next(next);
    this.persist(next);

    return updatedChart;
  }

  deleteChart(id: string): void {
    const next = this.getSnapshot().filter((chart) => chart.id !== id);
    this.chartsSubject.next(next);
    this.persist(next);
  }

  private loadFromStorage(): void {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (!raw) {
        this.chartsSubject.next([]);
        return;
      }

      const parsed = JSON.parse(raw) as ChartModel[];
      if (!Array.isArray(parsed)) {
        this.chartsSubject.next([]);
        return;
      }

      this.chartsSubject.next(parsed);
    } catch {
      this.chartsSubject.next([]);
    } finally {
      this.loadingSubject.next(false);
    }
  }

  private persist(charts: ChartModel[]): void {
    localStorage.setItem(this.storageKey, JSON.stringify(charts));
  }

  private createId(): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }

    return `chart-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }
}
