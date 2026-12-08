# NovaNest Customer File System — Web App

A full-stack web version of the NovaNest Customer File Generation System,
built with React + Vite (frontend) and Express + Prisma (backend API).

## Project structure

```
webapp/
├── index.html                  # Vite HTML entry
├── vite.config.ts              # Vite config (dev proxy + build)
├── tailwind.config.js
├── postcss.config.js
├── tsconfig.json
├── netlify.toml                # Netlify deploy config
├── .env.example                # Copy → .env and fill in secrets
├── package.json
├── prisma/
│   └── schema.prisma           # Same schema as the desktop app
└── src/
    ├── api/                    # Express API server
    │   ├── index.js            # Entry point  (port 3001)
    │   ├── db.js               # Prisma singleton
    │   ├── middleware/
    │   │   └── auth.js         # JWT cookie middleware
    │   ├── routes/
    │   │   ├── auth.js         # POST /api/auth/login|logout, GET /api/auth/session
    │   │   ├── customers.js    # CRUD  /api/customers
    │   │   ├── documents.js    # POST  /api/documents/generate/:id  → PDF download
    │   │   ├── audit.js        # GET   /api/audit/logs
    │   │   └── users.js        # CRUD  /api/users
    │   └── pdf/
    │       ├── htmlBuilder.js  # All 5 form HTML builders (ported from desktop)
    │       └── logo.png        # Company logo embedded in PDFs
    └── client/                 # React frontend (compiled by Vite)
        ├── main.tsx
        ├── App.tsx             # BrowserRouter + routes
        ├── index.css
        ├── lib/
        │   ├── api.ts          # fetch() client — replaces window.electronAPI
        │   └── utils.ts
        ├── store/
        │   └── authStore.ts    # Zustand auth store
        ├── types/
        │   └── index.ts
        ├── components/
        │   ├── layout/         # AppLayout, Sidebar, TopBar
        │   └── ui/             # button, card, input, badge, dialog, …
        ├── pages/
        │   ├── auth/           # LoginPage
        │   ├── dashboard/      # DashboardPage
        │   ├── customers/      # CustomersPage
        │   ├── document-generator/  # DocumentGeneratorPage (4-step wizard)
        │   ├── template-management/ # TemplateManagementPage
        │   ├── generated-files/     # GeneratedFilesPage
        │   ├── audit-logs/     # AuditLogsPage
        │   └── settings/       # SettingsPage + user management
        └── assets/
            └── images/
                └── logo.png
```

## Getting started (local development)

```bash
cd webapp

# 1. Copy the example env file and fill in your Neon DATABASE_URL and JWT_SECRET
cp .env.example .env

# 2. Install dependencies
npm install

# 3. Generate the Prisma client
npm run db:generate

# 4. Run the API server and Vite dev server concurrently
npm run dev
```

The Vite dev server starts on **http://localhost:5173** and proxies all
`/api` requests to the Express server on **http://localhost:3001**.

## Deploying to Netlify (frontend)

1. Push the `webapp/` folder to a Git repository.
2. In Netlify, set **Base directory** to `webapp`, **Build command** to
   `npm run build`, and **Publish directory** to `webapp/dist`.
3. Deploy the Express API to a separate host (Render, Railway, Fly.io, etc.).
4. Update the `[[redirects]]` proxy rule in `netlify.toml` with your API URL.

## Notes

- **PDF generation** runs server-side via Puppeteer — you need a host that
  supports running headless Chromium (Render, Railway, Fly.io all support this).
- **DOCX generation** is not yet implemented in the web version. The button on
  the success screen shows a friendly message.
- The database is the **same Neon PostgreSQL** instance used by the desktop app,
  so both apps can run simultaneously sharing the same data.
- Authentication uses **HTTP-only cookies** (no localStorage) with the same
  JWT secret defined in `.env`.
