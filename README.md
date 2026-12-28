 <!-- Title -->
 
<div align="center">
  <a href="https://github.com/Giogia/video-manager">
    <img alt="logo" src="https://user-images.githubusercontent.com/9254840/235371514-5a19d585-4da9-4435-977e-cee40c8abca7.png" height="96">
  </a>
  <h1> Video Manager </h1>
  <span> Sample web application designed to stream and organize in folders your video files </span>
</div>

<br/>

 <!-- Tech Stack -->

<div align="center">
 <img src="https://user-images.githubusercontent.com/9254840/232627617-74388095-b8bc-4c73-b550-eb2362778a10.png" height="22" align="top">
 <a href="https://www.typescriptlang.org/">Typescript</a> 
 &nbsp
 <img src="https://user-images.githubusercontent.com/9254840/232625281-cc50795e-e848-4a4b-bf43-56c7ece6ca18.png" height="24" align="top"> 
 <a href="https://graphql.org">GraphQL</a> 
</div>

<br/>
<br/> 

 <!-- Dev Environments -->

<div align="center">
 <a href="https://docs.docker.com/desktop/dev-environments/">
  <img src="https://github.com/Giogia/video-manager/assets/9254840/564bd950-a2a9-45a1-8fcf-2b07f92eb4da" height="48">
 </a>
</div>

<div align="center">
  <a href="https://open.docker.com/dashboard/dev-envs?url=https://github.com/Giogia/video-manager.git">Open in Docker Dev Environments</a> 
</div>

### Get Started

Clone git repository:
```bash
git clone https://github.com/Giogia/video-manager.git
```

<br/>

Then, install packages:

## Client

<div align="left">
  <b>Tech Stack:</b>
  &nbsp
  <img src="https://user-images.githubusercontent.com/9254840/236691098-41a20c83-ff5d-452e-bb39-49eb0db9bf9f.png" height="24" align="top">
  <a href="https://mui.com/">MUI</a>
  &nbsp
  <img src="https://user-images.githubusercontent.com/9254840/236691251-3cd72510-58d3-49b9-804c-073c2a86c96d.png" height="24" align="top">
  <a href="https://react.dev/">React</a>
  &nbsp
  <img src="https://user-images.githubusercontent.com/9254840/236691358-aa3f4d20-37d0-4e59-9c74-efb53a04fc87.png" height="24" align="top">
  <a href="https://relay.dev/">Relay</a>
</div>

<br/>

Move into package directory: 
```bash
cd video-manager-ui
```

### Installation

Install dependencies using [`Yarn`](https://yarnpkg.com/en/package/jest):
```bash
yarn install
```

### Usage

Start client:
```bash
yarn start
```
Then open http://localhost:3000 to see your app.

#### Storybook <img src="https://user-images.githubusercontent.com/9254840/235439558-81dbbafe-f269-41bf-bdb0-1d63099f7faf.png" align="top" height="20"/>

Explore client components: 
```bash
yarn storybook
```

#### Testing <img src="https://user-images.githubusercontent.com/9254840/235440034-650982d8-bd0d-466b-8bee-04027b81c0c2.png" align="center" height="20" /> <img src="https://user-images.githubusercontent.com/9254840/235439798-a784e1d8-69c9-4086-a73a-399e9149256b.png" align="center" height="24" />

Execute unit tests:
```bash
yarn test
```

Execute interaction tests using Storybook [`test runner`](https://storybook.js.org/docs/react/writing-tests/test-runner):
```bash
yarn test-components
```

Execute E2E Tests using [`Playwright`](https://playwright.dev/) runner tool:
```bash
yarn test-e2e
```

<br/>

## Server

<div align="left">
  <b>Tech Stack:</b>
  &nbsp
  <img src="https://user-images.githubusercontent.com/9254840/235509375-c35ae9ee-5fc5-474c-ab40-617bdc81e0a9.png" height="24" align="top">
  <a href="https://the-guild.dev/graphql/yoga-server">Yoga Server</a>
  &nbsp
  <img src="https://user-images.githubusercontent.com/9254840/232626853-a784deeb-069f-42d5-8d83-900ff705c8a1.png" height="24" align="top"> 
  <a href="https://typegraphql.com/">TypeGraphQL</a>
</div>
 
 <br/>

Move into package directory: 
```bash
cd video-manager-api
```

### Installation

Install dependencies using [`Yarn`](https://yarnpkg.com/en/package/jest):
```bash
yarn install
```

### Usage

Start Server:
```bash
yarn start
```
Then open http://localhost:4000 to interact with your server. 

#### GraphiQL

Visit `/graphql` to open the [`GraphiQL`](https://github.com/graphql/graphiql) editor.

#### Testing <img src="https://user-images.githubusercontent.com/9254840/235440034-650982d8-bd0d-466b-8bee-04027b81c0c2.png" align="center" height="20" /> 

Execute unit tests:
```bash
yarn test
```

<br/>

## Database

<div align="left">
  <b>Tech Stack:</b>
  &nbsp
  <img src="https://user-images.githubusercontent.com/9254840/235373041-37dd2269-49b9-4310-8fd3-b9ef66222bef.png" height="24" align="top">
  <a href="https://www.mongodb.com/">MongoDB</a>
  &nbsp-&nbsp
  <a href="https://www.mongodb.com/docs/drivers/node/current/fundamentals/gridfs/" />GridFS</a>
</div>

<br/>

Run a docker container:
```bash
docker run --name mongodb -d -p 27017:27017 mongo
```

### Connection

Use the following url to connect:
```bash
mongodb://localhost:27017
```

<br/>

## Live Demo Deployment ($0 Free Tier)

This project can be deployed completely free with **no credit card required** while keeping the existing tech stack intact:

| Layer | Recommended Service | Free Tier Limits |
| --- | --- | --- |
| **Frontend** (`video-manager-ui`) | [Vercel Hobby](https://vercel.com/) | $0, no card, 100 GB/mo bandwidth, SPA rewrites via `video-manager-ui/vercel.json` |
| **Backend** (`video-manager-api`) | [Render Free Web Service](https://render.com/) | $0, no card (pauses at limit instead of billing), 512 MB RAM, sleeps after 15 min idle (~50s cold start), 5 GB/mo egress |
| **Database + GridFS** | [MongoDB Atlas Free M0](https://www.mongodb.com/atlas) | $0 forever, no card, 512 MB storage, auto-pauses only after 30 days of zero connections |

### 1. Database — MongoDB Atlas Free M0
1. Create a free **M0** cluster at [cloud.mongodb.com](https://cloud.mongodb.com/).
2. Create a database user and add `0.0.0.0/0` under **Network Access** (Render free services use dynamic outbound IPs).
3. Copy your connection string (`mongodb+srv://...`).

### 2. Backend — Render Blueprint (Recommended)
1. In [render.com](https://render.com/), choose **New → Blueprint** and connect this repository. It reads [`render.yaml`](./render.yaml) automatically.
2. Fill in the two unsynced environment variables:
   - `MONGO_DB_URL`: your MongoDB Atlas `mongodb+srv://...` URI.
   - `CLIENT_URL`: your Vercel frontend URL (you can set this once step 3 finishes; comma-separated origins are supported).
3. Deploy and note the backend URL (e.g. `https://video-manager-api.onrender.com`).

#### Alternative: GCP Cloud Run
The same multi-stage [`video-manager-api/Dockerfile`](./video-manager-api/Dockerfile) works directly on Google Cloud Run (faster ~1–3s cold starts; note that standard Always Free requires a billing account, while eligible personal accounts can use Starter Tier):

```bash
gcloud run deploy video-manager-api \
  --source video-manager-api \
  --region europe-west1 \
  --allow-unauthenticated \
  --max-instances 1 \
  --memory 512Mi \
  --set-env-vars "NODE_ENV=production,MAX_FILE_SIZE_MB=10,MAX_STORAGE_MB=300,DEMO_TTL_MINUTES=90,DEMO_SEED=true,MONGO_DB_URL=<YOUR_ATLAS_URI>,CLIENT_URL=<YOUR_VERCEL_URL>"
```

### 3. Frontend — Vercel
1. Import this repository in [vercel.com](https://vercel.com/).
2. Set **Root Directory** to `video-manager-ui`.
3. Add the environment variable:
   - `REACT_APP_SERVER_URL`: your backend URL (without trailing slash).
4. Optional: set `REACT_APP_MAX_FILE_SIZE_MB` (defaults to `10` MB to match `MAX_FILE_SIZE_MB` on the API).
5. Deploy, then set `CLIENT_URL` on your backend to the resulting Vercel URL.

### Backend Demo Environment Variables

| Variable | Default (Local) | Demo Value (`render.yaml`) | Purpose |
| --- | --- | --- | --- |
| `PORT` | `4000` | *(assigned by host)* | HTTP listen port |
| `MONGO_DB_URL` | `mongodb://localhost:27017/video-manager` | Atlas `mongodb+srv://...` | MongoDB + GridFS connection URI |
| `CLIENT_URL` | *(allow `*`)* | `https://<app>.vercel.app` | Allowed CORS origin(s), comma-separated |
| `MAX_FILE_SIZE_MB` | `25` | `10` | Per-file upload cap enforced by server |
| `MAX_STORAGE_MB` | `300` | `300` | Total GridFS storage cap protecting Atlas M0 (512 MB) |
| `DEMO_TTL_MINUTES` | `0` *(disabled)* | `90` | Auto-expire visitor uploads/folders after N minutes |
| `DEMO_SEED` | `false` | `true` | Auto-seed sample MP4 videos when DB has no seeded items |

### Optional: Prevent MongoDB Atlas Auto-Pause
Add a repository secret named `API_HEALTH_URL` pointing to `https://<your-backend-url>/healthz`. The included [`.github/workflows/keep-alive.yml`](./.github/workflows/keep-alive.yml) workflow pings it weekly so your free M0 cluster never auto-pauses from inactivity.

