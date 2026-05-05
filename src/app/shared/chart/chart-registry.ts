import {
  ArcElement,
  Chart,
  DoughnutController,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
  CategoryScale,
} from 'chart.js';

let registered = false;

export function ensureChartDefaults(): void {
  if (registered) return;
  Chart.register(
    LineController,
    LineElement,
    PointElement,
    LinearScale,
    CategoryScale,
    Filler,
    Tooltip,
    Legend,
    ArcElement,
    DoughnutController,
  );
  Chart.defaults.color = '#cbd5f5';
  Chart.defaults.borderColor = 'rgba(148,163,184,0.18)';
  Chart.defaults.font.family = 'Inter Variable, Inter, system-ui, sans-serif';
  registered = true;
}
