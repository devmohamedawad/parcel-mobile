import { useCallback, useState } from 'react';
import { useAuth } from '@/auth/AuthContext';
import { api, ApiError } from '@/lib/api';
import { doorPosition } from '@/lib/doorPosition';
import { currentPosition } from '@/lib/position';
import { alertWorkError } from '@/lib/workAlert';

export type IncidentType = 'vehicle_breakdown' | 'driver_unavailable';

/**
 * Tells dispatch the vehicle cannot go on, with where it stands (the last fix, or a fresh one when the
 * phone has none). Validation errors come back per field; a refusal (no vehicle today, already reported)
 * is shown in an alert.
 */
export function useReportIncident() {
    const { t } = useAuth();
    const [busy, setBusy] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const report = useCallback(
        async (type: IncidentType, notes: string): Promise<boolean> => {
            setBusy(true);
            setErrors({});
            try {
                const last = await currentPosition();
                const position = last.latitude !== undefined ? last : await doorPosition();

                if (!position || position.latitude === undefined) {
                    setErrors({ position: t('incidentNoPosition') });

                    return false;
                }

                await api('incidents', { method: 'POST', body: { type, notes: notes.trim() || undefined, latitude: position.latitude, longitude: position.longitude } });

                return true;
            } catch (exception) {
                if (exception instanceof ApiError && Object.keys(exception.fields).length > 0) {
                    setErrors(Object.fromEntries(Object.entries(exception.fields).map(([field, messages]) => [field, messages[0] ?? ''])));
                } else {
                    alertWorkError(exception, t);
                }

                return false;
            } finally {
                setBusy(false);
            }
        },
        [t],
    );

    return { report, busy, errors };
}
