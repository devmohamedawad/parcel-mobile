import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/auth/AuthContext';
import TripLoadCard from '@/components/trips/TripLoadCard';
import TripStopRow from '@/components/trips/TripStopRow';
import { tripStateLabel } from '@/components/trips/tripState';
import AppText from '@/components/ui/AppText';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Pill from '@/components/ui/Pill';
import TopBar from '@/components/ui/TopBar';
import { useTrips } from '@/hooks/useTrips';
import { api } from '@/lib/api';
import { formatTime } from '@/lib/format';
import { navigateTo } from '@/lib/links';
import { colors } from '@/theme';

/**
 * One trip of the day: where and what to load, the stops in order (live ones marked) and where it ends.
 * Opening it tells dispatch the driver saw it; a problem on the road is reported from here.
 */
export default function TripScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const { t, locale } = useAuth();
    const insets = useSafeAreaInsets();
    const { trips, data, loading, refreshing, refresh } = useTrips();
    const trip = trips.find((one) => String(one.id) === id);
    const depot = trip?.state === 'approved' ? trip.load_depot : trip?.end_depot;
    const tripId = trip?.id;

    // Dispatch sees that the driver saw the trip as it is now; every reload counts, since a change makes it unseen.
    useEffect(() => {
        if (tripId !== undefined) {
            api(`trips/${tripId}/seen`, { method: 'POST' }).catch(() => undefined);
        }
    }, [tripId, data]);

    return (
        <View style={styles.screen}>
            <TopBar title={trip ? t('tripTitle', { sequence: trip.sequence, plate: trip.vehicle_plate }) : t('tripsToday')} />
            <ScrollView contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + 24 }]} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.brand]} />}>
                {!trip && !loading && data !== null && (
                    <Card testID="trip-gone">
                        <AppText size={15} color={colors.muted}>
                            {t('tripGone')}
                        </AppText>
                    </Card>
                )}
                {trip && (
                    <>
                        <Card>
                            <Pill label={t(tripStateLabel(trip.state))} tone={trip.state === 'approved' ? 'brand' : trip.state === 'done' ? 'neutral' : 'success'} dot />
                            {trip.planned_start && (
                                <AppText size={14} color={colors.body}>
                                    {t('tripLoadAt', { depot: trip.load_depot.name, time: formatTime(locale, trip.planned_start) })}
                                </AppText>
                            )}
                            {trip.planned_end && (
                                <AppText size={14} color={colors.body}>
                                    {t('tripBackTo', { depot: trip.end_depot.name, time: formatTime(locale, trip.planned_end) })}
                                </AppText>
                            )}
                            {depot?.latitude != null && depot.longitude != null && trip.state !== 'on_route' && trip.state !== 'done' && (
                                <Button label={t('tripDirections')} icon="navigate" variant="outline" size="md" onPress={() => navigateTo([depot.longitude as number, depot.latitude as number])} />
                            )}
                        </Card>
                        {trip.loads.length > 0 && <TripLoadCard loads={trip.loads} />}
                        <Card testID="trip-stops">
                            <AppText weight="extrabold" size={17}>
                                {t('tripStops')} · {trip.stops.length}
                            </AppText>
                            <View>
                                {trip.stops.map((stop) => (
                                    <TripStopRow key={stop.reference} stop={stop} />
                                ))}
                            </View>
                        </Card>
                        {trip.state !== 'done' && <Button label={t('tripReportProblem')} icon="warning-outline" variant="outline" size="md" onPress={() => router.push('/incident')} testID="trip-report-problem" />}
                    </>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1 },
    body: { padding: 20, gap: 16 },
});
