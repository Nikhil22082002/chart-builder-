import { ChartType } from 'chart.js';

export type SupportedChartType = Extract<ChartType, 'bar' | 'line' | 'pie' | 'doughnut' | 'radar'>;

export interface ChartDatasetModel {
  label: string;
  data: number[];
  backgroundColor: string;
}

export interface ChartModel {
  id: string;
  title: string;
  type: SupportedChartType;
  labels: string[];
  datasets: ChartDatasetModel[];
  createdAt: string;
  updatedAt: string;
}

export interface ChartFormValue {
  title: string;
  type: SupportedChartType;
  labels: string[];
  datasets: ChartDatasetModel[];
}
