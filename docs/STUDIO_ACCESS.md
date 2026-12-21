# Studio portal URL

The owner portal is now `/studio-access-x7p9`, with login at `/studio-access-x7p9/login`. All dashboard links, product/coupon/order/review pages, forms, error recovery links and login/logout redirects use that base path. The old `/admin` page tree was removed and returns 404, including for authenticated visitors.

The backend endpoints remain under `/api/admin`. Proxy checks cover the new portal and the existing admin APIs. Only the login page and login API are public. Protected layouts still check the session independently, and individual data/mutation API handlers retain their existing authorization and origin checks. The session cookie, password verification and session validation are unchanged. Portal pages remain excluded from indexing.

`verify-studio-access.mjs` runs in the isolated commerce suite before the rest of the tests. It checks anonymous and invalid-session page redirects, product API GET/POST/PATCH/DELETE 401 responses, legacy-route 404s, real login and logout redirects, session-cookie attributes, authenticated API access, origin rejection and portal navigation links. It makes no changes to real Atlas records.
