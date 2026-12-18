# SpendWise HTTP API

Development base URL is `http://localhost:4000/api`. The browser client uses the Vite proxy at `/api`. Send JSON bodies with `Content-Type: application/json`. Requests from browsers must match `CLIENT_ORIGIN`. The body limit is 16 KiB.

## Account

| Method and path | Access | JSON input | Returned data |
| --- | --- | --- | --- |
| GET /health | Public | None | 200 `{"success":true}` |
| POST /auth/register | Public | `{"name":"Alex","email":"alex@example.com","password":"example-only-853"}` | 201 session |
| POST /auth/login | Public | `{"email":"alex@example.com","password":"example-only-853"}` | 200 session |
| GET /auth/me | Bearer | None | 200 profile |
| PATCH /auth/budget | Bearer | `{"monthlyBudget":500}` | 200 updated profile |

A session looks like this. Profile endpoints return the inner user object directly.

```json
{
  "token": "<signed JWT>",
  "user": {
    "id": "674090a2c0c1db75874c4820",
    "name": "Alex",
    "email": "alex@example.com",
    "monthlyBudget": 0
  }
}
```

Send `Authorization: Bearer <token>` on all protected calls. A token lasts 24 hours. Registration and login share 30 attempts per IP per 15 minutes. Names are trimmed to a nonempty value of at most 80 characters. Emails must be valid, at most 254 characters, and are normalized to lowercase. Passwords require at least eight characters and at most 72 UTF-8 bytes. Amounts are JSON numbers in USD, at most 999999999 with up to two decimal places. A budget of zero disables tracking.

## Expenses

All expense endpoints require a bearer token. Example request with a token stored in the shell variable TOKEN follows.

```sh
curl -i http://localhost:4000/api/expenses \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"title":"Bus pass","amount":24.5,"category":"Transport","date":"2026-05-04","note":"Weekly"}'
```

A successful creation returns HTTP 201 and a record shaped like this example.

```json
{
  "_id": "674090a2c0c1db75874c4821",
  "user": "674090a2c0c1db75874c4820",
  "title": "Bus pass",
  "amount": 24.5,
  "category": "Transport",
  "date": "2026-05-04T00:00:00.000Z",
  "note": "Weekly",
  "createdAt": "2026-05-04T11:01:00.000Z",
  "updatedAt": "2026-05-04T11:01:00.000Z",
  "__v": 0
}
```

| Method and path | Behavior |
| --- | --- |
| POST /expenses | Create with the four required fields and optional note. Ownership comes from the JWT. |
| GET /expenses/:id | 200 with one record. IDs are 24 hexadecimal characters. |
| PUT /expenses/:id | Send the same writable fields as POST. For example, `{"title":"Bus pass","amount":25,"category":"Transport","date":"2026-05-04"}` returns the updated record with status 200 and clears the omitted note. |
| DELETE /expenses/:id | 200 `{"success":true}` |
| GET /expenses | 200 page of results with count, current page, limit and total pages. |

Titles are trimmed, required and at most 100 characters. Amount must be positive. Note is optional and at most 500 characters. Date must be a real day in YYYY-MM-DD, years 1000–9999. Category is one of Food, Transport, Housing, Utilities, Health, Entertainment, Shopping or Other. Unknown body fields are rejected.

Example list request and empty response follow. A nonempty `items` array contains records like the one above.

```http
GET /api/expenses?category=Food&from=2026-05-01&to=2026-05-31&search=coffee&sort=-amount&page=1&limit=10
Authorization: Bearer <token>
```

```json
{"items":[],"total":0,"page":1,"limit":10,"pages":0}
```

Omit unused filters. Dates are inclusive UTC days with from ≤ to. Search is a literal case-insensitive title substring of up to 100 characters. Sort by date, amount or title, adding a minus for descending order. Default is `-date`, with descending ID as a tiebreaker. Page starts at 1 and is capped at 100000. Limit defaults to 10 and ranges from 1 to 100.

## Statistics

Each endpoint requires a bearer token. These examples assume May 2026 is the current UTC month, a $500 budget and only the original bus pass.

| GET request | Example 200 JSON response |
| --- | --- |
| /stats/summary | `{"month":"2026-05","total":24.5,"budget":500,"percentUsed":4.9}` |
| /stats/by-category?month=2026-05 | `[{"category":"Transport","total":24.5}]` |
| /stats/monthly?months=2 | `[{"month":"2026-04","total":0},{"month":"2026-05","total":24.5}]` |

Percent is null when tracking is disabled and can exceed 100. Month defaults to the current month, formatted YYYY-MM. Categories with spending appear in descending total order. The monthly series spans 1–24 months, defaults to six, includes the current month and fills missing months with zeros.

## Errors

```json
{"success":false,"message":"Check your input","errors":[{"field":"password","message":"Maximum 72 bytes"}]}
```

The errors array is optional. HTTP 400 indicates malformed JSON or an invalid ID, 401 means invalid credentials or session, 403 means disallowed origin, 404 covers missing routes, missing records and records owned by someone else, 409 indicates an existing email, 413 or 415 indicates a body size or encoding problem, 422 indicates validation failure, 429 indicates throttling, and 500 indicates an unexpected error. Responses omit stack traces.
