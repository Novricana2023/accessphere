# Production deployment (Inclusive Tourism)

This repository is a **static SPA + PWA**. There is **no FastAPI or Node server** in the repo. All vision, OCR, and sign-language inference runs **in the browser** via ONNX Runtime Web, Tesseract.js, and MediaPipe.

## Prerequisites

- Node.js 20+ (LTS recommended)
- npm 10+ (workspaces at repo root)

## Production build (local verification)

From the repository root:

```bash
npm install
npm run build:production
npm run preview -w @mara/web
```

`build:production` runs `npm run models` (downloads YOLOv8n ONNX, copies ORT/Tesseract/MediaPipe assets into `public/`) then `tsc` + `vite build`. Output: `apps/web/dist/`.

## Vercel

Import the GitHub repository and leave **Root Directory** empty. The root `vercel.json` already sets install, `npm run build:production`, and output `apps/web/dist`. Do not also set the root to `apps/web` — that second `vercel.json` is only for a project whose root is the web app, and using both causes the wrong output folder.

Node.js 20 or newer (see `engines` in the root `package.json`). The production build downloads the AI models, so the first deploy can take several minutes.

Environment variables are optional. The map and on-device tools deploy without them. Add these in Project → Settings → Environment Variables **before** the build if you want Google sign-in (Vite inlines `VITE_` values at build time):

- `VITE_GOOGLE_CLIENT_ID` — Web client ID from Google Cloud. Under Authorized JavaScript origins, add `https://<your-vercel-domain>` and `http://localhost:5173`.
- `VITE_OWNER_EMAILS` — comma-separated Google emails that should open the full institutional view, including navigation and facility records.
- `VITE_API_BASE_URL` — only if you later add an HTTPS API. Localhost is ignored in production.

After deploy, open `/`, `/map`, `/navigate`, `/read`, and `/settings`. Those paths are rewritten to `index.html`.

### Asset size

The deploy includes large static files (~100MB+): ONNX, WASM, tessdata. Vercel must run `npm run models` during build (included in `build:production`). Do not skip this step.

### HTTPS and camera/microphone

`getUserMedia` requires a **secure context**: HTTPS in production (or localhost in dev). Vercel provides HTTPS automatically.

## PWA after deploy

- Service worker (`sw.js`) precaches the app shell only.
- Models under `/models`, `/ort`, `/tesseract`, `/mediapipe` are fetched on demand and cached by the app’s model cache where supported.
- Install via browser “Install app” or the in-app banner when eligible.

## Sign language classifier weights

Hand tracking uses MediaPipe (`hand_landmarker.task`, downloaded by `npm run models`). **ASL/SASL/BSL ONNX classifiers are optional** and are not downloaded automatically. Place trained packs under `public/models/sign-language/` before build if you ship them.

## AGPL note

YOLOv8n weights are AGPL-3.0. See `public/models/manifest.json` and `public/models/README.md` before distributing a closed build.

## Checklist before go-live

- [ ] `npm run build:production` succeeds on CI or locally
- [ ] `npm run test -w @mara/web` passes
- [ ] Open production URL on HTTPS; test `/vision` camera permission
- [ ] Confirm `/models/yolov8n.onnx` returns 200 (Network tab)
- [ ] Confirm installable PWA (Chrome Application → Manifest)
