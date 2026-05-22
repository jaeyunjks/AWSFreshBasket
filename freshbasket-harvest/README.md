# FreshBasket Harvest Box Builder

Technical foundation for a Node.js + Express + EJS + MySQL-ready web app.

## Stack

- Node.js
- Express.js
- EJS templates
- Plain CSS
- Vanilla JavaScript
- MySQL-ready configuration (connection not enabled yet)

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Run the app:

   ```bash
   npm start
   ```

3. Open:

   ```text
   http://localhost:3000
   ```

## Environment Setup

Copy `.env.example` to `.env` when needed. This milestone does not require a real database connection.

## Implemented Placeholder Routes

### Customer

- `GET /`
- `GET /builder`
- `GET /review`
- `POST /requests`
- `GET /success/:id`
- `GET /my-requests`
- `GET /login` (placeholder for upcoming login/signup screen)

### Admin

- `GET /admin`
- `GET /admin/requests`
- `POST /admin/requests/:id/status`

## Notes

- Built for AWS Elastic Beanstalk compatibility.
- App listens on `process.env.PORT || 3000`.
- Includes 404 and basic error handler.
- Database schema/seed files are placeholders only in this milestone.
