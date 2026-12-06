import { StyleSheet, View } from 'react-native';
import { useAuth } from '@/auth/AuthContext';
import AppText from '@/components/ui/AppText';
import Card from '@/components/ui/Card';
import type { TripLoad } from '@/lib/types';
import { colors } from '@/theme';

/**
 * The trip's loading sheet: per product what the orders need, the spare units for orders that arrive
 * on the way, and the total to load; once loaded, what was counted on the vehicle.
 */
export default function TripLoadCard({ loads }: { loads: TripLoad[] }) {
    const { t } = useAuth();
    const loaded = loads.some((load) => load.loaded !== null);

    return (
        <Card testID="trip-load">
            <AppText weight="extrabold" size={17}>
                {t('tripLoadSheet')}
            </AppText>
            <View style={styles.row}>
                <View style={styles.product} />
                {[t('tripOrdered'), t('tripSpare'), loaded ? t('tripLoaded') : t('tripToLoad')].map((heading) => (
                    <AppText key={heading} weight="bold" size={12} color={colors.muted} style={styles.figure}>
                        {heading}
                    </AppText>
                ))}
            </View>
            {loads.map((load) => (
                <View key={load.sku} style={styles.row} testID={`trip-load-${load.sku}`}>
                    <View style={styles.product}>
                        <AppText weight="bold" size={14}>
                            {load.name}
                        </AppText>
                        <AppText size={12} color={colors.muted}>
                            {load.sku}
                        </AppText>
                    </View>
                    <AppText size={15} style={styles.figure}>
                        {load.ordered}
                    </AppText>
                    <AppText size={15} style={styles.figure}>
                        {load.spare}
                    </AppText>
                    <AppText weight="extrabold" size={16} color={colors.brandText} style={styles.figure}>
                        {load.loaded ?? load.to_load}
                    </AppText>
                </View>
            ))}
        </Card>
    );
}

const styles = StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    product: { flex: 1 },
    figure: { width: 64, textAlign: 'center' },
});
