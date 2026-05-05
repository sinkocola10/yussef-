================================================================================
                    FRONTEND — README
          The User-Facing Web Applications
================================================================================

This folder contains the TWO websites of the banking platform.
Both are built with Next.js 14 (TypeScript + React).


FOLDER CONTENTS:
================================================================================

admin-dashboard/  (Admin Management Panel — for bank employees)
  ├── src/
  │   ├── app/                (Pages — each subfolder = one page)
  │   │   ├── page.tsx            (dashboard home page)
  │   │   ├── login/page.tsx      (admin login page)
  │   │   ├── users/page.tsx      (manage bank customers)
  │   │   ├── workers/page.tsx    (manage bank employees)
  │   │   ├── agencies/page.tsx   (manage bank agencies)
  │   │   ├── loans/page.tsx      (review loan applications)
  │   │   ├── cards/page.tsx      (manage bank cards)
  │   │   ├── transfers/page.tsx  (view all transfers)
  │   │   ├── transactions/page.tsx (view all transactions)
  │   │   ├── saving-plans/page.tsx (view all saving plans)
  │   │   ├── appointments/page.tsx (manage appointments)
  │   │   ├── branches/page.tsx   (manage bank branches)
  │   │   ├── services/page.tsx   (manage appointment services)
  │   │   ├── deposit/page.tsx    (manual deposit/withdraw)
  │   │   ├── logs/page.tsx       (audit logs)
  │   │   └── settings/page.tsx   (admin settings)
  │   ├── components/         (Reusable UI components)
  │   │   ├── auth/               (login components, auth guard)
  │   │   ├── dashboard/          (chart components)
  │   │   ├── layout/             (sidebar, header, theme)
  │   │   └── ui/                 (buttons, cards, tables, inputs)
  │   ├── contexts/           (React Contexts for global state)
  │   │   ├── AuthContext.tsx     (manages JWT token & user info)
  │   │   └── I18nContext.tsx     (manages language: English/French)
  │   ├── lib/                (Utility functions)
  │   │   ├── api.ts              (HTTP client — talks to the backend)
  │   │   ├── rbac.ts             (role-based access control logic)
  │   │   └── governorates.ts     (Tunisia governorate list)
  │   ├── locales/            (Translation files)
  │   │   ├── en.json             (English translations)
  │   │   └── fr.json             (French translations)
  │   └── data/               (Type definitions and mock data)
  ├── Dockerfile              (production Docker build)
  ├── Dockerfile.dev          (development Docker build)
  ├── docker-compose.yml      (standalone dev server config)
  ├── package.json            (JavaScript dependencies)
  └── next.config.ts          (Next.js configuration)

user-app/  (Customer Banking App — for regular bank users)
  ├── src/
  │   ├── app/                (Pages)
  │   │   ├── page.tsx            (dashboard home — account overview)
  │   │   ├── login/page.tsx      (user login page)
  │   │   ├── transfer/page.tsx   (send money to others)
  │   │   ├── transaction/page.tsx (view transaction history)
  │   │   ├── saving/page.tsx     (manage saving plans)
  │   │   ├── credit/page.tsx     (apply for loans)
  │   │   ├── cards/page.tsx      (view/manage bank cards)
  │   │   ├── appointment/page.tsx (book bank appointments)
  │   │   ├── trading/page.tsx    (AI chatbot page)
  │   │   ├── get-help/page.tsx   (help page)
  │   │   ├── support/page.tsx    (support page)
  │   │   └── settings/page.tsx   (profile settings)
  │   ├── components/         (Reusable UI components)
  │   │   ├── auth/               (login, auth guard)
  │   │   ├── dashboard/          (balance chart, cards widget, etc.)
  │   │   ├── transfer/           (transfer form, beneficiaries)
  │   │   ├── credit/             (loan catalog, application form)
  │   │   ├── saving/             (contributions chart)
  │   │   ├── appointment/        (calendar, booking form)
  │   │   ├── chat/               (chat bubble component)
  │   │   ├── trading/            (AI chatbot, market widgets)
  │   │   └── layout/             (sidebar, header, theme)
  │   ├── contexts/           (Global state)
  │   │   ├── AuthContext.tsx     (JWT token management)
  │   │   └── LanguageContext.tsx (English/French toggle)
  │   ├── lib/
  │   │   └── api.ts              (HTTP client to backend)
  │   └── translations/       (i18n text)
  │       ├── en.ts               (English)
  │       └── fr.ts               (French)
  ├── Dockerfile              (production build)
  ├── Dockerfile.dev          (development build)
  ├── docker-compose.yml      (standalone dev config)
  └── package.json            (dependencies)


KEY CONCEPTS:
================================================================================

1. PAGES (src/app/)
   In Next.js, each folder under src/app/ that contains a page.tsx file
   becomes a URL route. For example:
     src/app/login/page.tsx  →  http://localhost:4001/login
     src/app/transfer/page.tsx  →  http://localhost:4001/transfer

2. COMPONENTS (src/components/)
   Reusable pieces of UI. For example, the Sidebar component is used on
   every page, but defined once in components/layout/Sidebar.tsx.

3. CONTEXTS (src/contexts/)
   React Contexts provide "global variables" that any component can access.
   AuthContext.tsx is the most important — it stores the JWT token.

4. API CLIENT (src/lib/api.ts)
   This file defines ALL the functions that call the backend.
   It adds the JWT token to every request automatically.

5. HOW FRONTEND CONNECTS TO BACKEND:
   api.ts makes fetch() calls to "http://localhost:8000/..."
   Port 8000 = the Nginx Gateway, which routes to the right backend service.


WHAT TO READ FIRST:
================================================================================
  1. This README.txt
  2. user-app/src/app/login/page.tsx (see how a page looks)
  3. user-app/src/contexts/AuthContext.tsx (understand auth flow)
  4. user-app/src/lib/api.ts (understand how backend is called)
  5. user-app/src/app/page.tsx (the main dashboard)
================================================================================
