import { describe, it, expect } from 'vitest';
import { calculateHaversineDistance } from '@/services/facilityService';

describe('Haversine Distance Calculator', () => {
  it('calculates 0 distance for identical coordinates', () => {
    const dist = calculateHaversineDistance(16.5062, 80.648, 16.5062, 80.648);
    expect(dist).toBe(0);
  });

  it('calculates reasonable straight-line distance between Vijayawada and Mangalagiri (~10-12 km)', () => {
    // Vijayawada Center: 16.5062, 80.6480
    // AIIMS Mangalagiri: 16.4419, 80.5746
    const dist = calculateHaversineDistance(16.5062, 80.648, 16.4419, 80.5746);
    expect(dist).toBeGreaterThan(9);
    expect(dist).toBeLessThan(14);
  });
});
