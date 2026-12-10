# আজকে বাংলাদেশ

Bengali newspaper frontend based on the public routes and CMS workflows in the local `rmp` project. The frontend uses React, React Router, Vite, Tailwind CSS, Lucide and TipTap. It supports the same Django REST API and account flows.

## Local preview

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Without a configured tenant, the development server shows a labeled demo edition with sample copy and generated images. The demo makes no requests to the shared API and cannot submit CMS changes.

## Live API setup

Copy `.env.example` to `.env.local` or configure the equivalent environment variables on the hosting service.

| Setting | Value |
| --- | --- |
| `NEWS_API_BASE_URL` | The shared Django API origin. The existing backend URL is in the example. |
| `NEWS_TENANT_SLUG` | The confirmed active tenant slug for **আজকে বাংলাদেশ**. |
| `NEWS_SITE_ORIGIN` | The production frontend origin, used for canonical links and article share previews. |
| `NEWS_DEMO_MODE` | Defaults to demo in development when a slug is missing. Set to `true` for an explicit demo build or leave unset for live mode with a verified slug. |

The shared backend can resolve an unknown slug to its default publication. Verify that categories and articles belong to this publication before setting the slug. A blank slug disables live requests. Confirm the site's editor account and publish the client's contact and advertising details before launch.

Use `npm run build` to build `dist/` and `npm start` to preview the build. When deployed on Vercel, `vercel.json` serves deep links and invokes the article preview function to supply share metadata before React loads.

## Route map

| Area | Routes |
| --- | --- |
| News and categories | `/`, `/category/:slug`, `/news/:id`, `/article/:id` |
| News discovery | `/newstoday`, `/archive`, `/search`, `/archive-calendar` |
| Media and editions | `/photostory`, `/tube`, `/videos`, `/en`, `/print` |
| Publication information | `/about`, `/contact`, `/advertise`, `/privacy`, `/terms`, 404 |
| Admin access | `/admin`, `/admin/login`, `/admin/staff-signup`, `/admin/account`, `/admin/signup`, `/admin/verify-otp` |
| Editorial management | `/admin/dashboard`, `/admin/articles`, `/admin/articles/new`, `/admin/articles/pending`, `/admin/articles/:slug/edit`, `/admin/categories`, `/admin/editorial-board`, `/admin/users`, `/admin/ads`, `/admin/facebook` |
| Analytics | `/admin/analytics` and its `articles`, `categories`, `referrers` and `reporters` pages |

Public news, categories, advertising and editorial board data come from `/api/news/`. Admin sessions use `/api/accounts/`, and authenticated content tools use the existing `/api/news/` contracts. The configured publication is sent via `X-Tenant-Slug`.

## Newsroom workflow

Reporters see their own articles. Editors can switch between team articles and their own articles. Dashboard counts come from the authenticated article list. Returned articles use the article detail API to show the editor's feedback, and can be revised and submitted again. The previous pending URL redirects to the shared review list.

Staff access requests use `POST /api/accounts/staff/signup/`. Portal owners can list and approve requests in **দল ও অনুমতি** with the existing pending-staff endpoints. The account page uses name, email and role information available to the frontend. Desk chat, editable personal details, address, password change and press ID issuance need backend support.

The reporter UI sends articles to review. Django currently also supports direct publication of a reporter's own article through the existing article endpoint. If the portal requires publication exclusively by editors, enforce that rule in Django as well.

## Checks

```sh
npm test
npm run lint
npm run build
```

Demo images in `public/images/demo/` were made with the built-in ImageGen tool. The demo edition identifies the images as illustrative. The five-second video animates the generated river image.

Image prompts used for the preview

- Photorealistic editorial architectural photograph for a clearly marked demo Bengali newspaper, landscape 16:9. Bangladesh National Parliament (Jatiya Sangsad Bhaban) in Dhaka across the reflecting lake, authentic Louis Kahn concrete geometric shapes and openings, small Bangladesh flag, leafy shore, lavender blue dusk with warm pink horizon, restrained documentary color and high visual clarity. Wide composition with building centered. No people, no text, no watermark.
- Landscape 16:9 documentary sports photograph for a clearly marked Bengali newspaper demo. Two anonymous Bangladeshi cricket players practicing on bright grassy outdoor field, one batsman in green with red trim, a white wicket and a teammate, mid-action, soft daylight, authentic local cricket setting, editorial realism. No text, no logos, no watermark.
- Landscape 16:9 documentary photograph for a clearly marked Bengali newspaper demo. Morning neighborhood vegetable bazaar in Dhaka Bangladesh, abundant baskets of red tomatoes and vegetables in foreground and anonymous vendors softly visible, natural street light, vivid but realistic documentary colors. No signage text, no watermark.
- Landscape 16:9 documentary photograph for a clearly marked Bengali newspaper demo. Small traditional wooden boats with anonymous passengers in the blue-green river in rural Bangladesh, misty morning and low golden sun over lush green banks, natural documentary photography, wide composition, no text or watermark.
