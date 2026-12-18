import { ref, runTransaction, push } from 'firebase/database';
import { db } from './firebase';

const SOURCE = 'linktree';

const SESSION_KEY = `deraj_visit_tracked_${SOURCE}`;

export async function trackVisit(): Promise<void> {
  if (!db) return;
  if (sessionStorage.getItem(SESSION_KEY)) return;
  sessionStorage.setItem(SESSION_KEY, '1');

  try {
    await runTransaction(ref(db, 'visits/count'), (n) => (n || 0) + 1);

    await runTransaction(
      ref(db, `visits/sources/${SOURCE}/count`),
      (n) => (n || 0) + 1
    );

    try {
      const geo = await fetch('https://ipapi.co/json/').then((r) => r.json());
      if (geo?.latitude && geo?.longitude) {
        await push(ref(db, 'visits/locations'), {
          lat: geo.latitude,
          lng: geo.longitude,
          city: geo.city,
          country: geo.country_name,
          countryCode: geo.country,
          timestamp: Date.now(),
          source: SOURCE,
        });
      }
    } catch {
      // geolocation is best-effort; ignore failures
    }
  } catch (err) {
    console.warn('[visitTracker] failed', err);
  }
}
