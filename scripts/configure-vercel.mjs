// Usage: node scripts/configure-vercel.mjs https://your-public-fastapi-host
// Writes Vercel external rewrite to keep browser requests and refresh cookies same-origin.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const raw = process.argv[2];
if (!raw) {
  console.error('Pass your deployed HTTPS backend origin, without /api/v1.');
  process.exit(1);
}
let backend;
try {
  backend = new URL(raw);
  if (backend.protocol !== 'https:' || backend.username || backend.password || backend.search || backend.hash || (backend.pathname !== '/' && backend.pathname !== '/api/v1')) throw new Error();
  if (['localhost','127.0.0.1','0.0.0.0'].includes(backend.hostname)) throw new Error();
} catch {
  console.error('Enter the public HTTPS backend URL (not localhost, no secrets).');
  process.exit(1);
}
const target = fileURLToPath(new URL('../vercel.json',import.meta.url));
const existing = existsSync(target) ? JSON.parse(readFileSync(target,'utf8')) : {};
const rest = (existing.rewrites || []).filter(r => r.source !== '/api/:path*');
writeFileSync(target, JSON.stringify({...existing,framework:'vite',buildCommand:'npm run build',outputDirectory:'dist',rewrites:[{source:'/api/:path*',destination:backend.origin+'/api/:path*'},...rest]},null,2)+'\n');
console.log('Configured vercel.json for Kisan Co-Pilot. Set VITE_API_BASE_URL=/api/v1 in Vercel and deploy.');
