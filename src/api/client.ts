import axios from 'axios';

const DEFAULT_TIMEOUT_MS = 20_000;

/** Shared client for outbound HTTP (Places, Geocoding, etc.). */
export const http = axios.create({
  timeout: DEFAULT_TIMEOUT_MS,
});
