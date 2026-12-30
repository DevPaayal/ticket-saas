# Multi-Tenant SaaS Support Ticketing System

A full-stack, multi-tenant support ticketing web application built with the MERN stack and Socket.io. Organizations operate in isolated workspaces with Role-Based Access Control (RBAC), ticket assignment workflows, and real-time chat.

## Live Demo

**Live App:** https://ticket-saas-virid.vercel.app

**Demo Account:**
- **Email:** `demo@acme.com`
- **Password:** `Demo@1234`

> **Note:** The backend is hosted on Render's free tier, which spins down after 15 minutes of inactivity. The first login or request may take **30–50 seconds** to wake up—subsequent actions will be instant.

## Key Features

- **Multi-Tenant Architecture:** Every database model (`Organization`, `User`, `Ticket`, `Message`) is scoped by an `organizationId` automatically injected via JWT auth middleware, ensuring strict data isolation between tenants.
- **Role-Based Access Control (RBAC):**
  - **Admin / Agent:** View all organization tickets, assign tickets to team members, and update ticket statuses (`open`, `in_progress`, `resolved`).
  - **Customer:** Create tickets and view only their own submitted tickets.
- **Real-Time Updates & Chat:** Powered by Socket.io rooms—workspace rooms broadcast new tickets live, and ticket-specific rooms deliver instant chat messages without page refreshes.
- **Secure Authentication:** Password hashing with `bcrypt` and stateless JWT authentication with Axios request interceptors.

## Tech Stack

- **Frontend:** React, Vite, React Router, Axios, Socket.io Client
- **Backend:** Node.js, Express.js, Socket.io, JSON Web Tokens (JWT), bcryptjs
- **Database:** MongoDB Atlas, Mongoose

## Local Setup

### 1. Clone the repository
```bash
git clone https://github.com/DevPaayal/ticket-saas.git
cd ticket-saas
```

### 2. Setup the Backend
```bash
cd server
npm install
```

Create a `.env` file inside `server/` based on `.env.example`:
```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_super_secret_jwt_key
CLIENT_URL=http://localhost:5173
```

Start the backend server:
```bash
npm run dev
```

### 3. Setup the Frontend
Open a new terminal in the root folder:
```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.
