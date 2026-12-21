# Git publication preparation

The storefront now reads saleable products only from MongoDB, including sold-out inventory with purchasing disabled. Saved database/Cloudinary photos are used without substituting jewellery from another category. The demo catalogue, Unsplash product URLs, sample seed helper, unused stock-photo hero and eight raw stock-photo source downloads were removed. Missing product photos show an unavailable label. Old sample cart entries are removed; actual database cart entries remain.

Coupons also come only from MongoDB; the old hardcoded no-database discount fallback was removed. No real Atlas inventory, customer order, discount or Cloudinary asset was deleted by this cleanup. Approved homepage, boutique, contact and packaging artwork remains separate from product inventory.

Private `.env.local`, generated source images, build directories, local caches, screenshots/test artifacts and root screenshot helpers are excluded from Git. `.env.example` and `.env.local.example` contain blank credential fields. Exact configured credential/private-key scans of publishable source files passed.

The pre-existing obfuscated startup file `init` was removed. The old obfuscated ESLint configuration was replaced with the documented Next flat configuration; Next dev/build/start run directly. Git history was not rewritten.

Validation: 29 isolated localhost commerce/studio-access-x7p9/Gifting integration check groups pass, including database-only empty catalogue, missing retired sample product routes and old sample cart cleanup. These tests use a disposable MongoDB replica set and local SMTP, not Atlas records. Empty-catalogue desktop/mobile screenshots are under ignored `artifacts/commerce/database-only-catalogue-*.png`.

Database records do not travel with a Git push. Future environments need their private Atlas/Cloudinary/SMTP settings, and the app reads that database at request time. The last separate live Atlas check encountered a recurring TLS connection failure; publishing code does not resolve network access. No website deployment or domain purchase was performed.
