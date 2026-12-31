# PropDirect

PropDirect is a property marketplace for listing discovery, viewing requests and lease management. Owners and seekers can compare lease revisions, and the rent workflow records uploaded payment evidence for review.

## Architecture

Laravel 12 handles listings, viewing requests, leases and rent records. Inertia connects the Laravel routes to a React 18 frontend built with Vite. The PHP and JavaScript contract comparison code highlights wording changes and summarizes differences in financial terms between saved revisions.

## Run locally

Use PHP 8.2 or newer with PDO MySQL, Composer, Node.js and MySQL. Create a dedicated empty local database and configure its connection privately in `.env` before migrating.

```powershell
composer install
npm ci
Copy-Item .env.example .env
php artisan key:generate
# Set the connection for the dedicated local database in .env.
php artisan migrate
npm run build
php artisan serve --host=127.0.0.1
```

Open http://127.0.0.1:8000. Use fictional identities and documents for local work. Listing creation requires owner verification. Uploaded payment evidence requires review and the project does not process a transfer. Keep this checkout on loopback and review the historical admin defaults before operating any reachable instance.

[Official portfolio](https://kaungmyathtet.tech/)
