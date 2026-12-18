# SpendWise

SpendWise is a personal expense tracker. Record a purchase, compare monthly totals, and see which categories account for the most spending. Each account has a private ledger and an optional monthly spending limit.

[**Open SpendWise**](https://spendwise-yeswar.onrender.com/) · [**Try without signing in**](https://spendwise-yeswar.onrender.com/demo/) · [API guide](docs/API.md) · [Verification results](docs/TESTING.md)

The [live app](https://spendwise-yeswar.onrender.com/) uses Express on Render and MongoDB Atlas. Register to save expenses across sessions. This is a portfolio project. Use sample transactions and a unique password.

The [no-login demo](https://spendwise-yeswar.onrender.com/demo/) runs in your browser with 42 fictional transactions. Try changing the budget or editing an expense. Refresh to reset the data.

![SpendWise dashboard with a monthly total, budget progress and category chart](docs/screenshots/dashboard.png)

## Features

- Register, sign in, resume a session and sign out.
- Add, edit and delete dated expenses with a title, category, amount and optional note. Confirm deletions before removing a record.
- Search titles, combine category and inclusive date filters, sort results and page through ten expenses at a time.
- See the current UTC month’s total, category donut chart, six-month bar chart and four most recent transactions.
- Set a recurring monthly limit. The progress bar changes color and shows the excess when spending passes the limit. Enter zero to disable tracking.

## How the pieces fit together

```text
Browser: React Router → pages and AuthContext → Axios
                                                 │ JSON at /api
Express: routes → authentication and Zod → controllers → services
                                                            │
MongoDB: users ←── expenses (user, date) ←────────────── Mongoose
```

The client uses React, Vite, Recharts, Lucide, DM Sans and plain CSS. The Node.js API uses Express, Mongoose, bcrypt, JWT, Zod, Helmet, CORS, Morgan, dotenv and express-rate-limit. Jest and Supertest test the API against mongodb-memory-server. Vitest, jsdom and React Testing Library test the UI. Both packages use ESLint and Prettier.

[Architecture and decisions](docs/ARCHITECTURE.md) · [HTTP API](docs/API.md) · [Test plan and results](docs/TESTING.md) · [Known limitations](KNOWN_LIMITATIONS.md)

## Quick start

Use Node.js 24 LTS with npm 11 and Git. Start in the repository root. The first installation requires internet access for npm packages and the MongoDB test binary. Allow ports 4000 and 5173 on your machine.

```sh
npm run install-all
npm run demo
```

Wait for the **Demo account** line in the terminal. Open [localhost:5173](http://localhost:5173) and sign in with the printed email and password. The demo creates 42 expenses across six UTC months and a $2,300 monthly limit. It uses a temporary local MongoDB process, a random signing secret and a new account each time. No database setup is needed. Stop both processes with Ctrl+C. Demo data disappears on exit.

## Persistent development setup

Stop the demo first. Install dependencies using the command above if you have not already done so. Run the following once on a fresh checkout in a POSIX shell. This creates **new** local configuration files. Preserve any existing private configuration.

```sh
cp server/.env.example server/.env
cp client/.env.example client/.env
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Paste the generated value after `JWT_SECRET=` in `server/.env`. Keep it private. Shell environment variables take precedence over dotenv. Choose a database.

- **Local MongoDB** — Start a MongoDB Community instance on port 27017. The example URI selects the spendwise database. For a local development instance with the MongoDB binaries installed, run `mkdir -p "$HOME/.spendwise-db"` then `mongod --bind_ip 127.0.0.1 --dbpath "$HOME/.spendwise-db"` in a separate terminal.
- **MongoDB Atlas** — Create a database user restricted to the intended database, allow the application's IP in Atlas and copy the Drivers connection string into `MONGO_URI`. Include the database name and URL-encode credentials, for example `mongodb+srv://USER:PASSWORD@CLUSTER/spendwise?retryWrites=true&w=majority`.

| File | Variable | Purpose |
| --- | --- | --- |
| server/.env | MONGO_URI | Required MongoDB connection string |
| server/.env | JWT_SECRET | Required random secret of at least 32 characters |
| server/.env | PORT | API port, default 4000 |
| server/.env | CLIENT_ORIGIN | Allowed browser origin, default http://localhost:5173 |
| server/.env | NODE_ENV | development by default, test or production |
| client/.env | VITE_API_URL | Browser API base URL, default /api. Never put secrets in Vite variables. |

```sh
npm run dev
```

Open [localhost:5173](http://localhost:5173) and register. Vite proxies `/api` to port 4000. If changing the API port, update the proxy target or set `VITE_API_URL` to the full API URL including `/api`. The server rejects invalid required settings at startup. If you use the seed script, run it in a separate terminal.

```sh
npm run seed
```

This creates a new demo account in the configured database and prints its credentials. It leaves existing data intact. Use a development database.

## Build and run

After configuring the persistent database, run these commands from the root. The example serves the built client and the API from one origin.

```sh
npm run build
NODE_ENV=production CLIENT_ORIGIN=http://localhost:4000 npm start
```

Visit [localhost:4000](http://localhost:4000). For a public deployment set the origin to the exact public HTTPS origin, supply secrets via the host and configure TLS. The Vite development server is unnecessary in production. The release needs `client/dist`, the server source and installed server runtime dependencies.

## Quality checks

```sh
npm test
npm run lint
npm run build
npm run format
```

Tests manage a separate MongoDB process and leave your configured database alone. Formatting rewrites source and tests. To validate a running **disposable** API on port 4000 use `npm run smoke`. It creates an account, checks an expense through all three stats endpoints and deletes the expense. The temporary account remains until database cleanup.

## API overview

All endpoints start with `/api`. Health, registration and login are public. Use a bearer token for profile, budget, expense and stats requests. See [request and response examples](docs/API.md).

| Group | Methods and paths |
| --- | --- |
| Health | GET /health |
| Account | POST /auth/register, POST /auth/login, GET /auth/me, PATCH /auth/budget |
| Expenses | GET and POST /expenses, GET, PUT and DELETE /expenses/:id |
| Analytics | GET /stats/summary, GET /stats/by-category, GET /stats/monthly |

## Screenshots

These screenshots come from the running MERN app with a disposable sample account.

| Sign in | Create an account |
| --- | --- |
| ![Sign in](docs/screenshots/login.png) | ![Registration](docs/screenshots/register.png) |
| **Filtered transactions** | **Edit a transaction** |
| ![Filtered expenses](docs/screenshots/expenses.png) | ![Editor](docs/screenshots/edit.png) |

[Dashboard](docs/screenshots/dashboard.png) · [Over-budget warning](docs/screenshots/budget.png) · [Mobile layout](docs/screenshots/mobile.png)

## Hosting

The `main` branch contains the full application. On a Node host with MongoDB access, set `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET` and `CLIENT_ORIGIN` as described above. Use the port provided by the host. The health endpoint is `/api/health`.

```sh
npm ci --prefix server --omit=dev
npm ci --prefix client --include=dev
npm run build
npm start
```

### Hosted sample and full application

The [Render demo](https://spendwise-yeswar.onrender.com/demo/) uses the same UI with a sample ledger held in browser memory. It uses hash routing and never contacts the account API or stores session tokens. The separate `showcase` branch contains a static build of this demo.

To serve both versions from one host, build the client as above, then run `npm run showcase` and use `npm run hosted` as the start command in place of `npm start`. Keep `NODE_ENV=production`. Render supplies the external URL and port. For another host, set `CLIENT_ORIGIN` explicitly.

| Configuration | Root page | /demo/ | /api/health |
| --- | --- | --- | --- |
| No MONGO_URI | Redirect to demo | Sample ledger | Reports showcase mode. Account endpoints return 503. |
| MONGO_URI and JWT_SECRET configured | Full application | Sample ledger | Reports success once the database has connected. |

A configured database connection that fails stops startup. The normal `npm start` command always requires a database and secret.

## AI Development Experience

TODO: write in your own words. Describe how you used the Code0 VS Code extension during development and what you verified independently. Record three to five actual activities in the [Code0 log](docs/CODE0_LOG.md).
