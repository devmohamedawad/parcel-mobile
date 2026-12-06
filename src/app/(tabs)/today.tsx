import { useEffect } from 'react';
import { RefreshControl, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapPreviewCard from '@/components/map/MapPreviewCard';
import LastShiftCard from '@/components/today/LastShiftCard';
import NextStopCard from '@/components/today/NextStopCard';
import OffShiftCard from '@/components/today/OffShiftCard';
import OnShiftCard from '@/components/today/OnShiftCard';
import ParcelFinder from '@/components/tasks/ParcelFinder';
import TripsCard from '@/components/trips/TripsCard';
import TodayHeader from '@/components/today/TodayHeader';
import FadeIn from '@/components/ui/FadeIn';
import { useToday } from '@/hooks/useToday';
import { useTrips } from '@/hooks/useTrips';
import { registerForPush } from '@/lib/push';
import { useShift } from '@/tracking/useShift';
import { colors } from '@/theme';

export default function Today() {
    const { shift, tracking, busy, needsPermission, lastShift, waiting, start, end, openSettings } = useShift();
    const { data: work, refreshing, refresh: refreshWork } = useToday();
    const { trips, refresh: refreshTrips } = useTrips();
    const refresh = async () => {
        await Promise.all([refreshWork(), refreshTrips()]);
    };
    const finished = work ? work.done_today.delivered + work.done_today.failed : 0;
    const next = work?.deliveries[0];

    useEffect(() => {
        registerForPush().catch(() => undefined);
    }, []);

    return (
        <SafeAreaView edges={['top']} style={styles.screen}>
            <ScrollView contentContainerStyle={styles.body} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.brand]} />}>
                <FadeIn>
                    <TodayHeader online={shift !== null} unreadNotifications={work?.unread_notifications ?? 0} />
                </FadeIn>
                <FadeIn index={1}>
                    <ParcelFinder />
                </FadeIn>
                {trips.length > 0 && (
                    <FadeIn index={2}>
                        <TripsCard trips={trips} />
                    </FadeIn>
                )}
                {shift ? (
                    <>
                        <FadeIn key="on-shift" index={2}>
                            <OnShiftCard shift={shift} tracking={tracking} waiting={waiting} busy={busy} onEnd={end} progress={work ? { done: finished, total: finished + work.deliveries.length } : undefined} />
                        </FadeIn>
                        {next && (
                            <FadeIn index={3}>
                                <NextStopCard parcel={next} heading={work?.heading ?? null} onHeadedThere={refresh} />
                            </FadeIn>
                        )}
                        <FadeIn index={4}>
                            <MapPreviewCard />
                        </FadeIn>
                    </>
                ) : (
                    <>
                        <FadeIn key="off-shift" index={2}>
                            <OffShiftCard busy={busy} needsPermission={needsPermission} onStart={start} onOpenSettings={openSettings} />
                        </FadeIn>
                        {lastShift && (
                            <FadeIn index={3}>
                                <LastShiftCard shift={lastShift} />
                            </FadeIn>
                        )}
                    </>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1 },
    body: { padding: 20, paddingTop: 16, gap: 18 },
});
