import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchGitHub } from '../utils/github';

export function useGitHub() {
    // Start empty on both server and client so hydration never differs when a
    // session cache exists; the cached value is applied by the first fetch.
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const controller = useRef(null);
    const refresh = useCallback(async (force = true) => {
        controller.current?.abort();
        const request = new AbortController();
        controller.current = request;
        setLoading(true);
        setError(null);
        const timeout = setTimeout(() => request.abort('timeout'), 15000);
        try {
            const result = await fetchGitHub(request.signal, force);
            if (!request.signal.aborted) setData(result);
        } catch (failure) {
            if (!request.signal.aborted || request.signal.reason === 'timeout') setError(failure.message === 'rateLimit' ? 'rateLimit' : 'unavailable');
        } finally {
            clearTimeout(timeout);
            if (controller.current === request) setLoading(false);
        }
    }, []);
    useEffect(() => {
        refresh(false);
        return () => controller.current?.abort();
    }, [refresh]);
    return { data, loading, error, refresh };
}
