import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useAuth } from '@/auth/AuthContext';
import AppText from '@/components/ui/AppText';
import Icon from '@/components/ui/Icon';
import Tag from '@/components/ui/Tag';
import { formatTime } from '@/lib/format';
import type { TripStop } from '@/lib/types';
import { colors } from '@/theme';

/** One stop of a trip: the customer, what they get and when; a live stop is marked. Opens its parcel. */
export default function TripStopRow({ stop }: { stop: TripStop }) {
    const { t, locale } = useAuth();
    const finished = stop.state === 'delivered' || stop.state === 'failed';
    const tracking = stop.tracking_number;

    return (
        <Pressable
            accessibilityRole="button"
            disabled={tracking === null}
            onPress={() => tracking && router.push({ pathname: '/parcel/[tracking]', params: { tracking } })}
            style={({ pressed }) => [styles.row, finished && styles.finished, pressed && styles.pressed]}
            testID={`trip-stop-${stop.reference}`}
        >
            <View style={styles.position}>
                <AppText weight="extrabold" size={14} color={colors.brandText}>
                    {stop.position}
                </AppText>
            </View>
            <View style={styles.text}>
                <View style={styles.head}>
                    <AppText weight="bold" size={15} style={styles.name} numberOfLines={1}>
                        {stop.customer_name}
                    </AppText>
                    {stop.live && <Tag label={t('tripLive')} tone="brand" />}
                    {stop.state === 'delivered' && <Tag label={t('tripStopDelivered')} tone="success" />}
                    {stop.state === 'failed' && <Tag label={t('tripStopFailed')} tone="danger" />}
                </View>
                <AppText size={13} color={colors.muted} numberOfLines={2}>
                    {[stop.area, stop.address].filter(Boolean).join(' · ')}
                </AppText>
                <AppText size={13} color={colors.body}>
                    {stop.lines.map((line) => `${line.quantity} × ${line.name}`).join(', ')}
                </AppText>
                {stop.planned_arrival && !finished && (
                    <AppText size={12} color={colors.subtle}>
                        {t('tripArrival', { time: formatTime(locale, stop.planned_arrival) })} · {stop.reference}
                    </AppText>
                )}
            </View>
            {tracking && <Icon name="chevron-forward" size={18} color={colors.subtle} directional />}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderTopWidth: 1, borderTopColor: colors.divider },
    finished: { opacity: 0.55 },
    pressed: { opacity: 0.6 },
    position: { width: 32, height: 32, borderRadius: 10, backgroundColor: colors.brandSoft, alignItems: 'center', justifyContent: 'center' },
    text: { flex: 1, gap: 2 },
    head: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    name: { flexShrink: 1 },
});
