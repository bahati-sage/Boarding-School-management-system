# Student Management System (Boarding School)

A production-ready MERN stack system for managing student entrance requirements, financial compliance, and parent transparency.

## Highlights
- Role-based access control (School Master, Prefect, Parent)
- Central entrance checklist applied to all students
- Financial requirements with dynamic fees
- Behavior records during entrance
- Notifications for missing items and unpaid fees
- Audit logging and PDF report generation

## Project Structure
- `server/` Express + MongoDB API
- `client/` React + Tailwind UI
- `docs/` API documentation

## Requirements
- Node.js 18+
- MongoDB running locally or remote

## Setup

### 1) Backend
```bash
cd server
cp .env.example .env
npm install
npm run seed
npm run dev
```

### 2) Frontend
```bash
cd client
npm install
npm run dev
```

### 3) Login (Seeded Users)
- School Master: `admin@boarding.edu` / `Admin123!`
- Prefect: `prefect@boarding.edu` / `Prefect123!`
- Parent: `grace.njeri@example.com` / `Parent123!`

## Environment Variables
Defined in `server/.env.example`:
- `MONGO_URI`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `CORS_ORIGIN`

## API Documentation
See `docs/api.md`.

## Security Notes
- Passwords are hashed with bcrypt
- JWT-based authentication with role checks
- Input validation via Zod

## Deployment Notes
- Set `NODE_ENV=production`
- Ensure `JWT_SECRET` is strong and rotated
- Use a managed MongoDB instance
- Configure `CORS_ORIGIN` for your frontend domain
"# Boarding-School-management-system" 
