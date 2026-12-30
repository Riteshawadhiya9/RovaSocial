# RovaSocial

RovaSocial is a responsive social media management prototype for RovaWare Technologies. The public homepage and sign-in/create-account pages lead to a private workspace with drafts, in-app scheduling, Cloudinary media uploads, and labeled demo screens. Social accounts are not connected and schedules never publish externally.

## Requirements

- Node.js 22.12+ and npm
- MongoDB Atlas database reachable from the backend host
- Cloudinary account for new uploads

## Configure

1. Run `npm install`.
2. Copy `.env.example` to `.env` in the project root. Fill `MONGODB_URI`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, and a strong `JWT_SECRET`. Keep `.env` private; it is ignored by Git.
3. In MongoDB Atlas, create a database user and allow the backend machine's IP address. Use the resulting connection URI as `MONGODB_URI`.
4. In Cloudinary, use the cloud name, API key, and API secret from the account dashboard. They are read only by Express.
5. Set `CLIENT_ORIGINS` to a comma-separated list of allowed frontend origins when using a host other than `http://localhost:5173` or `http://127.0.0.1:5173`. Set `PORT` if port 4000 is unavailable.
6. For Google sign-in, create a Google OAuth web client and set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_CALLBACK_URL` on the backend. For the default local setup, register `http://localhost:4000/api/auth/google/callback` as an authorized redirect URI and use that same URL for `GOOGLE_CALLBACK_URL`. Set the first `CLIENT_ORIGINS` entry to the frontend origin to receive the callback. Google sign-in is visibly unavailable until all three variables are present. Do not put the client secret in a `VITE_` variable.

The development Vite server proxies `/api` to `http://localhost:4000`. For a separately hosted frontend, set `VITE_API_URL` to the backend origin; do not put credentials in `VITE_` variables.

## Deployment preparation

The included `render.yaml` prepares one Node web service. Its build command runs `npm ci && npm run build`; in production Express serves the resulting `dist/` frontend and the `/api` routes from the same origin. The health check is `/api/health`. This is a configuration template only; no service has been created or deployed. A free Render instance can sleep when idle, so the first request may be slow. Choose a paid instance for a service that requires continuous availability.

After the service URL is assigned, set these **server-side** production variables in the hosting dashboard:

| Variable | Production value |
| --- | --- |
| `NODE_ENV` | `production` (provided by `render.yaml`) |
| `PORT` | The hosting platform supplies this; Express reads it automatically |
| `MONGODB_URI` | Production Atlas connection URI with database and an allowed network path |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `JWT_SECRET` | A unique secret of at least 32 characters; the Blueprint generates one |
| `CLIENT_ORIGINS` | Exact deployed frontend origin, for example `https://<assigned-host>` |
| `GOOGLE_CLIENT_ID` | Google web OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google web OAuth client secret |
| `GOOGLE_CALLBACK_URL` | `https://<assigned-host>/api/auth/google/callback` |

Register that **exact** `GOOGLE_CALLBACK_URL` as an authorized redirect URI in Google Cloud. With the single-service setup, the frontend origin and backend origin are the same. Keep `VITE_API_URL` unset. If you instead deploy the frontend separately, set `VITE_API_URL` to the backend HTTPS origin at **build time**, set `CLIENT_ORIGINS` to the frontend HTTPS origin, and register the backend's exact callback URI. Never put `GOOGLE_CLIENT_SECRET`, Cloudinary secrets, `JWT_SECRET`, or `MONGODB_URI` in a `VITE_` variable.

This project folder currently has no `.git` metadata or remote. A public GitHub repository named `Riteshawadhiya9/RovaSocial` exists but is empty; inspect it before connecting or publishing this folder. No commit, push, or deployment has been performed. Once reviewed, initialize Git in this folder, confirm `.env` and `dist/` stay ignored, commit the intended files, add the repository as `origin`, and push the reviewed branch. Then connect that repository to Render and provide the production variables above. The GitHub link exists already; the live link will be assigned by the host after deployment.

## Run

In separate terminals:

```bash
npm run dev:server
npm run dev
```

Open the Vite URL printed by `npm run dev`. `/` is public; `/auth/signin` and `/auth/signup` are public account pages. `/overview` and all other workspace routes require a session and return signed-out visitors to sign-in with their intended route preserved. `GET http://localhost:4000/api/health` returns `{"status":"ok"}` when the API is connected to MongoDB. The backend exits on missing required configuration or a failed database connection.

On the public homepage, **Start planning** opens sign-up for visitors and the composer for signed-in users. **Explore your workspace** opens sign-in for visitors and returns them to Overview, or opens Overview directly when signed in. The workspace logo and **Back to landing page** return to `/`; the Overview navigation item remains `/overview`.

Other commands: `npm run lint`, `npm run build`, `npm run preview`, `npm run start:server`.

## Data and limits

- Sign up or sign in under Account. Google OAuth is optional and uses a server-side authorization-code exchange with a one-time ticket. Post, media, and Overview API routes require a signed JWT. Records are scoped to their owner. The browser retains a session token in local storage; sign out on a shared machine.
- New drafts, schedules, and uploads are saved through the API. Scheduled timestamps use Asia/Kolkata for entry/display and UTC for storage. A due item stays scheduled in-app; no worker or social platform publisher runs.
- New JPEG, PNG, WebP, and GIF images up to 10 MB, and MP4/WebM videos up to 50 MB, upload through Express to Cloudinary. Media metadata is stored in MongoDB. Attached media cannot be deleted until removed from saved posts.
- Older browser drafts and IndexedDB files remain on the device. After signing in, Settings → **Import local data** uploads them and reports progress and per-item failures. Local copies are retained, including after a successful import. Repeat import is safe for items already confirmed by the server.
- Overview draft/schedule counts and recent posts come from the signed-in user's API data. Its sample engagement chart, sample Content records, inbox threads, analytics, and reference media are labeled demo data. Account cards do not represent live connections. The composer does not offer real publishing.
- The theme choice stays in browser storage. The Stitch reference exports are documented in [design/README.md](./design/README.md).
- Settings → **Profile photo** lets the signed-in user preview, upload, replace, or remove their avatar. JPG, PNG, and WebP files are accepted up to 5 MB. Express validates the file, uploads it to Cloudinary, and saves its secure URL and upload metadata on that user's MongoDB profile. The shell and Settings show the same avatar with initials as the fallback. Cloudinary credentials remain server-side.
- The bell opens a persistent, account-specific notification center. Successful post, media, and profile-photo changes create notifications; rejected requests do not. The panel supports mark as read, mark all as read, and dismiss. Notifications remain after refresh and sign-in. All notification actions require authentication and are scoped to the current user.

## Profile and notification API

All routes below require `Authorization: Bearer <token>`. Profile routes use the authenticated identity; clients cannot supply another user's ID.

| Route | Purpose |
| --- | --- |
| `GET /api/profile` | Read the current user's profile and photo metadata |
| `POST /api/profile/photo` | Upload or replace a photo using multipart field `file` |
| `DELETE /api/profile/photo` | Remove the current photo |
| `GET /api/notifications` | List recent notifications and unread count |
| `PATCH /api/notifications/:id/read` | Mark one owned notification as read |
| `POST /api/notifications/read-all` | Mark all owned notifications as read |
| `DELETE /api/notifications/:id` | Dismiss one owned notification |

## Remaining limitations

There is no social API integration, external publishing, scheduling worker, team roles, or server-side session revocation. Cloudinary secure URLs can be accessed by anyone who has the URL. Backend availability depends on MongoDB Atlas and Cloudinary access. The import keeps the original local data so users can review and remove it deliberately later.
