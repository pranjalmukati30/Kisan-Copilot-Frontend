import type {
  AgriculturalResources,
  AlertItem,
  AuthUser,
  ChatMessageItem,
  ChatSessionItem,
  CropCatalogItem,
  CropRecommendationResult,
  DashboardData,
  DiseaseReport,
  Farm,
  FarmCrop,
  FarmTaskItem,
  Language,
  LocationResult,
  PublicConfig,
  SoilTestItem,
  WeatherData,
} from '../types';

const RAW_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '/api/v1';
export const API_BASE_URL = RAW_BASE.replace(/\/+$/, '');
export const API_ORIGIN = API_BASE_URL.replace(/\/api\/v1$/, '');

const CSRF_STORAGE_KEY = 'kisan_csrf_token';

// Keep access token strictly in application memory (never in localStorage).
// CSRF token is NOT a bearer secret (HttpOnly refresh cookie is still required) and
// must survive browser reloads / PWA launches so production /auth/refresh succeeds.
let accessToken: string | null = null;
let csrfToken: string | null = (() => {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(CSRF_STORAGE_KEY);
  } catch {
    return null;
  }
})();
let refreshPromise: Promise<boolean> | null = null;
let onSessionExpiredCallback: (() => void) | null = null;

export class ApiError extends Error {
  status: number;
  code: string;
  messageEn: string;
  messageHi: string;
  retryable: boolean;

  constructor(status: number, code: string, messageEn: string, messageHi: string, retryable = false) {
    super(messageEn);
    this.status = status;
    this.code = code;
    this.messageEn = messageEn;
    this.messageHi = messageHi;
    this.retryable = retryable;
  }

  getLocalized(lang: Language): string {
    return lang === 'en' ? this.messageEn : this.messageHi || this.messageEn;
  }
}

export function setAuthTokens(token: string | null, csrf: string | null): void {
  accessToken = token;
  csrfToken = csrf;
  if (typeof window !== 'undefined') {
    try {
      if (csrf) {
        window.localStorage.setItem(CSRF_STORAGE_KEY, csrf);
      } else {
        window.localStorage.removeItem(CSRF_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }
}

export function getAccessToken(): string | null {
  return accessToken;
}

export function onSessionExpired(cb: (() => void) | null): void {
  onSessionExpiredCallback = cb;
}

async function parseError(resp: Response): Promise<ApiError> {
  try {
    const body = await resp.json();
    return new ApiError(
      resp.status,
      body.code || `HTTP_${resp.status}`,
      body.message_en || body.detail || resp.statusText || 'Request failed',
      body.message_hi || body.message_en || 'अनुरोध पूरा नहीं हो सका।',
      Boolean(body.retryable)
    );
  } catch {
    return new ApiError(resp.status, `HTTP_${resp.status}`, resp.statusText || 'Network error', 'नेटवर्क त्रुटि।', resp.status >= 500);
  }
}

export async function tryRefreshSession(): Promise<{ user: AuthUser } | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const headers: Record<string, string> = {};
        if (csrfToken) headers['X-CSRF-Token'] = csrfToken;
        const resp = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: 'POST',
          credentials: 'include',
          headers,
        });
        if (!resp.ok) {
          setAuthTokens(null, null);
          return false;
        }
        const data = await resp.json();
        setAuthTokens(data.access_token, data.csrf_token);
        return true;
      } catch {
        return false;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  const ok = await refreshPromise;
  if (!ok) return null;
  try {
    const user = await apiFetch<AuthUser>('/auth/me', {}, false);
    return { user };
  } catch {
    return null;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  allowRetry = true
): Promise<T> {
  const url = path.startsWith('http') ? path : `${API_BASE_URL}${path}`;
  const headers = new Headers(options.headers || {});
  if (accessToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }
  if (csrfToken && !headers.has('X-CSRF-Token')) {
    headers.set('X-CSRF-Token', csrfToken);
  }
  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let resp: Response;
  try {
    resp = await fetch(url, { ...options, headers, credentials: 'include' });
  } catch {
    throw new ApiError(
      0,
      'NETWORK_ERROR',
      'Cannot connect to the server. Please check your internet connection.',
      'सर्वर से संपर्क नहीं हो सका। कृपया अपना इंटरनेट कनेक्शन जांचें।',
      true
    );
  }

  if (resp.status === 401 && allowRetry && !path.startsWith('/auth/')) {
    const refreshed = await tryRefreshSession();
    if (refreshed) {
      return apiFetch<T>(path, options, false);
    }
    if (onSessionExpiredCallback) onSessionExpiredCallback();
  }

  if (!resp.ok) {
    throw await parseError(resp);
  }

  if (resp.status === 204) {
    return undefined as T;
  }
  return (await resp.json()) as T;
}

export async function fetchAuthenticatedBlobUrl(endpointPath: string): Promise<string> {
  const url = endpointPath.startsWith('http') ? endpointPath : `${API_ORIGIN}${endpointPath}`;
  const headers = new Headers();
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);
  const resp = await fetch(url, { headers, credentials: 'include', cache: 'no-store' });
  if (!resp.ok) throw await parseError(resp);
  const blob = await resp.blob();
  return URL.createObjectURL(blob);
}

// ---------------------------------------------------------------------------
// Typed endpoint helpers
// ---------------------------------------------------------------------------

export const api = {
  // Public config & health
  getPublicConfig: () => apiFetch<PublicConfig>('/config/public', {}, false),

  // Auth
  startPhoneAuth: () =>
    apiFetch<{ transaction_id: string; nonce: string; expires_in: number; client_id: string; provider_script_url: string }>(
      '/auth/phone/start',
      { method: 'POST' },
      false
    ),
  verifyPhoneAuth: (user_json_url: string, transaction_nonce?: string) =>
    apiFetch<
      | { status: 'authenticated'; access_token: string; expires_in: number; csrf_token: string; user: AuthUser }
      | { status: 'onboarding_required'; onboarding_token: string; expires_in: number; verified_phone_masked: string }
    >('/auth/phone/verify', {
      method: 'POST',
      body: JSON.stringify({ user_json_url, transaction_nonce }),
    }, false),
  completeRegistration: (payload: {
    onboarding_token: string;
    full_name: string;
    preferred_language: Language;
    latitude?: number | null;
    longitude?: number | null;
    village_or_city?: string | null;
    district?: string | null;
    state?: string | null;
    postal_code?: string | null;
    country?: string | null;
  }) =>
    apiFetch<{ status: 'authenticated'; access_token: string; expires_in: number; csrf_token: string; user: AuthUser }>(
      '/auth/complete-registration',
      { method: 'POST', body: JSON.stringify(payload) },
      false
    ),
  logout: () => apiFetch<void>('/auth/logout', { method: 'POST' }, false),
  logoutAll: () => apiFetch<void>('/auth/logout-all', { method: 'POST' }),
  getMe: () => apiFetch<AuthUser>('/auth/me'),

  // Profile
  getProfile: () => apiFetch<AuthUser>('/profile'),
  updateProfile: (payload: Partial<{
    full_name: string;
    preferred_language: Language;
    latitude: number | null;
    longitude: number | null;
    village_or_city: string | null;
    district: string | null;
    state: string | null;
    postal_code: string | null;
    country: string | null;
  }>) => apiFetch<AuthUser>('/profile', { method: 'PATCH', body: JSON.stringify(payload) }),
  uploadAvatar: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return apiFetch<AuthUser>('/profile/avatar', { method: 'POST', body: form });
  },
  deleteAvatar: () => apiFetch<void>('/profile/avatar', { method: 'DELETE' }),
  deleteAccount: () => apiFetch<void>('/account', { method: 'DELETE', body: JSON.stringify({ confirm_delete: true }) }),

  // Dashboard
  getDashboard: () => apiFetch<DashboardData>('/dashboard'),

  // Locations
  searchLocations: (q: string, lang: Language = 'en') =>
    apiFetch<{ results: LocationResult[] }>(`/locations/search?q=${encodeURIComponent(q)}&lang=${lang === 'hi' ? 'hi' : 'en'}`, {}, false),
  reverseGeocode: (lat: number, lon: number) =>
    apiFetch<LocationResult & { display_name?: string }>(`/locations/reverse?lat=${lat}&lon=${lon}`, {}, false),

  // Farms & Crops
  listFarms: () => apiFetch<Farm[]>('/farms'),
  createFarm: (payload: Record<string, unknown>) =>
    apiFetch<Farm>('/farms', { method: 'POST', body: JSON.stringify(payload) }),
  updateFarm: (farmId: string, payload: Record<string, unknown>) =>
    apiFetch<Farm>(`/farms/${farmId}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteFarm: (farmId: string) => apiFetch<void>(`/farms/${farmId}`, { method: 'DELETE' }),
  setActiveFarm: (farmId: string) => apiFetch<Farm>(`/farms/${farmId}/active`, { method: 'PATCH' }),
  addCrop: (farmId: string, payload: Record<string, unknown>) =>
    apiFetch<FarmCrop>(`/farms/${farmId}/crops`, { method: 'POST', body: JSON.stringify(payload) }),
  updateCrop: (farmId: string, cropId: string, payload: Record<string, unknown>) =>
    apiFetch<FarmCrop>(`/farms/${farmId}/crops/${cropId}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteCrop: (farmId: string, cropId: string) =>
    apiFetch<void>(`/farms/${farmId}/crops/${cropId}`, { method: 'DELETE' }),

  // Crop Catalog & ML Recommendations
  listCropCatalog: () => apiFetch<{ version: string; notice: string; crops: CropCatalogItem[] }>('/crops', {}, false),
  getCropInputsMeta: () =>
    apiFetch<{ feature_order: string[]; training_range: Record<string, [number, number]>; range_note: string }>('/crops/inputs', {}, false),
  recommendCrop: (payload: {
    N: number;
    P: number;
    K: number;
    temperature: number;
    humidity: number;
    ph: number;
    rainfall: number;
    farm_id?: string | null;
  }) => apiFetch<CropRecommendationResult>('/crops/recommend', { method: 'POST', body: JSON.stringify(payload) }),
  getCropHistory: () => apiFetch<{ items: CropRecommendationResult[] }>('/crops/history'),

  // Disease Detection
  predictDisease: (file: File, opts?: { farm_crop_id?: string; selected_crop?: string }) => {
    const form = new FormData();
    form.append('file', file);
    if (opts?.farm_crop_id) form.append('farm_crop_id', opts.farm_crop_id);
    if (opts?.selected_crop) form.append('selected_crop', opts.selected_crop);
    return apiFetch<DiseaseReport>('/disease/predict', { method: 'POST', body: form });
  },
  listDiseaseReports: (limit = 20, offset = 0) =>
    apiFetch<{ items: DiseaseReport[]; total: number }>(`/disease/reports?limit=${limit}&offset=${offset}`),
  deleteDiseaseReport: (reportId: string) => apiFetch<void>(`/disease/reports/${reportId}`, { method: 'DELETE' }),

  // Weather
  getWeatherForecast: (lat?: number, lon?: number) => {
    const qs = lat != null && lon != null ? `?lat=${lat}&lon=${lon}` : '';
    return apiFetch<WeatherData>(`/weather/forecast${qs}`);
  },
  getWeatherForFarm: (farmId: string) => apiFetch<WeatherData>(`/weather/farm/${farmId}`),
  syncWeatherAlerts: () => apiFetch<{ advisories: unknown[]; notice: string }>('/weather/alerts?sync_to_db=true'),

  // Alerts
  listAlerts: () => apiFetch<AlertItem[]>('/alerts'),
  markAlertRead: (alertId: string, resolved?: boolean) => {
    const qs = resolved != null ? `?resolved=${resolved}` : '';
    return apiFetch<AlertItem>(`/alerts/${alertId}/read${qs}`, { method: 'PATCH' });
  },
  markAllAlertsRead: () => apiFetch<{ updated: number }>('/alerts/read-all', { method: 'PATCH' }),
  deleteAlert: (alertId: string) => apiFetch<void>(`/alerts/${alertId}`, { method: 'DELETE' }),

  // Soil & Fertilizer
  listSoilTests: (farmId?: string) => apiFetch<SoilTestItem[]>(`/soil/tests${farmId ? `?farm_id=${farmId}` : ''}`),
  createSoilTest: (payload: Record<string, unknown>) =>
    apiFetch<SoilTestItem>('/soil/tests', { method: 'POST', body: JSON.stringify(payload) }),
  deleteSoilTest: (id: string) => apiFetch<void>(`/soil/tests/${id}`, { method: 'DELETE' }),
  getFertilizerGuidance: (payload: Record<string, unknown>) =>
    apiFetch<Record<string, unknown>>('/soil/fertilizer-guidance', { method: 'POST', body: JSON.stringify(payload) }),

  // Irrigation
  recommendIrrigation: (payload: Record<string, unknown>) =>
    apiFetch<Record<string, unknown>>('/irrigation/recommend', { method: 'POST', body: JSON.stringify(payload) }),
  getIrrigationHistory: () => apiFetch<{ items: Array<Record<string, unknown>> }>('/irrigation/history'),

  // Chat (Groq)
  listChatSessions: () => apiFetch<ChatSessionItem[]>('/chat/sessions'),
  createChatSession: (payload: { title?: string; farm_id?: string | null; language: Language }) =>
    apiFetch<ChatSessionItem>('/chat/sessions', { method: 'POST', body: JSON.stringify(payload) }),
  listChatMessages: (sessionId: string) => apiFetch<ChatMessageItem[]>(`/chat/sessions/${sessionId}/messages`),
  sendChatMessage: (sessionId: string, content: string, language: Language, farm_id?: string | null) =>
    apiFetch<{ user_message: ChatMessageItem; assistant_message: ChatMessageItem; rag_used: boolean }>(
      `/chat/sessions/${sessionId}/messages`,
      { method: 'POST', body: JSON.stringify({ content, language, farm_id }) }
    ),
  deleteChatSession: (sessionId: string) => apiFetch<void>(`/chat/sessions/${sessionId}`, { method: 'DELETE' }),

  // Tasks
  listTasks: () => apiFetch<FarmTaskItem[]>('/tasks'),
  createTask: (payload: { title: string; due_date?: string | null; notes?: string | null; farm_id?: string | null }) =>
    apiFetch<FarmTaskItem>('/tasks', { method: 'POST', body: JSON.stringify(payload) }),
  updateTask: (taskId: string, payload: Partial<{ title: string; completed: boolean; due_date: string | null }>) =>
    apiFetch<FarmTaskItem>(`/tasks/${taskId}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteTask: (taskId: string) => apiFetch<void>(`/tasks/${taskId}`, { method: 'DELETE' }),

  // Resources & Feedback
  getResources: () => apiFetch<AgriculturalResources>('/resources', {}, false),
  submitFeedback: (payload: { feature: string; record_id?: string | null; rating?: number | null; comment?: string }) =>
    apiFetch<{ id: string }>('/feedback', { method: 'POST', body: JSON.stringify(payload) }),
};
