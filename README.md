# আজকে বাংলাদেশ

Bengali newspaper frontend based on the public routes and CMS workflows in the local `rmp` project. The frontend uses React, React Router, Vite, Tailwind CSS, Lucide and TipTap. It supports the same Django REST API and account flows.

## Local preview

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open [localhost:3000](http://localhost:3000). The local configuration uses the publication’s Django API.

## Live API setup

Copy `.env.example` to `.env.local` or configure the equivalent environment variables on the hosting service.

| Setting | Value |
| --- | --- |
| `NEWS_API_BASE_URL` | The shared Django API origin. The existing backend URL is in the example. |
| `NEWS_TENANT_SLUG` | Use `ajkebangladesh` for **আজকে বাংলাদেশ**. |
| `NEWS_SITE_ORIGIN` | The production frontend origin, used for canonical links and article share previews. |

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
