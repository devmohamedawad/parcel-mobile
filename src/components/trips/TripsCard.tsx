import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useAuth } from '@/auth/AuthContext';
import { tripStateLabel } from '@/components/trips/tripState';
import AppText from '@/components/ui/AppText';
import Card from '@/components/ui/Card';
import Icon from '@/components/ui/Icon';
import Pill from '@/components/ui/Pill';
import Tag from '@/components/ui/Tag';
import { formatTime } from '@/lib/format';
import type { DriverTrip } from '@/lib/types';
import { colors } from '@/theme';

/** Today's trips of a delivery van, in order; a trip opens its loading sheet and stops. */
export default function TripsCard({ trips }: { trips: DriverTrip[] }) {
    const { t, locale } = useAuth();

    return (
        <Card testID="trips-card">
            <AppText weight="extrabold" size={17}>
                {t('tripsToday')}
            </AppText>
            {trips.map((trip) => {
                const live = trip.stops.filter((stop) => stop.live).length;

                return (
                    <Pressable
                        key={trip.id}
                        accessibilityRole="button"
                        onPress={() => router.push({ pathname: '/trip/[id]', params: { id: String(trip.id) } })}
                        style={({ pressed }) => [styles.row, pressed && styles.pressed]}
                        testID={`trip-${trip.id}`}
                    >
                        <View style={styles.text}>
                            <View style={styles.head}>
                                <AppText weight="bold" size={15}>
                                    {t('tripTitle', { sequence: trip.sequence, plate: trip.vehicle_plate })}
                                </AppText>
                                <Pill label={t(tripStateLabel(trip.state))} tone={trip.state === 'approved' ? 'brand' : trip.state === 'done' ? 'neutral' : 'success'} />
                            </View>
                            {trip.planned_start && trip.state === 'approved' && (
                                <AppText size={13} color={colors.muted}>
                                    {t('tripLoadAt', { depot: trip.load_depot.name, time: formatTime(locale, trip.planned_start) })}
                                </AppText>
                            )}
                            <View style={styles.counts}>
                                <AppText size={13} color={colors.muted}>
                                    {t('tripStopsCount', { count: trip.stops.length })}
                                </AppText>
                                {live > 0 && <Tag label={t('tripLiveCount', { count: live })} tone="brand" />}
                            </View>
                        </View>
                        <Icon name="chevron-forward" size={20} color={colors.subtle} directional />
                    </Pressable>
                );
            })}
        </Card>
    );
}

const styles = StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.divider },
    pressed: { opacity: 0.6 },
    text: { flex: 1, gap: 4 },
    head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
    counts: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
