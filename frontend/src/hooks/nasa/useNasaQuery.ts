import { useCallback, useEffect, useState } from "react";

interface NasaQueryState<T> {
    data: T | null;
    error: string | null;
    isLoading: boolean;
    refetch: () => void;
}

function getErrorMessage(error: unknown): string {
    return error instanceof Error
        ? error.message
        : "NASA data is temporarily unavailable.";
}

export default function useNasaQuery<T>(
    key: string,
    fetcher: () => Promise<T>,
    enabled = true
): NasaQueryState<T> {
    const [data, setData] = useState<T | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(enabled);
    const [requestVersion, setRequestVersion] = useState(0);

    const refetch = useCallback(() => {
        setRequestVersion((version) => version + 1);
    }, []);

    useEffect(() => {
        if (!enabled) {
            setIsLoading(false);
            return;
        }

        let cancelled = false;

        setIsLoading(true);
        setError(null);

        void fetcher()
            .then((response) => {
                if (!cancelled) {
                    setData(response);
                }
            })
            .catch((requestError: unknown) => {
                if (!cancelled) {
                    setError(getErrorMessage(requestError));
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setIsLoading(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [enabled, fetcher, key, requestVersion]);

    return { data, error, isLoading, refetch };
}
