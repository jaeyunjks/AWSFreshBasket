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

4. Configure environment:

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

## Demo Login Users

- Customer: `customer@email.com` / `customer`
- Admin: `admin@email.com` / `admin`

## Route Summary

### Public / Customer

- `GET /`
- `GET /login`
- `POST /login`
- `POST /logout`
- `GET /builder`
- `GET /review`
- `POST /requests`
- `GET /success/:id`
- `GET /my-requests`

### Admin (protected)

- `GET /admin`
- `GET /admin/requests`
- `POST /admin/requests/:id/status`

## Notes

- UI design is preserved from integrated screens.
- AWS deployment is intentionally out of scope for this milestone.
