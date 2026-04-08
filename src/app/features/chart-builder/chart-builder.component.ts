import { ChangeDetectionStrategy, Component, OnInit, ViewChild, computed, inject, signal } from '@angular/core';
import { AbstractControl, FormArray, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { AsyncPipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { toSignal } from '@angular/core/rxjs-interop';
import { map, startWith } from 'rxjs';
import { ChartFormValue, ChartModel, SupportedChartType } from '../../core/models/chart.model';
import { ChartStorageService } from '../../core/services/chart-storage.service';
import { ChartRendererComponent } from '../../shared/components/chart-renderer/chart-renderer.component';
import { generateColorPalette } from '../../shared/utils/color-palette';

interface DatasetFormGroup {
  label: FormControl<string>;
  backgroundColor: FormControl<string>;
  data: FormArray<FormControl<number>>;
}

const labelDataLengthValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const group = control as FormGroup;
  const labels = group.get('labels') as FormArray<FormControl<string>> | null;
  const datasets = group.get('datasets') as FormArray<FormGroup<DatasetFormGroup>> | null;

  if (!labels || !datasets) {
    return null;
  }

  const labelCount = labels.length;
  const hasMismatch = datasets.controls.some((datasetGroup) => {
    const data = datasetGroup.controls.data;
    return data.length !== labelCount;
  });

  return hasMismatch ? { lengthMismatch: true } : null;
};

@Component({
  selector: 'app-chart-builder',
  standalone: true,
  imports: [
    AsyncPipe,
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatDividerModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressBarModule,
    MatSelectModule,
    MatTooltipModule,
    ChartRendererComponent
  ],
  templateUrl: './chart-builder.component.html',
  styleUrl: './chart-builder.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ChartBuilderComponent implements OnInit {
  private readonly storage = inject(ChartStorageService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  @ViewChild(ChartRendererComponent) private readonly previewChart?: ChartRendererComponent;

  readonly supportedTypes: SupportedChartType[] = ['bar', 'line', 'pie', 'doughnut', 'radar'];
  readonly colorChoices: string[] = [
    '#2563eb',
    '#0ea5e9',
    '#06b6d4',
    '#14b8a6',
    '#22c55e',
    '#84cc16',
    '#eab308',
    '#f97316',
    '#ef4444',
    '#ec4899',
    '#8b5cf6',
    '#64748b'
  ];
  readonly loading$ = this.storage.loading$;

  readonly mode = signal<'create' | 'edit'>('create');
  readonly editingId = signal<string | null>(null);

  readonly form = new FormGroup({
    title: new FormControl<string>('Untitled chart', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100)]
    }),
    type: new FormControl<SupportedChartType>('bar', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    labels: new FormArray<FormControl<string>>([
      new FormControl<string>('Jan', { nonNullable: true, validators: [Validators.required] }),
      new FormControl<string>('Feb', { nonNullable: true, validators: [Validators.required] }),
      new FormControl<string>('Mar', { nonNullable: true, validators: [Validators.required] })
    ]),
    datasets: new FormArray<FormGroup<DatasetFormGroup>>([])
  }, { validators: [labelDataLengthValidator] });

  readonly previewSignal = toSignal(
    this.form.valueChanges.pipe(
      startWith(this.form.getRawValue()),
      map(() => this.buildPreviewChart())
    ),
    { initialValue: this.buildPreviewChart() }
  );

  readonly canExport = computed(() => this.form.valid && !!this.previewSignal());

  constructor() {
    this.addDataset();
  }

  ngOnInit(): void {
    this.route.paramMap.pipe(
      map((paramMap) => paramMap.get('id'))
    ).subscribe((id) => {
      if (!id) {
        this.mode.set('create');
        this.editingId.set(null);
        return;
      }

      const chart = this.storage.getById(id);
      if (!chart) {
        this.router.navigate(['/']);
        return;
      }

      this.mode.set('edit');
      this.editingId.set(id);
      this.patchForm(chart);
    });
  }

  get labels(): FormArray<FormControl<string>> {
    return this.form.controls.labels;
  }

  get datasets(): FormArray<FormGroup<DatasetFormGroup>> {
    return this.form.controls.datasets;
  }

  addLabel(): void {
    this.labels.push(new FormControl<string>(`Label ${this.labels.length + 1}`, {
      nonNullable: true,
      validators: [Validators.required]
    }));
    this.syncDatasetDataLengths();
  }

  removeLabel(index: number): void {
    if (this.labels.length <= 1) {
      return;
    }

    this.labels.removeAt(index);
    this.syncDatasetDataLengths();
  }

  addDataset(): void {
    const datasetIndex = this.datasets.length;
    const palette = generateColorPalette(datasetIndex + 1);
    const defaultColor = palette[datasetIndex];

    const dataControls = this.labels.controls.map(() => new FormControl<number>(0, {
      nonNullable: true,
      validators: [Validators.required]
    }));

    this.datasets.push(new FormGroup<DatasetFormGroup>({
      label: new FormControl<string>(`Dataset ${datasetIndex + 1}`, {
        nonNullable: true,
        validators: [Validators.required]
      }),
      backgroundColor: new FormControl<string>(defaultColor, {
        nonNullable: true,
        validators: [Validators.required]
      }),
      data: new FormArray<FormControl<number>>(dataControls)
    }));

    this.form.updateValueAndValidity();
  }

  removeDataset(index: number): void {
    if (this.datasets.length <= 1) {
      return;
    }

    this.datasets.removeAt(index);
    this.form.updateValueAndValidity();
  }

  applyAutoPalette(): void {
    const colors = generateColorPalette(this.datasets.length);
    this.datasets.controls.forEach((dataset, index) => {
      dataset.controls.backgroundColor.setValue(colors[index]);
    });
  }

  save(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return;
    }

    const value = this.toFormValue();
    const id = this.editingId();

    if (this.mode() === 'edit' && id) {
      this.storage.updateChart(id, value);
    } else {
      this.storage.createChart(value);
    }

    this.router.navigate(['/']);
  }

  exportJson(): void {
    if (this.form.invalid) {
      return;
    }

    const blob = new Blob([JSON.stringify(this.toFormValue(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${this.slugify(this.form.controls.title.value)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  exportPng(): void {
    if (this.form.invalid) {
      return;
    }

    this.previewChart?.exportAsPng(`${this.slugify(this.form.controls.title.value)}.png`);
  }

  trackByIndex(index: number): number {
    return index;
  }

  setDatasetColor(datasetIndex: number, colorCode: string): void {
    const group = this.datasets.at(datasetIndex);
    group.controls.backgroundColor.setValue(colorCode);
  }

  private syncDatasetDataLengths(): void {
    const targetLength = this.labels.length;
    this.datasets.controls.forEach((dataset) => {
      const dataArray = dataset.controls.data;

      while (dataArray.length < targetLength) {
        dataArray.push(new FormControl<number>(0, {
          nonNullable: true,
          validators: [Validators.required]
        }));
      }

      while (dataArray.length > targetLength) {
        dataArray.removeAt(dataArray.length - 1);
      }
    });

    this.form.updateValueAndValidity();
  }

  private patchForm(chart: ChartModel): void {
    this.form.controls.title.setValue(chart.title);
    this.form.controls.type.setValue(chart.type);

    this.labels.clear();
    chart.labels.forEach((label) => {
      this.labels.push(new FormControl<string>(label, {
        nonNullable: true,
        validators: [Validators.required]
      }));
    });

    this.datasets.clear();
    chart.datasets.forEach((dataset) => {
      const dataControls = dataset.data.map((value) => new FormControl<number>(value, {
        nonNullable: true,
        validators: [Validators.required]
      }));

      this.datasets.push(new FormGroup<DatasetFormGroup>({
        label: new FormControl<string>(dataset.label, {
          nonNullable: true,
          validators: [Validators.required]
        }),
        backgroundColor: new FormControl<string>(dataset.backgroundColor, {
          nonNullable: true,
          validators: [Validators.required]
        }),
        data: new FormArray<FormControl<number>>(dataControls)
      }));
    });

    if (this.datasets.length === 0) {
      this.addDataset();
    }

    this.syncDatasetDataLengths();
  }

  private buildPreviewChart(): ChartModel {
    const value = this.toFormValue();
    const now = new Date().toISOString();

    return {
      id: 'preview',
      ...value,
      createdAt: now,
      updatedAt: now
    };
  }

  private toFormValue(): ChartFormValue {
    return {
      title: this.form.controls.title.value.trim(),
      type: this.form.controls.type.value,
      labels: this.labels.controls.map((control) => control.value.trim()),
      datasets: this.datasets.controls.map((dataset) => ({
        label: dataset.controls.label.value.trim(),
        backgroundColor: dataset.controls.backgroundColor.value,
        data: dataset.controls.data.controls.map((valueControl) => Number(valueControl.value))
      }))
    };
  }

  private slugify(value: string): string {
    return value
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'chart';
  }
}
