# TaskSync frontend

React + TypeScript task management client for the existing TaskSync Express API. Uses npm, Vite, Tailwind CSS, small custom UI components, Zustand, TanStack Query, Axios, React Hook Form, Zod, Socket.IO and Recharts.

## Run locally

1. Use Node.js 22+ (Node 24 is suitable). Start the existing backend with MongoDB and Redis on port 8000. Set backend CLIENT_URL=http://localhost:5173.
2. In this frontend directory run `npm install`, `cp .env.example .env`, then `npm run dev`.
3. Open http://localhost:5173. Register or sign in. No mock data is used.
4. Run `npm run format`, `npm run typecheck`, `npm run lint`, and `npm run build` before committing. Commit the generated package-lock.json.

## Features

- Authentication with memory-only access token, HttpOnly refresh cookie and protected routes.
- Task creation, listing, editing, deletion, completion/reopening, debounced search, status/priority/overdue filters, sorting and pagination.
- Socket.IO user-room events invalidate task and analytics queries; reconnect refreshes data.
- Overview and analytics pages with five statistics, completion rate, status and priority donut charts, seven-day completion bar chart and accessible data summaries.
- Responsive sidebar, mobile task cards, native modal dialogs, loading/error/empty states and toast messages.

## API contract

Base URL includes `/api`. Socket URL is the backend origin without `/api`. Auth register/login/refresh return `{success,message,data:{user,accessToken}}`; logout uses Bearer authentication. Task list returns `{data:{tasks,pagination}}`; task mutations use POST/PATCH/DELETE. Analytics GET `/analytics/tasks` returns `overview`, `priorityDistribution`, `weeklyCompletion`. Status and priority values are uppercase. Dates are ISO strings; weekly reporting is UTC. Backend must emit `task:created`, `task:updated`, `task:deleted` and accept handshake auth `{token}`.

## Deployment

Deploy the frontend directory to Vercel (Vite, output `dist`). Set VITE_API_URL and VITE_SOCKET_URL to the deployed backend HTTPS URLs. SPA rewrite is included. Configure backend CORS with the exact frontend origin and credentials enabled. Prefer same-site custom domains for refresh cookies; unrelated Vercel/Render domains may require backend SameSite=None; Secure and CSRF protection, and browser third-party cookie restrictions may still apply. Never put secrets in VITE variables.

## Manual verification checklist (not executed here)

- Register/login, reload to restore session, logout, expired token and revoked session.
- Create/edit/delete/reopen tasks; search, filters, pagination, invalid inputs and empty states.
- Compare analytics against actual tasks, including overdue and zero tasks.
- Open two clients, change a task, confirm both lists and charts refresh; verify separate users cannot see each other's data.
- Test widths 320, 375, 768, 1024 and 1440 pixels; verify sidebar, forms, charts, keyboard navigation and no horizontal overflow. Test on actual mobile browsers.
- Simulate network loss and reconnect. Refresh coordination is single-tab; simultaneous refresh in multiple tabs can conflict with backend token rotation. Initial refresh failure currently returns to login.

## Delivery limitations

Dependencies could not be downloaded in the authoring environment (npm registry DNS unavailable). No lockfile, compiled build, lint run, browser/device tests or live backend integration verification is claimed. Custom lightweight UI components replace shadcn-generated components; no additional UI generator is required. Run the commands above locally to verify and format with Prettier.
