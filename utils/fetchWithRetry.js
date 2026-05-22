const fetchWithTimeout = async (url, headers = {}, timeout = 5000) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    return await fetch(url, { signal: controller.signal, headers });
  } finally {
    clearTimeout(timer);
  }
};

export const makeFetchWithRetry = (redis) => {
  return async (url, headers = {}, retries = 3) => {
    const cacheKey = `github:${url}`;

    // Перевіряємо кеш в Redis
    const cached = await redis.get(cacheKey);
    if (cached !== null) return JSON.parse(cached);

    for (let attempt = 0; attempt < retries; attempt++) {
      try {
        const response = await fetchWithTimeout(url, headers);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();

        // Зберігаємо в Redis з TTL 120 секунд
        await redis.set(cacheKey, JSON.stringify(data), 'EX', 120);
        return data;
      } catch (error) {
        if (attempt === retries - 1) throw error;
        const delay = 1000 * Math.pow(2, attempt);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  };
};
