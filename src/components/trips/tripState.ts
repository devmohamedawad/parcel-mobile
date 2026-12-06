import type { StringKey } from '@/lib/i18n';
import type { DriverTrip } from '@/lib/types';

/** The text key of a trip's state: approved reads "Go and load". */
export function tripStateLabel(state: DriverTrip['state']): StringKey {
    return `tripState_${state}` as StringKey;
}
