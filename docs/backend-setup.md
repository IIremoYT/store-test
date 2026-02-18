# LoadGame Backend API - Step 1 Implementation

This document explains what was implemented in the first backend milestone.

## 1) Setup the Express server

- Created a dedicated backend workspace under `apps/api`.
- Added dependencies: `express`, `dotenv`, `mysql2`, `bcryptjs`.
- Built:
  - `src/app.js` for middleware and route mounting.
  - `src/server.js` for startup and DB readiness check.
- Added a health endpoint:
  - `GET /health`

## 2) Connect to MySQL

- Added environment config in:
  - `src/config/env.js`
- Added MySQL pooled connection in:
  - `src/config/db.js`
- Server now verifies DB connectivity (`ping`) before listening.

## 3) Authentication module (register + login)

- Added auth module files:
  - `src/modules/auth/auth.routes.js`
  - `src/modules/auth/auth.controller.js`
  - `src/modules/auth/auth.service.js`
- Routes exposed under `/api/v1/auth`:
  - `POST /api/v1/auth/register`
  - `POST /api/v1/auth/login`

## 4) Password hashing

- Added `src/utils/password.js`.
- Passwords are hashed with `bcryptjs` using configurable salt rounds (`BCRYPT_SALT_ROUNDS`).
- Login verifies password hash via `bcrypt.compare`.

## 5) API behavior

### Register endpoint

`POST /api/v1/auth/register`

Request body:

```json
{
  "fullName": "John Doe",
  "phone": "+201000000000",
  "email": "john@example.com",
  "password": "StrongPass123"
}
```

Behavior:
- Validates required fields and minimum password length.
- Rejects duplicate phone number.
- Inserts new customer user with hashed password.
- Returns sanitized user payload (without password hash).

### Login endpoint

`POST /api/v1/auth/login`

Request body:

```json
{
  "phone": "+201000000000",
  "password": "StrongPass123"
}
```

Behavior:
- Validates required fields.
- Finds user by phone.
- Compares provided password against stored hash.
- Returns sanitized user payload when valid.

## Run locally

```bash
cd apps/api
cp .env.example .env
npm install
npm run dev
```

