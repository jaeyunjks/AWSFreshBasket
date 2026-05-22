# FreshBasket Harvest Box Builder — Product Requirements Document (PRD)

## 1. Product Overview

### Product Name
**FreshBasket Harvest Box Builder**

### Product Type
A cloud-deployed full-stack web application for building custom seasonal produce boxes.

### Product Summary
FreshBasket Harvest Box Builder is a premium web application for a Sydney-based local produce platform. It allows customers to build a custom seasonal harvest box by choosing a box size, selecting fresh produce items, reviewing their selection, and submitting a box request.

FreshBasket staff can view submitted harvest box requests through an admin interface and update each request through a simple fulfilment workflow.

The product is intentionally scoped as a **focused mini-system**, not a full ecommerce marketplace. The goal is to create a visually polished, technically simple, and AWS-compatible application that demonstrates database read/write functionality and end-to-end cloud architecture.

---

## 2. Assignment Context

This project is being built for **41001 Cloud Computing and Software as a Service — Assignment 3**.

The assignment requires a functional application deployed on AWS using services such as:

- AWS Elastic Beanstalk
- EC2
- Load Balancer
- Auto Scaling Group
- Custom AMI
- Custom key pair
- Custom VPC
- Public subnets in different Availability Zones
- EC2 security group
- RDS security group
- Amazon RDS MySQL Multi-AZ
- Email notifications

The application must demonstrate the full architecture path:

```text
User
↓
Load Balancer
↓
EC2 instance in Auto Scaling Group
↓
Application
↓
RDS MySQL
```

The app must read data from and write data to the RDS database.

---

## 3. Product Problem

FreshBasket is a small Sydney-based local produce startup. After increased visibility and expected traffic growth, FreshBasket needs a scalable and reliable online system that supports customer produce requests and internal fulfilment operations.

The product problem is:

> Customers need a simple and elegant way to create custom seasonal produce boxes, while FreshBasket staff need a lightweight operational interface to review and manage incoming box requests.

---

## 4. Product Goals

### Primary Goals

1. Allow customers to build a custom harvest box.
2. Allow customers to select a box size.
3. Allow customers to select multiple produce items.
4. Allow customers to submit a box request.
5. Store submitted requests in MySQL.
6. Allow admin staff to view submitted requests.
7. Allow admin staff to update request status.
8. Demonstrate database read/write connectivity for AWS marking.
9. Maintain a premium, portfolio-worthy visual identity.
10. Keep the implementation simple enough for reliable AWS Elastic Beanstalk deployment.

### Secondary Goals

1. Present the project as a mature mini-system, not a generic CRUD app.
2. Use strong product framing around seasonal local produce.
3. Keep the backend logic straightforward.
4. Avoid unnecessary technical risk before AWS deployment.
5. Make the system easy to explain in report, demo, and portfolio.

---

## 5. Non-Goals

This project will not include:

- User authentication
- Payment processing
- Real order payment/checkout
- Real delivery tracking
- External APIs
- AI recommendations
- Real-time websocket updates
- Multi-vendor account management
- Complex inventory forecasting
- Mobile native app
- Docker, unless absolutely required later

The app is a request-based prototype, not a production ecommerce system.

---

## 6. Target Users

## 6.1 Customer

The customer is a home cook who wants to request a custom seasonal produce box.

### Customer can:

- View the landing page
- Start building a harvest box
- Choose a box size
- Select produce items
- Review selected items
- Enter contact and delivery details
- Submit a harvest box request
- View submitted request statuses

---

## 6.2 Admin / FreshBasket Staff

The admin is a FreshBasket staff member responsible for monitoring and processing incoming box requests.

### Admin can:

- View an operational dashboard
- View submitted box requests
- Inspect request details
- Update request status
- Monitor fulfilment progress

---

## 7. Core Product Flow

## 7.1 Customer Flow

```text
Landing Page
↓
Harvest Box Builder
↓
Review & Submit Request
↓
Request Success
↓
My Requests
```

### Customer Flow Explanation

1. Customer opens the FreshBasket Harvest website.
2. Customer clicks **Start Building**.
3. Customer chooses a box size.
4. Customer selects produce items.
5. Customer reviews their harvest box.
6. Customer enters contact and delivery details.
7. Customer submits the box request.
8. Request is saved to MySQL.
9. Customer sees a success confirmation.
10. Customer can view their request status on the My Requests page.

---

## 7.2 Admin Flow

```text
Admin Dashboard
↓
Manage Box Requests
↓
View Request Details
↓
Update Request Status
```

### Admin Flow Explanation

1. Admin opens the admin dashboard.
2. Admin sees summary metrics and fulfilment status.
3. Admin opens the manage requests page.
4. Admin reviews customer request details.
5. Admin updates request status.
6. Updated request status is saved to MySQL.
7. Updated status is visible to the customer.

---

## 7.3 System Data Flow

```text
Customer selects produce
↓
Customer submits request
↓
Express backend receives form data
↓
Request saved into MySQL
↓
Admin dashboard reads requests from MySQL
↓
Admin updates request status
↓
Updated status saved into MySQL
↓
Customer can view updated request
```

---

## 8. Screens and Routes

The application has **7 core screens**.

---

# Screen 1 — Landing Page

## Route

```text
GET /
```

## Purpose
Introduce FreshBasket Harvest and guide users into the harvest box builder flow.

## Main Content

- FreshBasket Harvest logo
- Navigation
- Hero section
- Product concept explanation
- CTA: Start Building
- Seasonal produce preview
- How it works section
- Trust/value section
- Footer

## Key Copy

### Headline
```text
Build your seasonal harvest box.
```

### Subtitle
```text
Curate a box of fresh local produce from trusted Sydney growers, selected for flavour, seasonality, and everyday cooking.
```

### Primary CTA
```text
Start Building
```

### Secondary CTA
```text
Explore Seasonal Picks
```

## Functional Requirements

- Clicking **Start Building** navigates to `/builder`.
- Page should visually communicate a premium boutique seasonal produce brand.
- Optional featured produce preview can read from seeded produce data.

---

# Screen 2 — Harvest Box Builder

## Route

```text
GET /builder
```

## Purpose
Allow customer to choose box size, select produce, and preview their harvest box.

## Main Content

- Top navigation
- Intro panel
- Box size selector
- Produce category filters
- Produce item grid
- Selected box preview panel
- Estimated total
- Continue button

## Functional Requirements

- Read produce items from `produce_items`.
- Display produce cards.
- Allow user to select multiple produce items.
- Allow user to remove selected produce items.
- Allow user to choose box size.
- Show estimated total.
- Continue to review page.

## Box Sizes

| Box Size | Description |
|---|---|
| Small | 4–5 items |
| Medium | 6–8 items |
| Family | 9–12 items |

## Produce Card Fields

- Image
- Name
- Category
- Price
- Unit
- Badge
- Stock status
- Add to Box button

---

# Screen 3 — Review & Submit Request

## Routes

```text
GET /review
POST /requests
```

## Purpose
Allow customer to review selected produce and submit request details.

## Main Content

- Selected box summary
- Selected produce items
- Estimated total
- Contact form
- Delivery suburb field
- Notes field
- Submit button

## Required Form Fields

| Field | Required | Type |
|---|---|---|
| customer_name | Yes | text |
| phone | Yes | text |
| suburb | Yes | text |
| box_size | Yes | hidden/select |
| selected_items | Yes | hidden/list |
| notes | No | textarea |

## Functional Requirements

On submit:

- Validate required fields.
- Create record in `box_requests`.
- Create selected item records in `box_request_items`.
- Set default request status to `Pending`.
- Redirect to `/success/:id`.

---

# Screen 4 — Request Success

## Route

```text
GET /success/:id
```

## Purpose
Confirm successful request submission.

## Main Content

- Success message
- Request summary
- Current status
- CTA to My Requests
- CTA to build another box

## Functional Requirements

- Read submitted request using request ID.
- Show request summary from database.
- Show status as `Pending`.
- Provide navigation to `/my-requests`.

---

# Screen 5 — My Requests

## Route

```text
GET /my-requests
```

## Purpose
Allow customers to view submitted harvest box requests.

## Main Content

- Request cards
- Box size
- Item count
- Selected produce thumbnails
- Delivery suburb
- Estimated total
- Status badge
- Date submitted

## Functional Requirements

- Read recent requests from `box_requests`.
- Join selected produce items through `box_request_items`.
- Show status for each request.
- Optional status filter tabs:
  - All
  - Pending
  - Confirmed
  - Preparing
  - Ready
  - Completed
  - Cancelled

---

# Screen 6 — Admin Dashboard

## Route

```text
GET /admin
```

## Purpose
Give FreshBasket staff an operational overview.

## Main Content

- Top admin navigation
- Operations summary
- Fulfilment pipeline
- Recent requests
- Produce readiness panel
- Popular produce list

## Dashboard Metrics

- Total Requests
- Pending Requests
- Preparing Boxes
- Completed Boxes

## Functional Requirements

- Count all requests.
- Count requests by status.
- Show recent requests.
- Show popular produce based on selected request items.
- Read all dashboard data from MySQL.

---

# Screen 7 — Manage Box Requests

## Routes

```text
GET /admin/requests
POST /admin/requests/:id/status
```

## Purpose
Allow admin staff to review and update harvest box requests.

## Main Content

- Request list/cards
- Status filter tabs
- Request detail panel
- Customer details
- Selected items
- Status update actions

## Status Options

```text
Pending
Confirmed
Preparing
Ready
Completed
Cancelled
```

## Functional Requirements

- Display all requests.
- Allow filtering by status.
- Display selected request detail.
- Allow admin to update status.
- Save updated status to MySQL.
- Updated status should appear on My Requests page.

---

## 9. Information Architecture

```text
/
├── /builder
├── /review
├── /requests
├── /success/:id
├── /my-requests
├── /admin
└── /admin/requests
```

---

## 10. Technical Stack

## Required Stack

```text
Node.js
Express.js
EJS templates
MySQL
Plain CSS
Vanilla JavaScript where needed
```

## Avoid

```text
React
Next.js
Vue
Angular
Docker
Payment APIs
Authentication
External APIs
Complex build tools
```

## Reasoning

This project should prioritise:

1. AWS Elastic Beanstalk compatibility
2. Deployment reliability
3. Simple database connectivity
4. Clear architecture evidence
5. Fast development

---

## 11. Project Folder Structure

```text
freshbasket-harvest/
├── server.js
├── package.json
├── .env.example
├── README.md
├── db/
│   ├── schema.sql
│   └── seed.sql
├── config/
│   └── db.js
├── routes/
│   ├── customerRoutes.js
│   └── adminRoutes.js
├── controllers/
│   ├── customerController.js
│   └── adminController.js
├── models/
│   ├── produceModel.js
│   ├── requestModel.js
│   └── dashboardModel.js
├── views/
│   ├── partials/
│   │   ├── header.ejs
│   │   ├── footer.ejs
│   │   └── adminNav.ejs
│   ├── landing.ejs
│   ├── builder.ejs
│   ├── review.ejs
│   ├── success.ejs
│   ├── my-requests.ejs
│   ├── admin-dashboard.ejs
│   └── admin-requests.ejs
└── public/
    ├── css/
    │   └── styles.css
    ├── js/
    │   └── builder.js
    └── images/
```

---

## 12. Database Design

## 12.1 Table: `produce_items`

Stores produce items that customers can select.

```sql
CREATE TABLE produce_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  category VARCHAR(50) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  unit VARCHAR(50) NOT NULL,
  description TEXT,
  image_url TEXT,
  badge VARCHAR(50),
  stock_status VARCHAR(50) DEFAULT 'Available',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 12.2 Table: `box_requests`

Stores submitted customer harvest box requests.

```sql
CREATE TABLE box_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_name VARCHAR(100) NOT NULL,
  phone VARCHAR(50) NOT NULL,
  suburb VARCHAR(100) NOT NULL,
  box_size VARCHAR(50) NOT NULL,
  notes TEXT,
  estimated_total DECIMAL(10,2) DEFAULT 0,
  status VARCHAR(50) DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 12.3 Table: `box_request_items`

Stores selected produce items for each request.

```sql
CREATE TABLE box_request_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  box_request_id INT NOT NULL,
  produce_item_id INT NOT NULL,
  quantity INT DEFAULT 1,
  item_price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (box_request_id) REFERENCES box_requests(id) ON DELETE CASCADE,
  FOREIGN KEY (produce_item_id) REFERENCES produce_items(id)
);
```

---

## 13. Seed Data

```sql
INSERT INTO produce_items
(name, category, price, unit, description, image_url, badge, stock_status)
VALUES
('Vine Tomatoes', 'Vegetables', 4.50, 'kg', 'Sweet vine-ripened tomatoes grown by local Sydney growers.', '/images/tomatoes.jpg', 'Seasonal', 'Available'),
('Hass Avocados', 'Fruits', 2.80, 'each', 'Creamy Hass avocados selected for everyday cooking.', '/images/avocados.jpg', 'Local Pick', 'Available'),
('Strawberries', 'Fruits', 6.20, 'box', 'Fresh strawberries with natural sweetness and bright flavour.', '/images/strawberries.jpg', 'Fresh Today', 'Limited'),
('Broccoli', 'Vegetables', 3.20, 'head', 'Crisp green broccoli from seasonal growers.', '/images/broccoli.jpg', 'In Stock', 'Available'),
('Carrots', 'Vegetables', 2.10, 'kg', 'Crunchy carrots perfect for cooking and snacking.', '/images/carrots.jpg', 'Local Pick', 'Available'),
('Butter Lettuce', 'Vegetables', 2.00, 'head', 'Soft butter lettuce with delicate leaves.', '/images/lettuce.jpg', 'Fresh Today', 'Available'),
('Basil Bunch', 'Herbs', 3.50, 'bunch', 'Aromatic basil bunch for sauces, salads and garnish.', '/images/basil.jpg', 'Seasonal', 'Available'),
('Free Range Eggs', 'Pantry', 7.20, 'dozen', 'Free range eggs from trusted local suppliers.', '/images/eggs.jpg', 'Limited Harvest', 'Limited');
```

---

## 14. Environment Variables

Create `.env.example`:

```env
PORT=3000

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=freshbasket_harvest
DB_PORT=3306
```

For AWS RDS:

```env
PORT=3000

DB_HOST=your-rds-endpoint.amazonaws.com
DB_USER=admin
DB_PASSWORD=your-rds-password
DB_NAME=freshbasket_harvest
DB_PORT=3306
```

---

## 15. Backend Routes

## Customer Routes

| Method | Route | Purpose |
|---|---|---|
| GET | `/` | Landing page |
| GET | `/builder` | Harvest box builder |
| GET | `/review` | Review selected box |
| POST | `/requests` | Create box request |
| GET | `/success/:id` | Success confirmation |
| GET | `/my-requests` | View submitted requests |

## Admin Routes

| Method | Route | Purpose |
|---|---|---|
| GET | `/admin` | Admin dashboard |
| GET | `/admin/requests` | Manage box requests |
| POST | `/admin/requests/:id/status` | Update request status |

---

## 16. Functional Requirements

## FR1 — Display Produce Items

The system must display produce items from MySQL on the builder page.

### Acceptance Criteria

- Produce items load from `produce_items`.
- Produce cards show image, name, price, unit, badge, and status.
- Empty state appears if no produce exists.

---

## FR2 — Select Produce Items

The system must allow users to select produce items.

### Acceptance Criteria

- User can add item to harvest box.
- Selected item appears in preview panel.
- Estimated total updates.
- User can remove selected item.

---

## FR3 — Choose Box Size

The system must allow users to select box size.

### Acceptance Criteria

- Options are Small, Medium, and Family.
- Medium is selected by default.
- Selected box size is saved with request.

---

## FR4 — Submit Box Request

The system must allow users to submit a request.

### Acceptance Criteria

- Required fields are validated.
- Request is inserted into `box_requests`.
- Selected items are inserted into `box_request_items`.
- Default status is `Pending`.
- User is redirected to success page.

---

## FR5 — View Success Page

The system must show request confirmation.

### Acceptance Criteria

- Success page loads request by ID.
- Shows box size, status, estimated total, and suburb.
- Provides navigation to My Requests.

---

## FR6 — View My Requests

The system must show submitted requests.

### Acceptance Criteria

- Recent requests load from MySQL.
- Each request shows status, item count, suburb, total, and date.
- Status badge is visually clear.

---

## FR7 — Admin Dashboard

The system must show operational metrics.

### Acceptance Criteria

- Shows total request count.
- Shows pending count.
- Shows preparing count.
- Shows completed count.
- Shows recent requests.
- Shows popular produce items.

---

## FR8 — Manage Request Status

The system must allow admin to update request status.

### Acceptance Criteria

- Admin can view all requests.
- Admin can update status.
- Updated status is saved to MySQL.
- Updated status appears on customer-facing My Requests page.

---

## 17. Non-Functional Requirements

## NFR1 — AWS Elastic Beanstalk Compatibility

The app must:

- Run with `npm start`
- Listen on `process.env.PORT || 3000`
- Use environment variables for database configuration
- Avoid hardcoded local database credentials
- Avoid complex build steps
- Be deployable as a simple Node.js app

---

## NFR2 — Reliability

The app should:

- Validate required form inputs
- Handle empty database states
- Handle database connection errors gracefully
- Avoid crashing from missing images or null data

---

## NFR3 — Maintainability

The code should:

- Use routes, controllers, and models
- Keep database logic separate from views
- Use reusable EJS partials
- Use clear naming
- Include comments only where helpful
- Include README setup instructions

---

## NFR4 — Visual Quality

The UI should:

- Match the FreshBasket Harvest design system
- Use premium brown-green vintage aesthetic
- Use warm cream backgrounds
- Use deep olive CTAs
- Use serif editorial headings
- Use tactile cards and soft shadows
- Feel portfolio-worthy

---

## 18. Visual Design System

## North Star

```text
Harvested Elegance
```

## Visual Style

Premium, vintage, organic, warm, editorial, calm, and expensive.

## Colours

| Purpose | Colour |
|---|---|
| Background | `#F6EFE3` |
| Surface | `#FFF8EC` |
| Primary Green | `#3F5F3B` |
| Dark Olive | `#263F29` |
| Walnut Brown | `#7A5A3A` |
| Espresso Text | `#2B2118` |
| Warm Taupe | `#746A5E` |
| Caramel Bronze | `#A47745` |
| Harvest Gold | `#C9A66B` |
| Soft Border | `#E2D3BC` |
| Clay Red | `#9C4A3D` |

## Typography

### Headings
Use an elegant serif style:

```text
Playfair Display / Cormorant Garamond / Literata
```

### Body
Use a clean sans-serif:

```text
Inter / Manrope / Nunito Sans
```

## Component Rules

- Buttons: olive green, rounded, tactile
- Cards: buttery cream, warm border, soft shadow
- Inputs: cream background, beige border, olive focus state
- Badges: warm pill style, muted colours
- Tables: avoid generic cold admin look; use warm operational cards where possible

---

## 19. AWS Deployment Requirements

## Required AWS Architecture

The deployed app must run through:

```text
Internet User
↓
Load Balancer
↓
Elastic Beanstalk Environment
↓
Auto Scaling Group EC2 Instances
↓
Node.js Express App
↓
RDS MySQL Multi-AZ
```

## AWS Services Required

- Elastic Beanstalk
- EC2
- Custom AMI
- Custom key pair
- Load Balancer
- Auto Scaling Group
- Custom VPC
- Two public subnets in different Availability Zones
- EC2 security group
- RDS security group
- RDS MySQL Multi-AZ
- Email notifications

## Learner Lab Constraint

Use:

```text
LabRole
LabInstanceProfile
```

Do not create custom IAM roles.

---

## 20. AWS Evidence Strategy

The app should support final evidence screenshots by demonstrating:

1. App is accessible through Elastic Beanstalk URL.
2. Produce items are read from RDS.
3. A customer can submit a harvest box request.
4. Request is written to RDS.
5. Admin dashboard reads submitted request from RDS.
6. Admin can update request status.
7. Status update persists in RDS.

Recommended demo flow:

```text
Open Elastic Beanstalk URL
↓
Open Harvest Box Builder
↓
Select Medium Box
↓
Add tomatoes, avocado, strawberries, lettuce
↓
Submit request
↓
Show success page
↓
Open Admin Dashboard
↓
Show new request appears
↓
Update request status
↓
Show updated status
```

---

## 21. Development Phases

## Phase 1 — Technical Setup

Goal:

- Create project structure
- Configure Express
- Configure EJS
- Configure static assets
- Create routes
- Create placeholder views
- Ensure app runs locally

No MySQL connection yet.

---

## Phase 2 — Static UI Implementation

Goal:

- Implement all 7 screens using mock data
- Match Stitch design direction
- Make navigation work
- Add CSS design system

---

## Phase 3 — Local MySQL Integration

Goal:

- Create database schema
- Seed produce items
- Load produce items from database
- Submit requests to database
- Read requests from database

---

## Phase 4 — Admin Functionality

Goal:

- Add dashboard metrics
- Add manage requests page
- Add status update functionality
- Validate read/write flow locally

---

## Phase 5 — AWS Readiness

Goal:

- Ensure environment variables work
- Ensure `npm start` works
- Ensure `process.env.PORT || 3000`
- Remove hardcoded local values
- Prepare app for Elastic Beanstalk

---

## Phase 6 — AWS Deployment

Goal:

- Deploy app to Elastic Beanstalk
- Connect app to RDS
- Validate end-to-end cloud flow
- Configure scaling and notifications

---

## Phase 7 — Report Evidence

Goal:

- Take required screenshots
- Document architecture
- Show app running and RDS read/write proof
- Prepare final combined PDF

---

## 22. Definition of Done

The project is complete when:

- App runs locally.
- All 7 screens exist.
- Produce items load from MySQL.
- Customer can submit harvest box request.
- Request is saved to MySQL.
- Success page shows request confirmation.
- My Requests page shows submitted requests.
- Admin dashboard shows request metrics.
- Admin can update request status.
- App runs on Elastic Beanstalk.
- App connects to AWS RDS MySQL.
- End-to-end read/write is proven.
- Required AWS screenshots are captured.
- Final report can be completed.

---

## 23. Immediate Next Step for Codex

Start with **technical setup only**.

Do not implement the final visual UI yet.
Do not connect MySQL yet.
Do not build AWS yet.

Set up the Express/EJS foundation so the uploaded Stitch HTML screen can be integrated cleanly later.
