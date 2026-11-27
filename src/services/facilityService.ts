import { offlineDb } from '@/lib/offline/db';
import { DEMO_FACILITIES } from '@/lib/demoData';
import type { HealthcareFacility } from '@/types';

/**
 * Calculates straight-line distance between two coordinates in kilometers using Haversine formula.
 */
export function calculateHaversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export class FacilityService {
  private static async ensureInitialized() {
    const count = await offlineDb.facilities.count();
    if (count === 0) {
      for (const f of DEMO_FACILITIES) {
        await offlineDb.facilities.put(f);
      }
    }
  }

  static async getFacilities(params?: {
    category?: string;
    userLat?: number;
    userLon?: number;
    radiusKm?: number;
  }): Promise<HealthcareFacility[]> {
    await this.ensureInitialized();
    let facilities = await offlineDb.facilities.toArray();

    if (params?.category && params.category !== 'all') {
      facilities = facilities.filter((f) => f.category === params.category);
    }

    const uLat = params?.userLat ?? 16.5062; // Default to Vijayawada center
    const uLon = params?.userLon ?? 80.648;

    // Attach Haversine straight-line distance
    facilities = facilities.map((f) => ({
      ...f,
      distance_km: calculateHaversineDistance(uLat, uLon, f.latitude, f.longitude)
    }));

    // Filter by radius if provided
    if (params?.radiusKm) {
      facilities = facilities.filter((f) => (f.distance_km ?? 0) <= params.radiusKm!);
    }

    // Sort by proximity
    return facilities.sort((a, b) => (a.distance_km ?? 0) - (b.distance_km ?? 0));
  }

  static async fetchOverpassFacilities(lat: number, lon: number, radiusMeters = 8000): Promise<HealthcareFacility[]> {
    try {
      const query = `
        [out:json][timeout:10];
        (
          node["amenity"="hospital"](around:${radiusMeters},${lat},${lon});
          node["amenity"="clinic"](around:${radiusMeters},${lat},${lon});
          node["amenity"="pharmacy"](around:${radiusMeters},${lat},${lon});
          node["healthcare"="hospital"](around:${radiusMeters},${lat},${lon});
          node["healthcare"="clinic"](around:${radiusMeters},${lat},${lon});
        );
        out body 30;
      `;

      const response = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: 'data=' + encodeURIComponent(query)
      });

      if (!response.ok) throw new Error('Overpass API response not OK');
      const data = await response.json();

      const parsed: HealthcareFacility[] = (data.elements || [])
        .filter((el: any) => el.tags && (el.tags.name || el.tags['name:en']))
        .map((el: any) => {
          const category =
            el.tags.amenity === 'pharmacy' ? 'pharmacy' : el.tags.amenity === 'clinic' ? 'clinic' : 'hospital';
          return {
            id: 'osm-' + el.id,
            osm_id: String(el.id),
            name: el.tags['name:en'] || el.tags.name,
            category: category as any,
            address: el.tags['addr:street'] || el.tags['addr:suburb'] || 'Near ' + (el.tags['addr:city'] || 'Location'),
            phone: el.tags['contact:phone'] || el.tags.phone,
            latitude: el.lat,
            longitude: el.lon,
            distance_km: calculateHaversineDistance(lat, lon, el.lat, el.lon),
            is_emergency_ready: category === 'hospital',
            is_verified: true,
            source: 'osm' as const,
            last_updated: new Date().toISOString()
          };
        });

      // Cache newly fetched facilities to Dexie for offline use
      for (const f of parsed) {
        await offlineDb.facilities.put(f);
      }

      return parsed;
    } catch {
      // Fallback gracefully to Dexie cached facilities
      return this.getFacilities({ userLat: lat, userLon: lon });
    }
  }
}
