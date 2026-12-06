import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/auth/AuthContext';
import AppText from '@/components/ui/AppText';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import ChoiceList from '@/components/ui/ChoiceList';
import FieldError from '@/components/ui/FieldError';
import TextField from '@/components/ui/TextField';
import TopBar from '@/components/ui/TopBar';
import { type IncidentType, useReportIncident } from '@/hooks/useReportIncident';
import { colors } from '@/theme';

/** The driver tells dispatch the vehicle broke down or they cannot go on; dispatch moves the orders. */
export default function ReportIncident() {
    const { t } = useAuth();
    const insets = useSafeAreaInsets();
    const { report, busy, errors } = useReportIncident();
    const [type, setType] = useState<IncidentType | null>(null);
    const [notes, setNotes] = useState('');
    const [sent, setSent] = useState(false);

    const send = async () => {
        if (type !== null && (await report(type, notes))) {
            setSent(true);
        }
    };

    return (
        <KeyboardAvoidingView style={styles.screen} behavior="padding">
            <TopBar title={t('incidentTitle')} />
            {sent ? (
                <View style={styles.body}>
                    <Card testID="incident-sent">
                        <AppText weight="extrabold" size={17}>
                            {t('incidentSentTitle')}
                        </AppText>
                        <AppText size={15} color={colors.body}>
                            {t('incidentSentBody')}
                        </AppText>
                    </Card>
                    <Button label={t('ok')} onPress={() => router.back()} testID="incident-done" />
                </View>
            ) : (
                <>
                    <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
                        <AppText size={14} color={colors.body}>
                            {t('incidentIntro')}
                        </AppText>
                        <AppText weight="extrabold" size={15}>
                            {t('incidentWhat')}
                        </AppText>
                        <ChoiceList
                            options={[
                                { value: 'vehicle_breakdown', label: t('incidentBreakdown') },
                                { value: 'driver_unavailable', label: t('incidentDriver') },
                            ]}
                            value={type}
                            onChange={(value) => setType(value as IncidentType)}
                        />
                        <FieldError message={errors.type} />
                        <TextField label={t('noteLabel')} icon="create-outline" value={notes} onChangeText={setNotes} maxLength={500} multiline />
                        <FieldError message={errors.notes} />
                        <FieldError message={errors.position ?? errors.latitude} />
                    </ScrollView>
                    <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
                        <Button label={t('incidentSend')} variant="danger" icon="warning-outline" onPress={send} busy={busy} disabled={type === null} haptic testID="incident-send" />
                    </View>
                </>
            )}
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.ground },
    body: { padding: 20, gap: 12 },
    footer: { paddingHorizontal: 20, paddingTop: 12, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: '#ECE8E3' },
});
