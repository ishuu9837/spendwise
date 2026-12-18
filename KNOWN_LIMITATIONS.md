# Known limitations

- One currency (USD) and UTC calendar days. Entries dated later in the current month count towards the monthly total. Budget settings apply across months without rollover or historical versions.
- Expense values are positive amounts with at most two decimal places. The database stores numbers and rounds each to cents for aggregation. Very large sums can exceed JavaScript safe integer precision. There are no refunds, recurring payments, bank sync or reconciliation.
- Passwords have a 72-byte bcrypt limit. No email verification, password recovery, refresh tokens or central session revocation. Sign-out removes the local token. An existing copy stays valid until the one-day expiry. Scripts running on the origin can access localStorage, so protect against XSS and serve over HTTPS.
- The full app uses MongoDB Atlas for persistent accounts. The separate public showcase at `/demo/` uses a sample ledger in browser memory. It has no account sign-in or persistence. The local demo uses a temporary MongoDB database. The seed and smoke scripts each create a separate account per run. Use them only on disposable databases.
- Title search scans matching users' records. Offset pagination can shift under concurrent edits. The dashboard makes independent requests that may briefly disagree during writes. Refresh after crossing midnight UTC.
- The auth limiter is per process and uses the connected IP. Configure trusted proxies narrowly and use shared rate-limit storage before scaling out. Health reports process liveness only.
- Automated tests cover the API and React components. Browser checks were performed separately. There is no committed cross-browser suite, CI pipeline, backup policy or load-test result.
