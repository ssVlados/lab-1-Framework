import fs from 'fs/promises';
import path from 'path';

const CACHE_DIR = path.join(process.cwd(), 'data', 'cache');
const CACHE_TTL = 120 * 1000;

const getCacheFile = (url) => {
  const safe = url.replace(/[^a-z0-9]/gi, '_');
  return path.join(CACHE_DIR, `${safe}.json`);
};

const getCache = async (url) => {
  try {
    const content = await fs.readFile(getCacheFile(url), 'utf8');
    const { data, timestamp } = JSON.parse(content);
    if (Date.now() - timestamp < CACHE_TTL) return data;
    return null;
  } catch {
    return null;
  }
};

const setCache = async (url, data) => {
  await fs.mkdir(CACHE_DIR, { recursive: true });
  await fs.writeFile(
    getCacheFile(url),
    JSON.stringify({ data, timestamp: Date.now() }),
    'utf8',
  );
};

const fetchWithTimeout = async (url, headers = {}, timeout = 5000) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    return await fetch(url, { signal: controller.signal, headers });
  } finally {
    clearTimeout(timer);
  }
};

export const fetchWithRetry = async (url, headers = {}, retries = 3) => {
  const cached = await getCache(url);
  if (cached) return cached;

  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const response = await fetchWithTimeout(url, headers);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      await setCache(url, data);
      return data;
    } catch (error) {
      if (attempt === retries - 1) throw error;
      const delay = 1000 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
};
