# Webrigo Lead Generation Workspace

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0f766e,50:14b8a6,100:99f6e4&height=220&section=header&text=Lead%20Generation%20Workspace&fontSize=40&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Focused%20lead%20search%2C%20preview%2C%20dashboard%2C%20and%20CSV%20export.&descAlignY=58" alt="Lead Generation Workspace banner" />

<p>
  <img src="https://readme-typing-svg.demolab.com?font=Outfit&weight=600&size=24&pause=1200&color=0F766E&center=true&vCenter=true&width=820&lines=Generate+cleaner+business+lead+lists;Preview+before+final+generation;Save+runs+to+MongoDB+and+export+CSV;Built+with+Next.js%2C+MongoDB%2C+Apify%2C+and+Google+Auth" alt="Typing animation" />
</p>

<p>
  <a href="mailto:contact@webrigo.com">
    <img src="https://img.shields.io/badge/Email-Contact%20Us-0f766e?style=for-the-badge&logo=gmail&logoColor=white" alt="Email button" />
  </a>
  <a href="./app/contact/page.tsx">
    <img src="https://img.shields.io/badge/Project-Contact%20Page-0b1320?style=for-the-badge&logo=googlemessages&logoColor=white" alt="Project contact page" />
  </a>
  <a href="../../issues">
    <img src="https://img.shields.io/badge/Support-Report%20Issue-dc2626?style=for-the-badge&logo=github&logoColor=white" alt="Report issue button" />
  </a>
</p>

<p>
  <img src="https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js" alt="Next.js badge" />
  <img src="https://img.shields.io/badge/React-Latest-149eca?style=flat-square&logo=react&logoColor=white" alt="React badge" />
  <img src="https://img.shields.io/badge/MongoDB-Atlas-16a34a?style=flat-square&logo=mongodb&logoColor=white" alt="MongoDB badge" />
  <img src="https://img.shields.io/badge/Apify-Lead%20Source-f97316?style=flat-square&logo=apify&logoColor=white" alt="Apify badge" />
  <img src="https://img.shields.io/badge/Auth-Google-4285F4?style=flat-square&logo=google&logoColor=white" alt="Google auth badge" />
</p>

</div>

## Overview

This project is a focused lead generation workspace built with Next.js. It lets a signed-in user create a targeted lead search, preview a small batch first, generate a final list, store successful runs in MongoDB, and export results as CSV.

It now also includes an admin credit system:

- Admins can distribute credits to users
- `1 credit = 1 final generated lead`
- Users cannot generate more final leads than their remaining credits
- If a user has `0` credits left, final lead generation is blocked

The app is designed around one simple workflow:

1. Choose a target company type and location.
2. Generate a test preview.
3. Continue to a final lead batch.
4. Review saved runs in the dashboard.
5. Export clean contact data for follow-up.

## Highlights

- Structured lead request form with city, landmark, state, country, and postal code fields
- Validation for bad location input such as entering a country name in the state field
- Preview-first flow before final generation
- Admin panel for distributing user credits
- MongoDB-backed dashboard for saved lead runs
- CSV export for generated leads
- Google sign-in gate for protected actions
- Apify-powered business place discovery

## Screens At A Glance

| Page | Purpose |
| --- | --- |
| `/` | Landing page with product summary and quick actions |
| `/generate` | Main lead request flow |
| `/dashboard` | Review, filter, export, and delete saved runs |
| `/admin` | Assign credits and review per-user balances |
| `/about` | Lightweight product context |
| `/contact` | Contact screen and support entry point |
| `/signin` | Google sign-in page |

## Tech Stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- MongoDB
- Apify
- Hunter
- Google OAuth

## Local Setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Environment Variables

Create `.env.local` using the values from `.env.example`.

```env
APIFY_API_TOKEN=your_apify_token
APIFY_ACTOR_ID=compass~crawler-google-places
OPENROUTER_API_KEY=YOUR_API_KEY
OPENROUTER_MODEL=openai/gpt-4o-mini
OPENROUTER_SITE_URL=http://localhost:3000
OPENROUTER_APP_NAME=Lead Generation MVP
HUNTER_API_KEY=your_hunter_api_key
MONGODB_URI=mongodb://username:password@host1:27017,host2:27017,host3:27017/?authSource=admin&replicaSet=yourReplicaSet&ssl=true&retryWrites=true&w=majority
MONGODB_DB_NAME=leadgen
NEXT_PUBLIC_APP_URL=http://localhost:3000
AUTH_SECRET=replace_with_a_long_random_secret
GOOGLE_CLIENT_ID=your_google_oauth_client_id
GOOGLE_CLIENT_SECRET=your_google_oauth_client_secret
ALLOWED_GOOGLE_EMAILS=first@example.com,second@example.com
ADMIN_GOOGLE_EMAILS=admin@example.com
```

`ADMIN_GOOGLE_EMAILS` is optional. If you leave it empty, the app falls back to treating the emails in `ALLOWED_GOOGLE_EMAILS` as admins.

## Project Flow

```text
Generate request -> Preview leads -> Credit check -> Final lead batch -> Save to MongoDB -> Review in dashboard -> Export CSV
```

## Validation Notes

- `State` is optional and stays blank if the user leaves it blank.
- `Country` is required.
- Invalid mixes like `India` entered in both `state` and `country` are blocked.
- Lead counts are capped between `1` and `15`.
- Final lead generation is also capped by the user's remaining credits.

## Build

```bash
npm run build
npm start
```

## Repo Structure

```text
app/
  api/
  components/
  dashboard/
  generate/
lib/
server/
public/
```

## Contact

If you want help tailoring this workspace for a different lead workflow, use any of these:

- Email: [contact@webrigo.com](mailto:contact@webrigo.com)
- Contact page source: [app/contact/page.tsx](./app/contact/page.tsx)
- Issues: [Open a project issue](../../issues)

<div align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:99f6e4,50:14b8a6,100:0f172a&height=130&section=footer" alt="Footer wave" />
</div>
