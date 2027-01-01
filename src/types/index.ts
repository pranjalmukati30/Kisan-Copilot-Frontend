export type Language = 'en' | 'hi' | 'bho';

export type NavRoute =
  | 'dashboard'
  | 'chat'
  | 'detect'
  | 'crop-advisor'
  | 'weather'
  | 'farm'
  | 'irrigation'
  | 'soil'
  | 'alerts'
  | 'experts'
  | 'profile'
  | 'settings';

export type AreaUnit = 'acres' | 'hectares' | 'bigha';
export type FlowUnit = 'lph' | 'lpm' | 'lps';

export interface PublicConfig {
  app_name: string;
  phone_email_client_id: string;
  phone_email_script_url: string;
  max_upload_mb: number;
  weather_provider: string;
  weather_attribution: string;
  supported_languages: Language[];
}

export interface UserProfile {
  full_name: string;
  avatar_url: string | null;
  latitude: number | null;
  longitude: number | null;
  village_or_city: string | null;
  district: string | null;
  state: string | null;
  postal_code: string | null;
  country: string | null;
}

export interface AuthUser {
  id: string;
  phone_number: string;
  country_code: string | null;
  phone_verified: boolean;
  phone_verified_at: string | null;
  preferred_language: Language;
  active_farm_id: string | null;
  is_active: boolean;
  created_at: string;
  last_login_at: string | null;
  profile: UserProfile | null;
}

export interface FarmCrop {
  id: string;
  farm_id: string;
  crop: string;
  crop_catalog_id: string | null;
  sowing_date: string;
  growth_stage: string | null;
  expected_harvest_date: string | null;
  crop_area_acres: number | null;
  last_irrigation_date: string | null;
  notes: string | null;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Farm {
  id: string;
  user_id: string;
  name: string;
  location_label: string | null;
  lat: number | null;
  lon: number | null;
  area_value: number;
  area_unit: AreaUnit;
  area_acres: number;
  soil_type: string | null;
  irrigation_method: string | null;
  pump_flow_lph: number | null;
  is_default: boolean;
  is_active: boolean;
  crops: FarmCrop[];
  created_at: string;
  updated_at: string;
}

export interface CropCatalogItem {
  crop_id: string;
  display_name: string;
  recommendation_label: string | null;
  image_prefix: string | null;
  image_scope: string;
  image_action: string;
  image_field_validated: boolean;
}

export interface CropRecommendationResult {
  id: string;
  recommended_crop: string;
  model_score: number;
  top_recommendations: Array<{ crop: string; model_score: number }>;
  input_summary: Record<string, number>;
  model_version: string;
  note: string;
  created_at: string;
}

export interface VerifiedTreatment {
  id: string;
  crop: string;
  disease_key: string;
  symptoms_en: string;
  symptoms_hi: string;
  causes_en: string;
  causes_hi: string;
  prevention_en: string;
  prevention_hi: string;
  treatment_en: string;
  treatment_hi: string;
  dose_text: string;
  source_ref: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
}

export interface DiseaseReport {
  id: string;
  user_id: string;
  farm_crop_id: string | null;
  selected_crop: string | null;
  crop: string;
  status: 'review_required' | 'retake_required' | 'unsupported_crop' | 'crop_mismatch' | 'unavailable';
  predicted_label: string | null;
  condition: string | null;
  confidence: number | null;
  top3: Array<{ label: string; score: number }>;
  crop_mismatch: boolean;
  diagnosis_confirmed: boolean;
  reason: string | null;
  message_en: string;
  message_hi: string;
  note: string;
  model_version: string | null;
  latency_ms: number | null;
  image_endpoint: string;
  treatment: VerifiedTreatment | null;
  escalation: { name_en: string; name_hi: string; phone: string };
  created_at: string;
}

export interface WeatherData {
  source: string;
  attribution: string;
  timezone: string;
  latitude: number;
  longitude: number;
  fetched_at: string;
  from_cache: boolean;
  is_stale: boolean;
  current: {
    temp_c: number | null;
    humidity_pct: number | null;
    wind_kmh: number | null;
    precipitation_mm: number | null;
    rain_mm: number | null;
    weather_code: number | null;
    condition_en: string;
    condition_hi: string;
    icon: 'sun' | 'partly' | 'cloud' | 'rain';
    temp_max_c: number | null;
    temp_min_c: number | null;
    uv_index_max: number | null;
    sunrise: string | null;
    sunset: string | null;
    et0_mm_today: number | null;
  };
  daily: Array<{
    date: string;
    weather_code: number | null;
    condition_en: string;
    condition_hi: string;
    icon: 'sun' | 'partly' | 'cloud' | 'rain';
    temp_max_c: number | null;
    temp_min_c: number | null;
    precipitation_mm: number | null;
    precipitation_prob_pct: number | null;
    wind_speed_max_kmh: number | null;
    uv_index_max: number | null;
    sunrise: string | null;
    sunset: string | null;
    et0_mm: number | null;
  }>;
  hourly: Array<{
    time: string;
    temp_c: number | null;
    humidity_pct: number | null;
    precip_prob_pct: number | null;
    precip_mm: number | null;
    wind_kmh: number | null;
    et0_mm: number | null;
    soil_temp_c: number | null;
    soil_moisture: number | null;
  }>;
  advisories?: Array<{
    type: string;
    severity: string;
    title_en: string;
    title_hi: string;
    message_en: string;
    message_hi: string;
    source_kind: string;
    dedupe_key: string;
  }>;
}

export interface AlertItem {
  id: string;
  farm_id: string | null;
  type: string;
  severity: 'low' | 'medium' | 'high';
  title_en: string;
  title_hi: string;
  message_en: string;
  message_hi: string;
  source_kind: string;
  is_read: boolean;
  is_resolved: boolean;
  created_at: string;
}

export interface FarmTaskItem {
  id: string;
  farm_id: string | null;
  farm_crop_id: string | null;
  title: string;
  notes: string | null;
  due_date: string | null;
  completed: boolean;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ChatSessionItem {
  id: string;
  farm_id: string | null;
  title: string;
  language: Language;
  created_at: string;
  updated_at: string;
}

export interface ChatMessageItem {
  id: string;
  session_id: string;
  role: 'user' | 'assistant';
  content: string;
  citations_json: Array<{ doc_title: string; source_url: string; section?: string | null }> | null;
  rag_used: boolean;
  model_used: string | null;
  lang: Language;
  created_at: string;
}

export interface SoilTestItem {
  id: string;
  farm_id: string | null;
  crop: string | null;
  growth_stage: string | null;
  n: number;
  p: number;
  k: number;
  ph: number;
  temperature: number | null;
  humidity: number | null;
  rainfall: number | null;
  units_note: string | null;
  test_date: string | null;
  created_at: string;
}

export interface LocationResult {
  label: string;
  village_or_city?: string | null;
  district?: string | null;
  state?: string | null;
  postal_code?: string | null;
  country?: string | null;
  latitude: number;
  longitude: number;
}

export interface DashboardData {
  farmer_name: string;
  preferred_language: Language;
  total_farms: number;
  weather_location_label?: string | null;
  active_farm: {
    id: string;
    name: string;
    location_label: string | null;
    lat: number | null;
    lon: number | null;
    area_acres: number;
    area_value: number;
    area_unit: string;
    soil_type: string | null;
    irrigation_method: string | null;
    active_crops_count: number;
  } | null;
  active_crops: Array<{
    id: string;
    crop: string;
    sowing_date: string;
    growth_stage: string | null;
    expected_harvest_date: string | null;
    last_irrigation_date: string | null;
    active: boolean;
  }>;
  weather: WeatherData | null;
  weather_advisories: Array<{
    type: string;
    severity: string;
    title_en: string;
    title_hi: string;
    message_en: string;
    message_hi: string;
    source_kind: string;
  }>;
  unread_alerts_count: number;
  recent_alerts: Array<{
    id: string;
    type: string;
    severity: string;
    title_en: string;
    title_hi: string;
    message_en: string;
    message_hi: string;
    source_kind: string;
    is_read: boolean;
  }>;
  upcoming_irrigation: {
    id: string;
    rec_date: string;
    timing_label: string;
    water_liters: number | null;
    pump_hours: number | null;
  } | null;
  pending_tasks: Array<{
    id: string;
    title: string;
    due_date: string | null;
    completed: boolean;
  }>;
  recent_disease_reports: Array<{
    id: string;
    crop: string;
    predicted_label: string | null;
    confidence: number | null;
    status: string;
    diagnosis_confirmed: boolean;
    created_at: string;
  }>;
  recent_crop_recommendations: Array<{
    id: string;
    recommended_crop: string;
    model_score: number;
    model_version: string;
    created_at: string;
  }>;
}

export interface AgriculturalResources {
  helpline: {
    name_en: string;
    name_hi: string;
    phone: string;
    hours: string;
    description_en: string;
    description_hi: string;
  };
  portals: Array<{
    id: string;
    title_en: string;
    title_hi: string;
    url: string;
    category: string;
    description_en: string;
    description_hi: string;
  }>;
  faqs: Array<{
    id: string;
    question_en: string;
    question_hi: string;
    answer_en: string;
    answer_hi: string;
  }>;
}

// Legacy compatibility types used by existing pure utility tests (farmLogic.test.ts)
export type AlertFilter = 'all' | 'high' | 'monitor' | 'resolved';
export interface CropProfile {
  id: string;
  name: string;
  nameHi: string;
  status: 'healthy' | 'monitor';
  healthScore: number;
  growthStage: string;
  growthStageHi: string;
  sowingDate: string;
  expectedHarvest: string;
  progressPercent: number;
  areaAcres: number;
  image: string;
  notes: string;
  notesHi: string;
}
export interface RiskAlertItem {
  id: string;
  title: string;
  titleHi: string;
  crop: string;
  cropHi: string;
  meta: string;
  metaHi: string;
  summary: string;
  summaryHi: string;
  priority: 'high' | 'monitor';
  status: 'active' | 'resolved';
  image: string;
  reasons: string[];
  reasonsHi: string[];
  suggestedAction: string;
  suggestedActionHi: string;
  flaggedAt: string;
}
