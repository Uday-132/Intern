# Finance Data Processing Backend

## 1. Project Overview
This project is a robust RESTful API backend built for a finance dashboard system demonstrating strong core backend skills: modeling, access control, routing, controller logic, error handling, and basic aggregations. It allows users to securely manage their financial records. The system utilizes a Role-Based Access Control (RBAC) model, ensuring that Viewers, Analysts, and Admins can only perform actions within their authorized scope.

## 2. Architecture Explanation
The application follows a standard modular Controller-Route-Service architecture using Node.js and Express.
- **Routing Layer** (`src/routes`): Defines RESTful API endpoints and connects them to controller logic.
- **Controller Layer** (`src/controllers`): Contains the business logic, input validation, and database operations.
- **Database Layer** (`src/lib` & `prisma`): Operates on SQLite via the Prisma ORM for type-safe database queries.
- **Middleware Layer** (`src/middlewares`): Handles request interception for Authentication (JWT), Role-Based Access Control, and Global Error Handling.

### Project Structure
```text
intern/
├── prisma/
│   ├── dev.db               # SQLite database
│   └── schema.prisma        # Database schema
├── src/
│   ├── controllers/         # Handles individual route logic
│   ├── lib/                 # Shared utilities (e.g., db.ts)
│   ├── middlewares/         # auth, rbac, errorHandler
│   ├── routes/              # API router definitions
│   ├── app.ts               # Express configuration
│   └── server.ts            # Server entry execution point
├── .env                     # Secrets
├── package.json
└── tsconfig.json
```

## 3. API Base URL
When running locally, the base URL for the API is:
`http://localhost:3000`

## Tech Stack
- **Node.js + Express**: Main web framework.
- **TypeScript**: Static typing for robustness.
- **Prisma + SQLite**: ORM and persistent storage.
- **Zod**: Runtime data validation of request bodies and queries.
- **JWT + bcrypt**: Authentication and user management.

## Setup Instructions
1. **Install dependencies**
   ```bash
   npm install
   ```
2. **Setup the Database**
   Initialize the SQLite database with the Prisma schema.
   ```bash
   npx prisma db push
   npx prisma generate
   ```
3. **Start the Server (Development)**
   ```bash
   npm run dev
   ```

## Roles & Access Control
When the first user registers, they are automatically granted `ADMIN` privileges. Any subsequent users default to `VIEWER`. You can use the ADMIN user to update other users' roles to `ANALYST`.
- **VIEWER**: Can read aggregated dashboard summary APIs, but cannot see or modify raw records.
- **ANALYST**: Can read aggregated data AND view raw individual financial records. Cannot modify.
- **ADMIN**: Full access to all endpoints, can manage users, and can modify/create financial records.

## API Endpoints Overview
*Note: All protected endpoints expect to receive a JWT via `Authorization: Bearer <TOKEN>` header.*

### Authentication (`/api/auth`)
- `POST /register`: Register a new user (`email`, `password`). Returns token.
- `POST /login`: Log in existing user (`email`, `password`). Returns token.

### User Management (`/api/users`) - **Requires ADMIN**
- `GET /`: List all users.
- `PATCH /:id`: Change user role or status.

### Financial Records (`/api/finance`)
- `GET /`: List records with pagination and filtering. Required: `ANALYST` or `ADMIN`.
- `GET /:id`: Get specific record. Required: `ANALYST` or `ADMIN`.
- `POST /`: Create a record. Required: `ADMIN`.
- `PATCH /:id`: Update a record. Required: `ADMIN`.
- `DELETE /:id`: Delete a record. Required: `ADMIN`.

### Dashboard Summaries (`/api/dashboard`) - **Accessible by all authenticated users**
- `GET /summary`: Aggregated total income, expenses, and net balance.
- `GET /categories`: Aggregated totals grouped by categories.
- `GET /recent`: Latest 10 records for quick activity overview.

## 4. Sample API Request/Response

**Request: Create a Financial Record**
`POST /api/finance`
*Headers*: `Authorization: Bearer <TOKEN>`, `Content-Type: application/json`
*Body*:
```json
{
  "amount": 2500,
  "type": "INCOME",
  "category": "Salary",
  "date": "2023-10-15T09:00:00Z",
  "description": "Monthly Salary"
}
```

**Response: `201 Created`**
```json
{
  "id": "e3b0c442-989b-464c-8647-d5bac30cdce0",
  "amount": 2500,
  "type": "INCOME",
  "category": "Salary",
  "date": "2023-10-15T09:00:00.000Z",
  "description": "Monthly Salary",
  "createdAt": "2023-11-01T12:00:00.000Z",
  "userId": "a1b2c3d4-e5f6-7890-a1b2-c3d4e5f67890"
}
```

## 5. Error Handling
The API employs a centralized, robust error-handling middleware.
- **Validation Errors (Zod)**: Returns `400 Bad Request` with a detailed schema issues array. Expected when missing data payload objects.
- **Authentication Errors**: Returns `401 Unauthorized` for missing or invalid tokens.
- **Authorization Errors**: Returns `403 Forbidden` if a user attempts to access routes beyond their role scope.
- **Not Found Errors**: Returns `404 Not Found` when trying to retrieve, update, or delete a non-existent database record ID.
- **Internal Server Errors**: Falls back to `500` representing standard server faults.

## 6. Assumptions
- **User Role Elevation**: For simplicity and purely to test the assessment logic, the *first registered user* naturally obtains the `ADMIN` role, acting as the root user. Subsequent users automatically become default `VIEWER`s.
- **Categorization**: Categories are sent as plain strings rather than a statically enforced enum. This allows the API greater flexibility given arbitrary user input formats.
- **Currency**: `amount` values are assumed to be a float representing a base unified currency (e.g., USD or INR). Cross-currency computations are entirely out of scope.
- **Dates**: Inputting transaction dates strictly accepts ISO 8601 UTC strings.

## 7. Future Improvements
- **Pagination & Caching Improvement**: Implementing a caching layer utilizing Redis for extremely fast `Dashboard Summary` aggregation returns on larger databases.
- **Rate-Limiting**: Setting up `express-rate-limit` middleware to prevent DDOS and brute-force attacks against the authentication endpoints.
- **Soft Deleting**: Implementing a `deletedAt` table attribute to preserve data references while hiding them from standard queries, rather than permanently expunging data from SQLite.
- **Robust Tests**: Implement automated API testing suites utilizing Jest and Supertest.

