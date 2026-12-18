# Test plan and verification record

## Reproduce

Use Node.js 24 and npm 11 from the repository root. Run `npm run install-all` once. The tests supply their own database URI and JWT secret. The first MongoDB binary download can take several minutes. Permit access to the MongoDB download host or point `MONGOMS_SYSTEM_BINARY` at a compatible local mongod executable.

```sh
npm test
npm run lint
npm run build
npm test --prefix server
npm test --prefix client
```

The first command runs both suites. The final two run them separately. Jest starts a temporary mongod, registers two accounts and clears expenses between cases. It disconnects and stops mongod at teardown. Vitest uses jsdom. Component tests mock the API, while interceptor tests exercise the Axios instance with a local adapter. Neither suite requires a running Vite server.

## Results

Checked on macOS arm64 with Node 24.22.3 and npm 11.6.2. The automated run passed **27 tests**.

| Check | Coverage | Result |
| --- | --- | --- |
| Jest, Supertest and MongoDB | Registration, duplicate email, invalid inputs, login, profile, missing, expired and malformed tokens, owner isolation, CRUD, search, dates, sort, pagination, aggregates, zero budget, origin checks and error responses | 17 passed |
| Vitest and React Testing Library | Protected redirect, sign-in validation and submit, expense validation and save, list rendering, retry and empty state, token injection, 401 logout and stale response handling, demo isolation, totals and sorting | 10 passed |
| ESLint and Prettier | Both packages, including scripts and tests | Passed |
| Vite | Production bundle with lazy dashboard import | Passed |
| npm audit | Root, server and client lockfiles including development dependencies | Zero reported vulnerabilities at verification time |

The aggregation test inserts $0.10 and $0.20 of food, $12 of other spending, $8 in the preceding month and a separate user's expense. It asserts a current total of $12.30, two categories, 123% of a $10 budget, and the sequence `[0,0,0,0,8,12.3]`.

## Live checks

1. Cloned the local repository into a fresh directory using `git clone --no-local`. Ran `npm run install-all`, supplied an isolated running MongoDB URI and generated secret in the clone’s server environment, then ran `npm run dev`. The Vite proxy returned a successful health response.
2. Ran `npm run smoke` in a second terminal. It registered and logged in a random account, set a $10 budget, created a $12.75 lunch, checked filtered results, summary, category and month totals, deleted the expense and verified an empty ledger and zero total. All assertions passed. Use only a disposable database because the account remains.
3. Ran `npm run seed`. In headless Chromium, signed in with the printed demo credentials, checked the charts and recent items, reduced the budget to trigger a warning and added an expense. At 375 pixels wide, edited the item, searched for it, accepted deletion, reset filters, advanced a page, reloaded the protected page, signed out and registered a new account. Checked for horizontal overflow on the dashboard and expense list. The desktop viewport was 1360 × 850. The browser checks passed both through Vite and against the built client served by Express.
4. Verified the [live Render application](https://spendwise-yeswar.onrender.com/) against MongoDB Atlas in Chromium. Registered a synthetic account, set a $10 budget, added a $12.75 expense and checked the $2.75 warning. Signed out and back in, reloaded and verified persistence. Edited the record, searched, deleted it, disabled the budget, verified a zero total and signed out. A single empty test account remains.
5. Browser checks are separate from the 27 automated tests. Cross-browser testing remains outstanding.

## Browser preview

Tested the local static showcase and the [public Render demo](https://spendwise-yeswar.onrender.com/demo/) in Chromium at desktop and phone widths. Verified adding, editing, searching, deleting, paging, updating the budget and resetting the demo. The browser issued no fetch or XMLHttpRequest requests and left the token key empty. The sample ledger has two dedicated Vitest tests. The API tests run against MongoDB independently.

## Issues found and resolved

- The embedded desktop Node executable rejected native modules including bcrypt because of macOS code signing. Using the standard Node 24 runtime resolved the loading problem.
- The MongoDB driver generated empty client metadata under Jest, causing a missing driver handshake error. A comparison against normal Node isolated the runtime difference. Jest now starts with Node's VM modules flag for the driver's dynamic import. The experimental VM warning is expected. An interim older driver triggered audit findings, so the final project uses Mongoose 9 and an updated test database package. The server's glob and minimatch overrides address transitive development dependency advisories.
- The first redirect test encountered two top-level headings. The decorative account tagline no longer competes with the form heading. ESLint also caught an unrecognized browser global in a plain JavaScript module and irregular spaces in the decorative card.
- A mobile visual check caught a blank donut during the animation. Both charts now draw immediately. Loading the dashboard separately also removed the initial large-chunk build warning.
