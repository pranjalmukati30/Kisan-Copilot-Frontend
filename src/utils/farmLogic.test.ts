import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateFarmProgressPercent,
  calculateOverallHealth,
  clampPercent,
  computeAlertCounts,
  filterAlerts,
  formatLandAcres,
  toggleAlertReviewed,
  validateNewCrop,
} from './farmLogic.ts';
import type { CropProfile, RiskAlertItem } from '../types';

const sampleCrops: CropProfile[] = [
  {
    id: 'c1',
    name: 'Wheat',
    nameHi: 'गेहूँ',
    status: 'healthy',
    healthScore: 85,
    growthStage: 'Flowering Stage',
    growthStageHi: 'फूल आने की अवस्था',
    sowingDate: '10 Jul 2026',
    expectedHarvest: '15 Oct 2026',
    progressPercent: 70,
    areaAcres: 1.2,
    image: '/assets/images/wheat_crop.png',
    notes: '',
    notesHi: '',
  },
  {
    id: 'c2',
    name: 'Tomato',
    nameHi: 'टमाटर',
    status: 'monitor',
    healthScore: 70,
    growthStage: 'Fruit Development',
    growthStageHi: 'फल बनने की अवस्था',
    sowingDate: '15 Aug 2026',
    expectedHarvest: '10 Nov 2026',
    progressPercent: 60,
    areaAcres: 0.8,
    image: '/assets/images/tomato_crop.png',
    notes: '',
    notesHi: '',
  },
];

const sampleAlerts: RiskAlertItem[] = [
  {
    id: 'a1',
    title: 'Fungal disease risk',
    titleHi: 'फफूंद रोग जोखिम',
    crop: 'Tomato',
    cropHi: 'टमाटर',
    meta: 'Tomato · Flowering',
    metaHi: 'टमाटर · फूल आना',
    summary: '',
    summaryHi: '',
    priority: 'high',
    status: 'active',
    image: '',
    reasons: [],
    reasonsHi: [],
    suggestedAction: '',
    suggestedActionHi: '',
    flaggedAt: '',
  },
  {
    id: 'a2',
    title: 'Heavy rain watch',
    titleHi: 'तेज़ बारिश की चेतावनी',
    crop: 'Wheat',
    cropHi: 'गेहूँ',
    meta: 'Wheat',
    metaHi: 'गेहूँ',
    summary: '',
    summaryHi: '',
    priority: 'monitor',
    status: 'active',
    image: '',
    reasons: [],
    reasonsHi: [],
    suggestedAction: '',
    suggestedActionHi: '',
    flaggedAt: '',
  },
  {
    id: 'a3',
    title: 'Spray timing caution',
    titleHi: 'छिड़काव सावधानी',
    crop: 'Tomato',
    cropHi: 'टमाटर',
    meta: 'Windy',
    metaHi: 'तेज़ हवा',
    summary: '',
    summaryHi: '',
    priority: 'monitor',
    status: 'active',
    image: '',
    reasons: [],
    reasonsHi: [],
    suggestedAction: '',
    suggestedActionHi: '',
    flaggedAt: '',
  },
];

test('clampPercent handles bounds and NaN', () => {
  assert.equal(clampPercent(120), 100);
  assert.equal(clampPercent(-5), 0);
  assert.equal(clampPercent(Number.NaN), 0);
  assert.equal(clampPercent(74.6), 75);
});

test('calculateOverallHealth averages crop scores accurately', () => {
  assert.equal(calculateOverallHealth([]), 0);
  assert.equal(calculateOverallHealth(sampleCrops), 78);
});

test('computeAlertCounts and filterAlerts update properly when reviewed', () => {
  assert.deepEqual(computeAlertCounts(sampleAlerts), {
    active: 3,
    highPriority: 1,
    monitor: 2,
    resolved: 0,
  });

  const updated = toggleAlertReviewed(sampleAlerts, 'a1');
  assert.deepEqual(computeAlertCounts(updated), {
    active: 2,
    highPriority: 0,
    monitor: 2,
    resolved: 1,
  });
  assert.equal(filterAlerts(updated, 'high').length, 0);
  assert.equal(filterAlerts(updated, 'monitor').length, 2);
  assert.equal(filterAlerts(updated, 'resolved').length, 1);
  assert.equal(filterAlerts(updated, 'all').length, 3);
});

test('validateNewCrop rejects missing or invalid values', () => {
  assert.equal(
    validateNewCrop({ name: '', growthStage: 'Flowering', expectedHarvest: 'Nov 2026', areaAcres: '1' }),
    'Please enter a crop name.'
  );
  assert.equal(
    validateNewCrop({ name: 'Rice', growthStage: 'Seedling', expectedHarvest: 'Dec 2026', areaAcres: '0' }),
    'Please enter a valid land area between 0.1 and 500 acres.'
  );
  assert.equal(
    validateNewCrop({ name: 'Rice', growthStage: 'Seedling', expectedHarvest: 'Dec 2026', areaAcres: '1.5' }),
    null
  );
});

test('calculateFarmProgressPercent and formatLandAcres format cleanly', () => {
  assert.equal(calculateFarmProgressPercent(3, 4), 75);
  assert.equal(calculateFarmProgressPercent(0, 0), 0);
  assert.equal(formatLandAcres(2, 'en'), '2 Acres');
  assert.equal(formatLandAcres(1, 'en'), '1 Acre');
  assert.equal(formatLandAcres(3.5, 'hi'), '3.5 एकड़');
});
