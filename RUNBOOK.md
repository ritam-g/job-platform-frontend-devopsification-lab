# RUNBOOK

This repo is split into two independent Node.js projects:

- `job-platform-frontend-devopsification-lab` is the Next.js frontend.
- `job-platform-devopsification-lab` is the backend monorepo with the API gateway and six services.

The local contract is very port-sensitive. Keep the ports below unchanged unless you also update the hard-coded URLs in the code.

| Port | Service |
| --- | --- |
| 3000 | Frontend |
| 5000 | `api-gateway` |
| 5001 | `user-profile-service` |
| 5002 | `job-service` |
| 5003 | `application-service` |
| 5004 | `interview-service` |
| 5005 | `chat-service` |
| 5006 | `notification-service` |

## Important Caveats

- `job-platform-frontend-devopsification-lab/next.config.ts` does not define any `rewrites()` or proxy rules.
- `job-platform-frontend-devopsification-lab/utils/api.ts` prepends `NEXT_PUBLIC_API_URL` to every `apiFetch()` call.
- Some frontend files bypass `apiFetch()` and call hard-coded `/api/...` paths directly. Those calls do not honor `NEXT_PUBLIC_API_URL`.
- `job-platform-devopsification-lab/notification-service/index.js` has `consumeNotifications()` commented out, so the RabbitMQ consumer path is not active by default.
- `job-platform-devopsification-lab/application-service/src/routes/application.route.js` references `internalAuth` without importing it and references `createNotificationInternal`, which is not exported. Treat that route as broken until the code is fixed.

## Prerequisites

- Node.js 20 LTS is the safest baseline. The repo does not pin an `engines` field.
- MongoDB for `api-gateway`, `user-profile-service`, `chat-service`, and `notification-service`.
- MySQL for `job-service`, `application-service`, and `interview-service`.
- RabbitMQ if you want to exercise queue-based notification flows.
- Cloudinary credentials if you want the candidate profile upload flow to work.
- Google OAuth credentials if you want the Google login and calendar flows to work.
- Docker is optional. There is no `docker-compose.yml` or Dockerfile in either repo, so use Docker only if you provide the containers yourself.

## Backend Route Map

| Service | Port | Direct routes in that service | Gateway exposure |
| --- | --- | --- | --- |
| `api-gateway` | 5000 | `/health`, `/ready`, `/internal/emit`, `/api/user/*`, `/api/auth/*` | Client-facing entrypoint for auth, Google auth, and all proxy traffic |
| `user-profile-service` | 5001 | `/api/profile/*` | Proxied from `/api/user/profile/*` |
| `job-service` | 5002 | `/api/job/*`, `/api/job/saved/*` | Proxied from `/api/job/*` |
| `application-service` | 5003 | `/api/application/*`, `/api/application/internal/create` | Proxied from `/api/application/*`; internal route is currently broken |
| `interview-service` | 5004 | `/api/interview/*` | Proxied from `/api/interview/*` |
| `chat-service` | 5005 | `/api/chat/*`, `/api/internal/messages/*` | Proxied from `/api/chat/*` |
| `notification-service` | 5006 | `/api/notification/*`, `/api/internal/notifications/*` | Proxied from `/api/notification/*` |

## Environment Reference

Only the variables read by code are listed below. I also call out the ones that are missing from sample files or are stale/unused.

### Frontend

`job-platform-frontend-devopsification-lab/.env`

| Variable | Example value | Status / notes |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:5000/api` | Used by `utils/api.ts` for every `apiFetch()` call. The current repo sets it to `/api`, which only works if you add a proxy or rewrite layer. |
| `NEXT_PUBLIC_SOCKET_URL` | `http://localhost:5000` | Used by `utils/socket.ts` and should point at the gateway. |

Files not present in the frontend repo:

- `.env.local`
- `.env.example`

### `api-gateway`

`job-platform-devopsification-lab/api-gateway/.env`

| Variable | Example value | Status / notes |
| --- | --- | --- |
| `PORT` | `5000` | Gateway listen port. |
| `MONGODB_URI` | `mongodb://localhost:27017/job` | Required for the gateway user model and readiness check. |
| `ACCESS_TOKEN_SECRET` | `change-me-access` | Required for JWT verification. |
| `ACCESS_TOKEN_EXPIRY` | `1d` | Used when minting access tokens. |
| `REFRESH_TOKEN_SECRET` | `change-me-refresh` | Required for refresh-token verification. |
| `REFRESH_TOKEN_EXPIRY` | `7d` | Used when minting refresh tokens. |
| `FRONTEND_URL` | `http://localhost:3000` | Must match the frontend origin for CORS and Socket.IO CORS. The checked-in file currently points at an external IP, which is stale for local work. |
| `GOOGLE_CLIENT_ID` | `<google-client-id>` | Required for Google OAuth. Present in `default.env`, not always in `.env`. |
| `GOOGLE_CLIENT_SECRET` | `<google-client-secret>` | Required for Google OAuth. |
| `GOOGLE_REDIRECT_URI` | `http://localhost:5000/api/auth/google/callback` | Required for Google OAuth callback routing. |
| `CHAT_SERVICE_URL` | `http://localhost:5005` | Currently unused by `chatServiceClient.js`, which is hard-coded to localhost:5005. Keep it in sync anyway. |
| `NOTIFICATION_SERVICE_URL` | `http://localhost:5006` | Used by `notificationServiceClient.js`. |
| `INTERNAL_SERVICE_SECRET` | `change-me-shared-secret` | Used by gateway internal auth and internal service clients. |

Notes on stale or duplicate values in `api-gateway/default.env`:

- `INTERNAL_SECRET` is stale and unused. The code reads `INTERNAL_SERVICE_SECRET`.
- `FRONTEND_URL` is duplicated in the file.
- `CHAT_SERVICE_URL` is currently unused by code, because the chat client is hard-coded.

### `user-profile-service`

`job-platform-devopsification-lab/user-profile-service/.env.sample`

| Variable | Example value | Status / notes |
| --- | --- | --- |
| `PORT` | `5001` | Listen port. |
| `MONGODB_URI` | `mongodb://localhost:27017/job` | Required for profiles. |
| `CLOUDINARY_CLOUD_NAME` | `<cloud-name>` | Required for resume upload. |
| `CLOUDINARY_API_KEY` | `<cloudinary-key>` | Required for resume upload. |
| `CLOUDINARY_API_SECRET` | `<cloudinary-secret>` | Required for resume upload. |
| `FRONTEND_URL` | `http://localhost:3000` | Used by CORS in `app.js`. Missing from the sample file, but required by code. |

### `chat-service`

`job-platform-devopsification-lab/chat-service/default.env`

| Variable | Example value | Status / notes |
| --- | --- | --- |
| `PORT` | `5005` | Listen port. |
| `MONGODB_URI` | `mongodb://localhost:27017/job` | Required for messages. |
| `INTERNAL_SERVICE_SECRET` | `change-me-shared-secret` | Required for gateway-originated internal message calls. |
| `FRONTEND_URL` | `http://localhost:3000` | Used by CORS in `app.js`. The checked-in default file uses `5173`, which is stale for this frontend. |

Notes on stale names in `chat-service/default.env`:

- `MONGO_URI` is stale. The code reads `MONGODB_URI`.
- `INTERNAL_SECRET` is stale. The code reads `INTERNAL_SERVICE_SECRET`.

### `job-service`

`job-platform-devopsification-lab/job-service/.env.sample`

| Variable | Example value | Status / notes |
| --- | --- | --- |
| `PORT` | `5002` | Listen port. |
| `MYSQL_HOST` | `127.0.0.1` | Required for Sequelize. |
| `MYSQL_PORT` | `3306` | Read by code, but missing from the sample file. |
| `MYSQL_USERNAME` | `root` | Required for Sequelize. |
| `MYSQL_PASSWORD` | `password` | Required for Sequelize. |
| `MYSQL_DATABASE` | `job_platform` | Required for Sequelize. |
| `FRONTEND_URL` | `http://localhost:3000` | Used by CORS in `app.js`. Missing from the sample file, but required by code. |

### `application-service`

`job-platform-devopsification-lab/application-service/.env.sample`

| Variable | Example value | Status / notes |
| --- | --- | --- |
| `PORT` | `5003` | Listen port. |
| `MYSQL_HOST` | `127.0.0.1` | Required for Sequelize. |
| `MYSQL_PORT` | `3306` | Read by code, but missing from the sample file. |
| `MYSQL_USERNAME` | `root` | Required for Sequelize. |
| `MYSQL_PASSWORD` | `password` | Required for Sequelize. |
| `MYSQL_DATABASE` | `job_platform` | Required for Sequelize. |
| `RABBITMQ_URI` | `amqp://localhost:5672` | Used by the publish helper. The sample file uses `amqp://localhost`, which is incomplete for a normal local broker. |
| `FRONTEND_URL` | `http://localhost:3000` | Used by CORS in `app.js`. Missing from the sample file, but required by code. |

### `interview-service`

`job-platform-devopsification-lab/interview-service/.env.sample`

| Variable | Example value | Status / notes |
| --- | --- | --- |
| `PORT` | `5004` | Listen port. |
| `MYSQL_HOST` | `127.0.0.1` | Required for Sequelize. |
| `MYSQL_PORT` | `3306` | Read by code, but missing from the sample file. |
| `MYSQL_USERNAME` | `root` | Required for Sequelize. |
| `MYSQL_PASSWORD` | `password` | Required for Sequelize. |
| `MYSQL_DATABASE` | `job_platform` | Required for Sequelize. |
| `RABBITMQ_URI` | `amqp://localhost:5672` | Used by the publish helper. Missing from the sample file, but read by code. |
| `FRONTEND_URL` | `http://localhost:3000` | Used by CORS in `app.js`. Missing from the sample file, but required by code. |
| `API_GATEWAY_SERVICE` | `http://localhost:5000` | Used by interview calendar update/delete paths. Missing from the sample file, but read by code. |

### `notification-service`

`job-platform-devopsification-lab/notification-service/.env`

| Variable | Example value | Status / notes |
| --- | --- | --- |
| `PORT` | `5006` | Listen port. The checked-in `default.env` says `5003`, which is wrong. |
| `MONGODB_URI` | `mongodb://localhost:27017/job` | Required for notifications. The checked-in `default.env` uses `MONGO_URI`, which is wrong. |
| `INTERNAL_SERVICE_SECRET` | `change-me-shared-secret` | Required for internal gateway calls. |
| `FRONTEND_URL` | `http://localhost:3000` | Used by CORS in `app.js`. |
| `RABBITMQ_URI` | `amqp://localhost:5672` | Read by the queue consumer. The consumer is currently disabled in `index.js`, so this is optional unless you re-enable it. |
| `API_GATEWAY_URL` | `http://localhost:5000` | Used by `notifyGateway.js`. |
| `JWT_SECRET` | `unused-local-secret` | Present in the checked-in env file, but not read anywhere in the current code. |

## Startup Order

Before the first run, install dependencies in each folder once:

- `cd job-platform-frontend-devopsification-lab && npm install`
- `cd job-platform-devopsification-lab/user-profile-service && npm install`
- `cd job-platform-devopsification-lab/chat-service && npm install`
- `cd job-platform-devopsification-lab/job-service && npm install`
- `cd job-platform-devopsification-lab/application-service && npm install`
- `cd job-platform-devopsification-lab/interview-service && npm install`
- `cd job-platform-devopsification-lab/notification-service && npm install`
- `cd job-platform-devopsification-lab/api-gateway && npm install`

Then start services in this order:

1. MongoDB
2. MySQL
3. RabbitMQ
4. `user-profile-service`
5. `chat-service`
6. `job-service`
7. `application-service`
8. `interview-service`
9. `notification-service`
10. `api-gateway`
11. `job-platform-frontend-devopsification-lab`

Recommended commands:

| Order | Folder | Command | Port | Notes |
| --- | --- | --- | --- | --- |
| 4 | `job-platform-devopsification-lab/user-profile-service` | `npm run dev` | 5001 | Mongo-backed profile service. Needed for candidate profile and recruiter candidate views. |
| 5 | `job-platform-devopsification-lab/chat-service` | `npm run dev` | 5005 | Mongo-backed chat service. Gateway calls it directly for message storage. |
| 6 | `job-platform-devopsification-lab/job-service` | `npm run dev` | 5002 | MySQL-backed jobs service. |
| 7 | `job-platform-devopsification-lab/application-service` | `npm run dev` | 5003 | MySQL-backed applications service. RabbitMQ publish path is optional. |
| 8 | `job-platform-devopsification-lab/interview-service` | `npm run dev` | 5004 | MySQL-backed interviews service. RabbitMQ publish path is optional. |
| 9 | `job-platform-devopsification-lab/notification-service` | `npm run dev` | 5006 | Mongo-backed notifications service. Queue consumer is disabled by default. |
| 10 | `job-platform-devopsification-lab/api-gateway` | `npm run dev` | 5000 | Must come after the services it proxies to, so browser traffic does not hit dead upstreams. |
| 11 | `job-platform-frontend-devopsification-lab` | `npm run dev` | 3000 | Start last so the frontend immediately sees the gateway and socket server. |

Notes:

- `api-gateway` can boot before the other services, but proxy requests will fail until the upstreams are live. Starting it last makes debugging simpler.
- `application-service` and `interview-service` will attempt RabbitMQ connection on startup, but they catch failures and still continue. Queue-based notifications will not work unless RabbitMQ is reachable.
- `notification-service` does not call `consumeNotifications()` in the current code, so RabbitMQ-driven notification fanout is not active unless you re-enable that line.

## How To Verify Each Layer

### 1. Storage

MongoDB:

```bash
mongosh --eval "db.runCommand({ ping: 1 })"
```

MySQL:

```bash
mysql -h 127.0.0.1 -P 3306 -u root -p -e "SELECT 1"
```

RabbitMQ:

```bash
rabbitmq-diagnostics ping
```

If you are using Docker or a managed service instead of local binaries, replace the commands with the equivalent container or cloud checks.

### 2. Gateway

```bash
curl.exe http://localhost:5000/
curl.exe http://localhost:5000/health
curl.exe http://localhost:5000/ready
```

Expected behavior:

- `/` returns `Api-gateway is running`.
- `/health` returns a JSON `status: ok`.
- `/ready` returns `status: ready` only when MongoDB is connected and the access/refresh secrets are present.

### 3. Service Root Checks

These are simple liveness checks:

```bash
curl.exe http://localhost:5001/
curl.exe http://localhost:5002/
curl.exe http://localhost:5003/
curl.exe http://localhost:5004/
curl.exe http://localhost:5005/
curl.exe http://localhost:5006/
```

Expected text responses:

- `User-profile server is running`
- `Job server is running`
- `Application server is running`
- `Interview service is running`
- `Chat server is running`
- `Notification server is running`

### 4. Login Test

Use the gateway, not the microservice directly:

```bash
curl.exe -i -c cookies.txt http://localhost:5000/api/user/login -H "Content-Type: application/json" -d "{\"email\":\"candidate@example.com\",\"password\":\"password123\"}"
```

Then verify the authenticated session:

```bash
curl.exe -b cookies.txt http://localhost:5000/api/user/current-user
```

What to look for:

- The login response should set `accessToken` and `refreshToken` cookies.
- `GET /api/user/current-user` should return the user object.

For browser verification:

- Use `http://localhost:3000/login`.
- Prefer the email/password flow for local smoke testing.
- The Google login flow is currently fragile because the frontend uses hard-coded `/api/...` URLs and the success page asks for a route that the gateway does not expose.

### 5. Profile Test

Once logged in as a candidate:

- Open `http://localhost:3000/candidate/profile`.
- If the profile exists, the page should load data from `GET /api/user/profile/:id`.
- If the profile is missing, the modal on the dashboard should send the user to `candidate/profile/create`.

To create a profile, the frontend posts multipart form data to `POST /api/user/profile/`, which the gateway rewrites to `POST /api/profile/` on `user-profile-service`.

### 6. Job and Application Tests

Candidate job browse:

- Open `http://localhost:3000/jobs`.
- The page should call `GET /api/job/?...`.

Candidate apply:

- Open a job detail page and click Apply.
- The frontend posts to `POST /api/application/`.

Saved jobs:

- Open a job detail page and click Save Job.
- The frontend posts to `POST /api/job/saved`.

Recruiter job management:

- Open `http://localhost:3000/recruiter/jobs/manage`.
- The page should call `GET /api/job/employer/:id` and `GET /api/application/recruiter/job-counts`.

Recruiter applications:

- Open `http://localhost:3000/recruiter/jobs/:jobId/applications`.
- The page should call `GET /api/application/job/:jobId`.

### 7. Socket Test

The frontend mounts `SocketProvider`, `NotificationListener`, and `ChatListener` globally in `app/layout.tsx`.

What to verify:

- After a successful login, open the browser devtools console.
- You should see the socket connection log from `utils/socket.ts`.
- In the Network tab, you should see a Socket.IO connection to `http://localhost:5000/socket.io/...`.

Auth details:

- `utils/socket.ts` uses `withCredentials: true`.
- The gateway socket auth checks cookies first and then falls back to a bearer token in `socket.handshake.auth.token`.
- The current frontend does not pass a bearer token, so cookie-based auth is the path used locally.

## Frontend API Path Audit

`apiFetch()` always prepends `NEXT_PUBLIC_API_URL`, so the examples below assume `NEXT_PUBLIC_API_URL=http://localhost:5000/api`.

### Routes That Match The Gateway

| Frontend caller | Path used | Backend resolution | Status |
| --- | --- | --- | --- |
| `app/register/page.tsx` | `user/register` | `POST /api/user/register` -> gateway -> auth controller | OK |
| `app/login/page.tsx` | `user/login` | `POST /api/user/login` -> gateway -> auth controller | OK |
| `app/candidate/profile/page.tsx` | `user/profile/:id` | `GET /api/user/profile/:id` -> gateway proxy -> `user-profile-service` | OK |
| `app/candidate/profile/create/page.tsx` | `user/profile/` | `POST /api/user/profile/` -> gateway proxy -> `user-profile-service` | OK |
| `app/candidate/dashboard/page.tsx` | `user/profile/:id` | Same as above | OK |
| `app/candidate/dashboard/page.tsx` | `interview/candidate/:id` | `GET /api/interview/candidate/:id` -> gateway proxy -> `interview-service` | OK |
| `app/candidate/dashboard/page.tsx` | `job?limit=5` | `GET /api/job?limit=5` -> gateway proxy -> `job-service` | OK |
| `app/candidate/applications/page.tsx` | `application/candidate/:id` | `GET /api/application/candidate/:id` -> gateway proxy -> `application-service` | OK |
| `app/candidate/interviews/page.tsx` | `interview/candidate/:id?status=...` | `GET /api/interview/candidate/:id` -> gateway proxy -> `interview-service` | OK |
| `app/candidate/saved-jobs/page.tsx` | `job/saved/?page=...` | `GET /api/job/saved/` -> gateway proxy -> `job-service` | OK |
| `app/jobs/page.tsx` | `job/?query` | `GET /api/job/?...` -> gateway proxy -> `job-service` | OK |
| `app/jobs/[jobId]/page.tsx` | `job/:jobId` | `GET /api/job/:jobId` -> gateway proxy -> `job-service` | OK |
| `app/jobs/[jobId]/page.tsx` | `application/` | `POST /api/application/` -> gateway proxy -> `application-service` | OK |
| `app/jobs/[jobId]/page.tsx` | `job/saved` or `job/saved/:jobId` | `POST` and `DELETE` -> gateway proxy -> `job-service` | OK |
| `components/NavbarWrapper.tsx` | `chat/unreadCount` | `GET /api/chat/unreadCount` -> gateway proxy -> `chat-service` | OK |
| `hooks/useFetchNotifications.ts` | `notification/` | `GET /api/notification/` -> gateway proxy -> `notification-service` | OK |
| `components/NotificationBell.tsx` | `notification/:id/read` | `PUT /api/notification/:id/read` -> gateway proxy -> `notification-service` | OK |
| `app/notifications/page.tsx` | `notification/:id/read` | Same as above | OK |
| `app/recruiter/dashboard/page.tsx` | `interview/recruiter/upcoming/count` | `GET /api/interview/recruiter/upcoming/count` -> gateway proxy -> `interview-service` | OK |
| `components/recruiter/ActiveJobs.tsx` | `job/employer/:id?limit=5` | `GET /api/job/employer/:id` -> gateway proxy -> `job-service` | OK |
| `components/recruiter/UpcomingInterviews.tsx` | `interview/recruiter/upcoming?limit=5` | `GET /api/interview/recruiter/upcoming` -> gateway proxy -> `interview-service` | OK |
| `components/recruiter/RecentApplicants.tsx` | `application/recruiter/recent-applicants?limit=5` | `GET /api/application/recruiter/recent-applicants` -> gateway proxy -> `application-service` | OK |
| `app/recruiter/interviews/page.tsx` | `interview/recruiter/:id?status=...` | `GET /api/interview/recruiter/:id` -> gateway proxy -> `interview-service` | OK |
| `app/recruiter/interviews/page.tsx` | `interview/:id/status` | `PUT /api/interview/:id/status` -> gateway proxy -> `interview-service` | OK |
| `app/recruiter/interview/schedule/page.tsx` | `interview/` | `POST /api/interview/` -> gateway proxy -> `interview-service` | OK |
| `app/recruiter/jobs/page.tsx` | `job/` | `POST /api/job/` -> gateway proxy -> `job-service` | OK |
| `app/recruiter/jobs/page.tsx` | `job/:id` | `PUT/DELETE /api/job/:id` -> gateway proxy -> `job-service` | OK |
| `app/recruiter/jobs/manage/page.tsx` | `application/recruiter/job-counts` | `GET /api/application/recruiter/job-counts` -> gateway proxy -> `application-service` | OK |
| `app/recruiter/jobs/manage/page.tsx` | `job/:id` | `PUT/DELETE /api/job/:id` -> gateway proxy -> `job-service` | OK |
| `app/recruiter/jobs/[jobId]/applications/page.tsx` | `application/job/:jobId` | `GET /api/application/job/:jobId` -> gateway proxy -> `application-service` | OK |
| `app/recruiter/jobs/[jobId]/applications/page.tsx` | `application/:appId` | `PUT /api/application/:appId` -> gateway proxy -> `application-service` | OK |
| `app/recruiter/jobs/[jobId]/edit/page.tsx` | `job/:jobId` | `GET/PUT /api/job/:jobId` -> gateway proxy -> `job-service` | OK |

### Routes That Do Not Match Or Are Hard-Coded Wrong

| Frontend caller | Path used | Problem | Fix / note |
| --- | --- | --- | --- |
| `utils/api.ts` refresh fallback | `auth/refreshAccessToken` | Gateway exposes `POST /api/user/refreshToken`, not `/api/auth/refreshAccessToken`. | The 401 refresh path is wrong. |
| `app/candidate/saved-jobs/page.tsx` | `saved-jobs/:jobId` | No backend route exists for this path. | Should be `job/saved/:jobId`. |
| `app/recruiter/candidates/[candidateId]/page.tsx` | `/profile/:candidateId` | Missing `user/` prefix, and the leading slash produces a bad path when combined with `apiFetch()`. | Should be `user/profile/:candidateId`. |
| `hooks/useAuth.ts` | `/api/user/current-user` | Bypasses `apiFetch()` and there is no Next rewrite or API route in the frontend. | Works only if you add a proxy/rewrite layer. |
| `app/auth/success/page.tsx` | `/api/auth/getCurrentUser` | No gateway route exists with that name. | Should use `/api/user/current-user` or a gateway-aware helper. |
| `app/login/page.tsx` and `app/register/page.tsx` | `window.location.href = "/api/auth/google"` | Relative navigation hits the frontend origin, not the gateway, unless `/api/*` is proxied. | Use an absolute gateway URL or add a rewrite/proxy. |

### Socket Configuration Check

- `NEXT_PUBLIC_SOCKET_URL` should be `http://localhost:5000`.
- `utils/socket.ts` uses `io(socketUrl, { withCredentials: true, transports: ["websocket"] })`.
- The gateway socket handler accepts either an `accessToken` cookie or a bearer token in `socket.handshake.auth.token`.
- The current frontend does not pass a bearer token, so the cookie path is the one that matters locally.

## Common Errors And Fixes

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| `404` on most `apiFetch()` calls from the frontend | `NEXT_PUBLIC_API_URL=/api` with no Next rewrite/proxy | Set `NEXT_PUBLIC_API_URL` to `http://localhost:5000/api` for direct gateway access, or add a proxy layer. |
| `404` on `/api/user/current-user` after refresh | `useAuth.ts` calls a hard-coded frontend-relative path | Use a gateway-aware rewrite/proxy or avoid full-page refresh until the path is fixed. |
| `404` on Google login or Google success page | The frontend uses `/api/auth/google` and `/api/auth/getCurrentUser`, but only the first one exists on the gateway and only if it reaches the gateway. | Use the email/password login flow for local smoke tests. |
| `404` when deleting a saved job | Frontend uses `saved-jobs/:jobId` | Change the path to `job/saved/:jobId` in code if you are fixing the app. |
| `404` or `400` on recruiter candidate profile pages | Frontend calls `/profile/:id` instead of `/api/user/profile/:id` | Route the request through `user/profile/:id` or add a rewrite. |
| `ECONNREFUSED` to RabbitMQ | RabbitMQ is not running or the URI is wrong | Start RabbitMQ first, then restart the services that publish to it. |
| Queue-based notifications never show up | `notification-service/index.js` does not start `consumeNotifications()` | Re-enable `consumeNotifications()` if you want the async queue path. |
| `Forbidden: invalid internal secret` | `x-internal-secret` does not match `INTERNAL_SERVICE_SECRET` | Use one shared secret value across gateway, chat-service, and notification-service. |
| `Unauthorized: token missing` on Socket.IO | The access token cookie is not present or not sent | Log in through the gateway first, verify cookie persistence, and keep `withCredentials: true`. |
| Socket connection fails on localhost | `FRONTEND_URL` in the gateway does not match the frontend origin | Set `FRONTEND_URL=http://localhost:3000`. |
| Gateway `/ready` returns `not ready` | MongoDB or auth secrets are missing | Check `MONGODB_URI`, `ACCESS_TOKEN_SECRET`, and `REFRESH_TOKEN_SECRET`. |
| `application-service` fails immediately on startup | The route file references `internalAuth` and `createNotificationInternal` incorrectly | Fix the broken route before depending on that service. |
| `notification-service` starts but no async messages arrive | Consumer is disabled and/or `API_GATEWAY_URL` is missing | Enable the consumer and point it at the gateway. |

## Folder-By-Folder Map

Use this as the exact `cd` and start command order.

| Order | Folder | Command | Port | Purpose |
| --- | --- | --- | --- | --- |
| 1 | External service | Start MongoDB | 27017 | Required by gateway, user-profile, chat, and notification services. |
| 2 | External service | Start MySQL | 3306 | Required by job, application, and interview services. |
| 3 | External service | Start RabbitMQ | 5672 | Optional for basic smoke tests, required for queue-based flows. |
| 4 | `job-platform-devopsification-lab/user-profile-service` | `npm run dev` | 5001 | Candidate profile CRUD and resume upload. |
| 5 | `job-platform-devopsification-lab/chat-service` | `npm run dev` | 5005 | Chat message storage and unread count. |
| 6 | `job-platform-devopsification-lab/job-service` | `npm run dev` | 5002 | Job CRUD and saved jobs. |
| 7 | `job-platform-devopsification-lab/application-service` | `npm run dev` | 5003 | Job applications and recruiter applicant views. |
| 8 | `job-platform-devopsification-lab/interview-service` | `npm run dev` | 5004 | Interview scheduling and recruiter/candidate interview views. |
| 9 | `job-platform-devopsification-lab/notification-service` | `npm run dev` | 5006 | Notifications API and optional queue consumer. |
| 10 | `job-platform-devopsification-lab/api-gateway` | `npm run dev` | 5000 | Single client-facing REST and Socket.IO gateway. |
| 11 | `job-platform-frontend-devopsification-lab` | `npm run dev` | 3000 | Next.js frontend. |

### Suggested Smoke-Test Sequence

1. Confirm the storage services are reachable.
2. Start the backend services in the order above.
3. Open `http://localhost:5000/health` and `http://localhost:5000/ready`.
4. Log in through `http://localhost:3000/login`.
5. Confirm the browser console shows the Socket.IO connection from `SocketProvider`.
6. Open a protected page such as `/candidate/dashboard` or `/recruiter/dashboard`.
7. Verify the relevant list pages hit the gateway paths documented above.

If you are seeing only part of the app work, check the caveats section first. Most local failures in this repo come from missing proxy rules or from the handful of hard-coded paths that bypass `apiFetch()`.
