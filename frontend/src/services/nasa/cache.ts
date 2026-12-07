interface CacheEntry<T> {
    expiresAt: number;
    value: T;
}

const cache = new Map<string, CacheEntry<unknown>>();

export async function getCachedOrFetch<T>(
    key: string,
    ttlMs: number,
    fetcher: () => Promise<T>
): Promise<T> {
    const cached = cache.get(key) as CacheEntry<T> | undefined;

    if (cached && cached.expiresAt > Date.now()) {
        return cached.value;
    }

    const value = await fetcher();

    cache.set(key, {
        value,
        expiresAt: Date.now() + ttlMs,
    });

    return value;
}
