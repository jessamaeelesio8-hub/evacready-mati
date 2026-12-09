import { useEffect, useState } from 'react';
import { getBarangays } from '../services/supabase/dataService';
import type { Barangay } from '../types/models';

const FALLBACK_BARANGAYS: Barangay[] = [
  'Badas', 'Bobon', 'Buso', 'Cabuaya', 'Central', 'Culian', 'Dahican',
  'Danao', 'Dawan', 'Don Enrique Lopez', 'Don Martin Marundan',
  'Don Salvador Lopez Sr.', 'Langka', 'Lawigan', 'Libudon', 'Luban',
  'Macambol', 'Mamali', 'Matiao', 'Mayo', 'Sainz', 'Sanghay',
  'Tagabakid', 'Tagbinonga', 'Taguibo', 'Tamisan',
].map((name, i) => ({ id: i + 1, name }));

export function useBarangays() {
  const [barangays, setBarangays] = useState<Barangay[]>(FALLBACK_BARANGAYS);

  useEffect(() => {
    let active = true;
    getBarangays()
      .then((rows) => {
        if (active && rows.length > 0) setBarangays(rows);
      })
      .catch(() => {
        // Keep official Mati City barangay list as fallback when DB isn't configured yet
      });
    return () => {
      active = false;
    };
  }, []);

  return barangays;
}
