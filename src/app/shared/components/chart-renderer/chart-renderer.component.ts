import { ChangeDetectionStrategy, Component, Input, ViewChild } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartOptions } from 'chart.js';
import { ChartModel } from '../../../core/models/chart.model';
import { generateColorPalette, toRgba } from '../../utils/color-palette';

@Component({
  selector: 'app-chart-renderer',
  standalone: true,
  imports: [BaseChartDirective],
  templateUrl: './chart-renderer.component.html',
  styleUrl: './chart-renderer.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ChartRendererComponent {
  @Input({ required: true }) chart!: ChartModel;
  @Input() compact = false;

  @ViewChild(BaseChartDirective) private readonly baseChart?: BaseChartDirective;

  readonly options: ChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 280,
      easing: 'easeOutQuart'
    },
    plugins: {
      legend: {
        display: true,
        position: 'bottom'
      }
    }
  };

  get type(): ChartConfiguration['type'] {
    return this.chart.type;
  }

  get data(): ChartData {
    return {
      labels: this.chart.labels,
      datasets: this.chart.datasets.map((dataset) => {
        const palette = generateColorPalette(this.chart.labels.length || dataset.data.length || 1);

        if (this.chart.type === 'pie' || this.chart.type === 'doughnut') {
          return {
            label: dataset.label,
            data: dataset.data,
            backgroundColor: palette.map((color) => toRgba(color, 0.78)),
            borderColor: palette.map((color) => toRgba(color, 1)),
            borderWidth: 1
          };
        }

        return {
          label: dataset.label,
          data: dataset.data,
          backgroundColor: toRgba(dataset.backgroundColor, 0.55),
          borderColor: toRgba(dataset.backgroundColor, 1),
          pointBackgroundColor: toRgba(dataset.backgroundColor, 1),
          fill: this.chart.type === 'line' ? false : true,
          tension: this.chart.type === 'line' ? 0.3 : 0,
          borderWidth: 2
        };
      })
    };
  }

  exportAsPng(filename: string): void {
    const chart = this.baseChart?.chart;
    if (!chart) {
      return;
    }

    const link = document.createElement('a');
    link.href = chart.toBase64Image();
    link.download = filename;
    link.click();
  }
}
