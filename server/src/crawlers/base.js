import axios from 'axios';
import axiosRetry from 'axios-retry';

const DEFAULT_TIMEOUT = 15000;
const DEFAULT_RETRIES = 3;

// Configure axios-retry globally on the default instance
axiosRetry(axios, {
  retries: DEFAULT_RETRIES,
  retryDelay: axiosRetry.exponentialDelay,
  retryCondition: (error) => {
    return axiosRetry.isNetworkOrIdempotentRequestError(error)
      || error.response?.status === 429
      || (error.response?.status != null && error.response?.status >= 500);
  },
});

export async function fetchHTML(url) {
  const response = await axios.get(url, {
    timeout: DEFAULT_TIMEOUT,
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml',
    },
  });
  return response.data;
}

export async function fetchJSON(url) {
  const response = await axios.get(url, {
    timeout: DEFAULT_TIMEOUT,
    headers: { 'User-Agent': 'AI-Craper-Plus-V3/1.0' },
  });
  return response.data;
}

export function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
