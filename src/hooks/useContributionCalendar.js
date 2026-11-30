import { useEffect, useState } from 'react';
import { fetchContributions } from '../utils/github';

const cache = new Map();

export function useContributionCalendar(period = 'last', enabled = true) {
    const [result, setResult] = useState(() => ({ period, days: cache.get(period) || null, error: false }));
    const [attempt, setAttempt] = useState(0);
    useEffect(() => {
        if (!enabled) return;
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort('timeout'), 15000);
        const request = !attempt && cache.has(period) ? Promise.resolve(cache.get(period)) : fetchContributions(controller.signal, period);
        request.then(days => {
            if (!controller.signal.aborted) { cache.set(period, days); setResult({ period, days, error: false }); }
        }).catch(() => {
            if (!controller.signal.aborted || controller.signal.reason === 'timeout') setResult({ period, days: null, error: true });
        }).finally(() => clearTimeout(timeout));
        return () => { controller.abort(); clearTimeout(timeout); };
    }, [period, attempt, enabled]);
    return { days: result.period === period ? result.days : null, error: result.period === period && result.error, retry: () => setAttempt(value => value + 1) };
}
