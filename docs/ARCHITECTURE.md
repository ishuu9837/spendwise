# Architecture

## Two processes in development, one in production

```mermaid
flowchart LR
  A[React Router] --> B[Dashboard and Expenses]
  A --> C[AuthContext]
  B --> D[Axios]
  C --> D
  D --> E[Express routes]
  E --> F[Auth and validation middleware]
  F --> G[Controllers]
  G --> H[Services]
  H --> I[Mongoose]
  I --> J[(MongoDB)]
```

During development Vite serves the browser client and proxies API calls. In production Express serves the Vite output and the React entry point at each client route. Unknown API paths still receive JSON errors. The Express application is separate from its listener so Supertest can call it directly. Startup validates environment settings, opens the database and waits for indexes before accepting requests.

## Accounts and data ownership

| Collection | Data and indexes |
| --- | --- |
| users | Name, normalized unique email, bcrypt hash excluded from default queries, monthly budget defaulting to zero, timestamps |
| expenses | Indexed user reference, title, positive amount, category, UTC date, optional note and timestamps. Compound index on `{user:1,date:-1}` |

The client restores a saved token through `/auth/me`. The request interceptor uses the current token. The response interceptor clears it on a matching 401, so a delayed rejection cannot log out a newer session. A storage listener refreshes tabs after a session change.

The API uses a bcrypt cost of 12 and issues a signed HS256 token with the user ID as subject. The server validates the token, checks the subject format and loads the current user. Account responses explicitly select public fields. The user ID is never accepted in the expense input. Each read, update and delete includes the owner in the same MongoDB operation. Missing and inaccessible expenses both return 404.

## Request handling

Routes select middleware and handlers. Zod parses strict bodies and filters, checks dates and constrains sort keys. Business rules and aggregation pipelines live in services. Controllers translate outcomes into HTTP responses. Async failures reach a shared error handler. Helmet adds response headers, CORS checks the configured browser origin, an IP limiter protects credential endpoints, and Morgan logs method, status and duration without bodies, tokens or search terms. API responses disable caching.

The expense list escapes regex metacharacters in title searches and applies category and day bounds before counting and paging. The client resets the page when filters change. The loading hook ignores late responses after a query changes. Delete confirmation occurs before sending the request.

## Calendar and amount calculations

1. Store an expense day at midnight UTC. List filtering includes both boundary days.
2. For each statistic, match the authenticated ObjectId and a half-open date interval from the first UTC day through the start of the next interval.
3. Multiply each amount by 100 and round to integer cents before summation. Group by a constant for the summary, category for the donut, or MongoDB's UTC year-month string for the trend. Divide the sum by 100 for the API.
4. Fill missing monthly buckets chronologically in the service. The dashboard requests six months including the current one. Categories without spending are omitted.
5. Compute budget usage to two decimals. A zero budget yields null usage. The progress indicator caps at the limit while the text shows actual usage. The warning compares total directly to budget so rounding does not mask a small overrun.

See [limitations](../KNOWN_LIMITATIONS.md) for concurrency, scaling and security tradeoffs.
