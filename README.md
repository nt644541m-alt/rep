
  # Responsive Website for New Moms

  This is a code bundle for Responsive Website for New Moms. The original project is available at https://www.figma.com/design/N8gkinQVZ6X2NJPrKNAtYB/Responsive-Website-for-New-Moms.

## Running the code

Prerequisite: Install Node.js 18+ (it includes `node` and `npm`).

Run `npm install` to install the dependencies.

### Development (client + API)

Run `npm run dev` to start both the Vite client and the API server.

The API runs on `http://localhost:5174` and the client on `http://localhost:5173`.

### Production build

Run `npm run build` to build the frontend.

Run `npm run start` to serve the built site and the API from the same server.

### Configuration

Copy `.env.example` to `.env` if you want to override defaults like `PORT` or `DB_PATH`.

The SQLite database file is created at `data/app.db` by default.

### Project context for another bot

If you need a full explanation of the site's purpose, routes, features, roles, and data model, read `BOT_CONTEXT.md`.

### Admin panel

Set `ADMIN_TOKEN`, `ADMIN_USER`, and `ADMIN_PASSWORD` in `.env`, then open `/admin` and sign in with the admin login.

Optional: set `ADMIN_ALLOWED_IPS` (comma-separated) to restrict admin access by IP.

Admin tools include data export, advice editor, and activity logs.

### Backups

Automatic daily backups are saved in `data/backups`.
  
