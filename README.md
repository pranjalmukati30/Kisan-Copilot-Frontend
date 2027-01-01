# Kisan-Copilot frontend

React 19, TypeScript, Vite 6, Tailwind CSS 4, vite-plugin-pwa. Uses the existing FastAPI backend. No backend, ML, database migration, OTP provider, or secret changes are required for this update.

## Replace the frontend safely

1. Stop Vite. Back up your current frontend and keep your existing frontend/.env.
2. Extract the included frontend folder into Kisan-Copilot, replacing the old frontend source. Restore .env if necessary.
3. For local development set `VITE_API_BASE_URL=/api/v1` in frontend/.env. Keep your other existing public settings. Vite proxies API requests to FastAPI on 127.0.0.1:8000.
4. With the backend running, inside frontend:

```powershell
npm ci
npm run dev
```

Desktop: http://localhost:5173. Phone Wi-Fi IP can be used for layout preview, but plain HTTP LAN addresses are not a secure context and cannot install the full PWA or use browser geolocation reliably.

## Test the production PWA on your phone

Recommended local method if you have Android USB debugging and Android platform-tools (adb):

```powershell
npm run build
npm run preview
```

Keep the preview server and FastAPI running. Connect your phone over USB, enable USB debugging, and approve the prompt. In a separate PowerShell with adb on your PATH:

```powershell
adb devices
adb reverse tcp:4173 tcp:4173
```

Open http://localhost:4173 **on the phone** in Chrome. Open the browser menu and choose Install app, or go to Settings → Install Kisan-Copilot App. Chrome controls when its install prompt is available; the app also offers instructions. If adb is unavailable, use Chrome desktop's chrome://inspect/#devices port forwarding to map device port 4173 to localhost:4173, following https://developer.chrome.com/docs/devtools/remote-debugging/local-server/.

For normal deployment, serve the frontend over trusted HTTPS. Ensure the API is also HTTPS, preferably using same-origin reverse proxy for /api/v1. Set VITE_API_BASE_URL at build time. Configure production backend cookie and CORS settings for the actual deployed origin. Never put server secrets in frontend env. Restart/rebuild after an env change.

If testing a previously cached version, close its installed app, uninstall the old test installation if applicable, then clear site data/service workers **only for this local test origin** in Chrome and reload. Clearing site data signs you out.

## Changes

- In-flow full-height application shell, larger header, bottom navigation aligned to viewport, safe-area support, independent content scroll, responsive controls.
- Chat stays in the available viewport with only messages scrolling. On shortened mobile viewports (such as an open keyboard), bottom navigation is hidden while chat is active; taps on composer controls no longer resize the layout.
- Shared authenticated avatar source for header, dashboard, welcome and profile. Fresh image fetch after uploads/removals even if API path is unchanged.
- Weather card redesigned using actual backend values; missing measurements display a dash.
- Animated welcome after successful login or registration, waving/bobbing Kisan robot, entrance and touch animations with reduced-motion support.
- PWA install event is captured as soon as the app loads; development service worker enabled, production cache keeps API calls network-only. Install UI provides an explanation on insecure HTTP LAN origins.
- Phone.Email still owns the real phone-number/OTP verification window. Its documented integration does not provide a standalone send/verify SMS API for a fully custom in-app form. We preserve the verified-user callback, transaction nonce and backend authentication contract; the app returns to its own welcome screen when verification (and registration if required) completes.

## Validation

```powershell
npm run lint
npm test
npm run build
```

Production manifest and service worker checked with Chromium DevTools protocol. Layout smoke tests used mock API responses at widths 320, 360, 393, 430 and 1280, including a shortened keyboard-like viewport. A real Android installation, live Phone.Email OTP, Supabase upload and Groq response still require testing on your device/backend.

## Farmer-first refinement (January 1, 2027)

- The original mascot’s forearm and hand move using the original image (no added hand emoji). Reduced-motion support remains.
- Startup and post-auth welcome transition automatically; verification/registration remains mandatory.
- Add/edit farm asks only basic name and land area; optional location via search or phone GPS, text-only village if missing, and optional advanced details. Coordinates are stored internally. A farm without coordinates uses clearly labelled saved-profile weather if available. Use actual local bigha conversion, never guess a universal factor.
- Updated browser tests used mock API responses; all 36 sampled route/width combinations had no main-content horizontal overflow. Five existing unit tests passed, TypeScript and production PWA build passed. Actual Android, real OTP/Groq/Supabase/weather/ML, voice and field research remain to be verified.

## Presentation MVP and deploying frontend (recommended same-origin proxy)

The latest frontend preserves the existing design. The robot is now one deformed continuous image. Crop recommendation starts empty and requires explicitly entered model inputs. Chat preserves the unsent question after an API error. Weather flags outdated data; irrigation checks fresh farm weather or uses actual explicitly entered data instead of inventing missing measurements, with limitations. The Simple Mode setting now enables a compact four-action dashboard shortcut row; the detailed pages remain accessible in either mode. Basic localization, location, disease file validation and delete confirmations added. Full translation, push notifications, offline writes, agronomic validation and automatic image compression are not part of this MVP.

Before replacing code, save your current frontend/.env. Start FastAPI and test locally with the relative /api/v1 base.

For a public frontend, the backend must be reachable over HTTPS as well. A public Vercel deployment cannot call your laptop's localhost or LAN IP.

1. Deploy FastAPI (with required ML artifacts, Supabase and Groq credentials configured). Verify the deployed public API and test ML cold start. Keep all secrets backend-only.
2. Configure backend production env: APP_ENV=production, DEBUG=false, COOKIE_SECURE=true, COOKIE_SAMESITE=lax, COOKIE_DOMAIN= (leave blank for host-only cookies), FRONTEND_URL=https://your-frontend-domain, CORS_ORIGINS=https://your-frontend-domain. Keep JWT/provider/database/storage values as before. If testing locally, use local development settings instead.
3. Inside frontend, run the following, replacing the example backend URL with the actual public backend URL:

    node scripts/configure-vercel.mjs https://your-public-backend.example

   This generates vercel.json with a same-origin /api proxy. The tool does not deploy or verify the backend; use a real HTTPS origin. Commit vercel.json (not .env). In Vercel set Root Directory to frontend, framework Vite, build command npm run build, output directory dist, environment VITE_API_BASE_URL=/api/v1. Set this before rebuilding. The same-origin proxy is intended to keep browser cookie/session requests on the frontend origin. Test OTP, refresh after reload, file upload, Groq chat and ML inference on the deployed domain; hosting limits/cold starts can affect these operations. Add the frontend domain to the Phone.Email configuration if the provider requires it.
4. Use normal HTTPS Chrome on Android to verify install prompt and location permission. Existing PWA test installs may need update/uninstall and reload.

### Presentation rehearsal

Use a test account and example data, not a real farm portrayed as having measured values. For the crop model only, an illustrative demo input can be manually entered: N=90, P=42, K=43, temperature=25, humidity=80, pH=6.5, seasonal rainfall=200. Explain that these are example model inputs, not measurements or reliable real farm advice. For irrigation select supported crop, actual stage and method; enter measured/explicit demo values or use fresh farm-local weather, and explain estimates. Prepare one permitted clear test leaf image, verify actual backend prediction, and confirm its uncertainty.

Suggested demo sequence: phone OTP → name/language/location → add farm → choose crop with sowing date → dashboard/current weather → AI farmer assistant → leaf screening → crop recommendation. Test live backend and mobile browser before presenting, and keep laptop localhost production preview as a backup if deployment/network is unavailable. Do not rely on fake API responses for a live demo.
