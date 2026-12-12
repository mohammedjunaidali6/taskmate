const configuredApiUrl = process.env.EXPO_PUBLIC_API_URL;

export const API_BASE_URL = configuredApiUrl || 'http://192.168.10.17:5000/api/v1';
export const REQUEST_TIMEOUT = 15000;
