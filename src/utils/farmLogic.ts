import type { AlertFilter, CropProfile, RiskAlertItem } from '../types';

export interface AlertCounts {
  active: number;
  highPriority: number;
  monitor: number;
  resolved: number;
}

export function clampPercent(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function calculateOverallHealth(crops: CropProfile[]): number {
  if (crops.length === 0) return 0;
  const total = crops.reduce((sum, crop) => sum + clampPercent(crop.healthScore), 0);
  return Math.round(total / crops.length);
}

export function computeAlertCounts(alerts: RiskAlertItem[]): AlertCounts {
  let active = 0;
  let highPriority = 0;
  let monitor = 0;
  let resolved = 0;

  for (const alert of alerts) {
    if (alert.status === 'resolved') {
      resolved += 1;
      continue;
    }
    active += 1;
    if (alert.priority === 'high') {
      highPriority += 1;
    } else {
      monitor += 1;
    }
  }

  return { active, highPriority, monitor, resolved };
}

export function filterAlerts(alerts: RiskAlertItem[], filter: AlertFilter): RiskAlertItem[] {
  if (filter === 'all') return alerts;
  if (filter === 'resolved') return alerts.filter((a) => a.status === 'resolved');
  return alerts.filter((a) => a.status === 'active' && a.priority === filter);
}

export function calculateFarmProgressPercent(completedCount: number, totalCount: number): number {
  if (totalCount <= 0) return 0;
  return clampPercent((completedCount / totalCount) * 100);
}

export interface NewCropInput {
  name: string;
  growthStage: string;
  expectedHarvest: string;
  areaAcres: string;
}

export function validateNewCrop(input: NewCropInput): string | null {
  if (!input.name.trim()) {
    return 'Please enter a crop name.';
  }
  if (!input.growthStage.trim()) {
    return 'Please enter the current growth stage.';
  }
  if (!input.expectedHarvest.trim()) {
    return 'Please enter an expected harvest date.';
  }
  const acres = Number(input.areaAcres);
  if (!input.areaAcres.trim() || Number.isNaN(acres) || acres <= 0 || acres > 500) {
    return 'Please enter a valid land area between 0.1 and 500 acres.';
  }
  return null;
}

export function formatLandAcres(total: number, lang: 'en' | 'hi' | 'bho'): string {
  const rounded = Number.isInteger(total) ? String(total) : total.toFixed(1);
  if (lang === 'en') {
    return `${rounded} ${total === 1 ? 'Acre' : 'Acres'}`;
  }
  return `${rounded} एकड़`;
}

export function toggleAlertReviewed(alerts: RiskAlertItem[], id: string): RiskAlertItem[] {
  return alerts.map((alert) =>
    alert.id === id
      ? { ...alert, status: alert.status === 'resolved' ? 'active' : 'resolved' }
      : alert
  );
}
