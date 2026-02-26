# 🏫 Campus Resource Management System (CampusRMS)

A full-stack web application for educational institutes to efficiently manage and book physical campus resources such as seminar halls, classrooms, and laboratories.

---

## 📌 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [API Endpoints](#api-endpoints)
- [Environment Variables](#environment-variables)
- [Screenshots](#screenshots)
- [Team](#team)

---

## Overview

The Campus Resource Management System automates the entire lifecycle of a resource request — from initial booking to final administrative approval — ensuring zero scheduling conflicts and efficient utilization of campus facilities. It supports multi-institute data isolation, role-based dashboards, and real-time notifications.

---

## ✨ Features

### 🔖 Smart Booking Engine
- **Real-time Conflict Check** – Automatically blocks overlapping time slots with a 15-minute transition buffer.
- **Capacity Validation** – Filters venues based on expected attendees.
- **Personalized Favorites** – One-click access to frequently used venues.

### ✅ Multi-Level Approval Workflow
- **Intelligent Hierarchy** – Approvals flow: Student → Faculty Coordinator → HOD → Admin.
- **Role-Specific Dashboards** – Principal/Admin get a comprehensive overview; Students see personal request history.
- **Approval Nudges** – Admins can send real-time push notifications to pending approvers.

### 📢 Announcements & Alerts
- **Global Broadcasts** – Target specific groups (e.g., only Students, only MECH Dept.).
- **Smart Banner** – Critical announcements appear at the top of the dashboard.
- **Real-time Notification Center** – Powered by Socket.io with visual icons for each event type.

### 🏛️ Multi-Institute Support
- Strict data isolation between institutes (e.g., KSRCT and KSRCE).
- Users of one institute cannot see or book resources of another.

---

## 🛠️ Tech Stack

| Layer        | Technology                                      |
|--------------|-------------------------------------------------|
| Frontend     | React.js (Vite), Tailwind CSS, Lucide React     |
| State        | React Context API (Auth, Notification)          |
| HTTP Client  | Axios                                           |
| Backend      | Node.js, Express.js                             |
| Real-time    | Socket.io                                       |
| Auth         | JWT (JsonWebToken), BcryptJS                    |
| Database     | MongoDB (via Mongoose ODM)                      |
| Scheduling   | node-cron (Auto-approve background tasks)       |
| Email        | Nodemailer                                      |

---

## 📁 Project Structure

```
CampusResourceManagement/
├── client/                     # React frontend (Vite)
│   ├── public/
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   ├── pages/              # Page-level views (Login, Dashboard, Bookings, etc.)
│   │   ├── context/            # Auth & Notification context providers
│   │   └── main.jsx
│   ├── index.html
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── server/                     # Node.js + Express backend
│   ├── config/
│   │   └── db.js               # MongoDB connection
│   ├── controllers/            # Route handlers (auth, bookings, resources, etc.)
│   ├── middleware/             # JWT auth middleware
│   ├── models/                 # Mongoose schemas (User, Booking, Resource, etc.)
│   ├── routes/api/             # Express route definitions
│   ├── utils/                  # Auto-approve background task
│   ├── seed.js                 # Database seeder
│   └── index.js                # Server entry point
│
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18+
- **npm** v8+
- **MongoDB** (Atlas or local)

### 1. Clone the Repository

```bash
git clone https://github.com/dineshkumar2615/CRM_Node.js.git
cd CRM_Node.js/CampusResourceManagement
```

### 2. Setup the Backend (Server)

```bash
cd server
npm install
```

Create a `.env` file in the `server/` directory:

```env
MONGO_URI=your_mongodb_connection_string
PORT=5000
JWT_SECRET=your_jwt_secret_key
```

Start the server:

```bash
node index.js
```

The server will run at `http://localhost:5000`.

### 3. Setup the Frontend (Client)

```bash
cd ../client
npm install
npm run dev
```

The client will run at `http://localhost:5173`.

---

## 📡 API Endpoints

| Method | Endpoint                         | Description                        |
|--------|----------------------------------|------------------------------------|
| POST   | `/api/auth/login`                | User login                         |
| GET    | `/api/users`                     | Get all users                      |
| GET    | `/api/resources`                 | Get all resources                  |
| POST   | `/api/bookings`                  | Create a new booking               |
| GET    | `/api/bookings`                  | Get bookings (role-based)          |
| PUT    | `/api/bookings/:id`              | Update booking status (approve/reject) |
| PUT    | `/api/bookings/:id/nudge`        | Send approval nudge notification   |
| POST   | `/api/announcements`             | Create an announcement             |
| GET    | `/api/announcements/active`      | Get active announcements           |
| GET    | `/api/notifications`             | Get user notifications             |
| PUT    | `/api/notifications/read-all`    | Mark all notifications as read     |
| GET    | `/api/stats`                     | Get dashboard statistics           |
| GET    | `/api/complaints`                | Get complaints                     |

---

## 🔐 Environment Variables

Create a `.env` file inside the `server/` directory with the following variables:

```env
MONGO_URI=<your_mongodb_atlas_connection_string>
PORT=5000
JWT_SECRET=<your_secret_key>
```

> ⚠️ **Never commit your `.env` file.** It is excluded via `.gitignore`.

---

## 👥 Team

**Team 5 — Campus Resource Management Project**

| Role              | Name                  |
|-------------------|-----------------------|
| Project Lead      | Dineshkumar           |
| Backend Developer | Team Member           |
| Frontend Developer| Team Member           |
| Database Designer | Team Member           |

---

## 📝 License

This project is developed as part of an academic initiative. All rights reserved © 2026 Team 5.
