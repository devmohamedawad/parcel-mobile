import { useRemote } from '@/hooks/useRemote';
import type { DriverTrip } from '@/lib/types';

/**
 * The driver's trips of today. A server without delivery trips (parcel couriers) answers with an error,
 * which leaves the list empty; the list reloads by itself when a push says a trip changed.
 */
export function useTrips() {
    const remote = useRemote<DriverTrip[]>('trips');

    return { ...remote, trips: remote.error ? [] : (remote.data ?? []) };
}
