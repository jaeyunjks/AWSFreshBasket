# FreshBasket Harvest Box Builder

Node.js + Express + EJS application for the FreshBasket Harvest assignment.

## Project Structure

```text
freshbasket-harvest/
├── backend/        # Express app (server, routes, controllers, models, middleware, config)
├── frontend/       # EJS views + static assets (css/js/images)
├── database/       # SQL files (schema + seed)
├── .env.example
├── package.json
└── README.md
```

## Stack

- Node.js
- Express.js
- EJS templates
- Plain CSS + Vanilla JavaScript
- MySQL (local integration)
- Session-based demo login

## Local Setup

1. Create MySQL database:

```sql
CREATE DATABASE freshbasket_harvest;
```

2. Run schema:

```bash
mysql -u root -p freshbasket_harvest < database/schema.sql
```

3. Run seed data:

```bash
mysql -u root -p freshbasket_harvest < database/seed.sql
```

4. Configure environment variables:

Create `.env` from `.env.example` and set:

```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=freshbasket_harvest
DB_PORT=3306
SESSION_SECRET=your_session_secret
```

5. Install dependencies:

```bash
npm install
```

6. Start app:

```bash
npm start
```

7. Open:

```text
http://localhost:3000
```

Important:
- The app now expects all DB/session config from environment variables.
- `SESSION_SECRET`, `DB_HOST`, `DB_USER`, `DB_NAME`, and `DB_PORT` are required.
- `DB_PASSWORD` may be empty if your local MySQL account has no password.

## Demo Login Users

- Customer: `customer@email.com` / `customer`
- Admin: `admin@email.com` / `admin`

## Route Summary (Current)

### Public

- `GET /login`
- `POST /login`
- `GET /logout`
- `POST /logout`

### Customer (requires customer login)

- `GET /`
- `GET /builder`
- `POST /review`
- `GET /review`
- `POST /requests`
- `GET /success/:id`
- `GET /my-requests`
- `GET /requests/:id/edit`
- `POST /requests/:id/edit`
- `POST /requests/:id/cancel`

### Admin (protected)

- `GET /admin`
- `GET /admin/requests`
- `POST /admin/requests/:id/status`

## AWS Elastic Beanstalk Readiness

- Start command: `npm start`
- Server bind: `process.env.PORT || 3000`
- No hardcoded absolute local filesystem paths
- EJS views/static assets resolve via Express path joins
- `.env` file is optional in deployment; configure environment variables in AWS Elastic Beanstalk:
  - `PORT`
  - `DB_HOST`
  - `DB_USER`
  - `DB_PASSWORD`
  - `DB_NAME`
  - `DB_PORT`
  - `SESSION_SECRET`

## Manual Smoke Test Checklist

### Customer flow

- Login as customer (`customer@email.com` / `customer`)
- Open `/builder`
- Select produce + box size and continue to `/review`
- Submit request and confirm redirect to `/success/:id`
- Open `/my-requests` and verify request appears
- Modify a `Pending` request and confirm changes persist
- Cancel a `Pending` request and confirm status updates to `Cancelled`

### Admin flow

- Login as admin (`admin@email.com` / `admin`)
- Open `/admin` and verify dashboard metrics/recent requests/top produce load
- Open `/admin/requests`
- Filter requests by status (for example `Pending`)
- Update a request status using `/admin/requests/:id/status`
- Refresh and verify status persists

### Cross-role rule

- After admin moves a request from `Pending` to another status, confirm customer can no longer modify/cancel that request in `/my-requests`

## Notes

- UI design is preserved from integrated screens.
- This is a request-based prototype (no payments, registration, email sending, uploads, or product CRUD admin).
