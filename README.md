# RBAC Authentication System

A full-stack Role-Based Access Control (RBAC) Authentication System built with React, Node.js, Express, MySQL, and Sequelize.

## Features

- User Registration
- User Login
- JWT Authentication
- Password Hashing using bcryptjs
- Role-Based Access Control (RBAC)
- Protected Routes
- Form Validation
- REST API Architecture
- Responsive UI using Material UI

---

## Tech Stack

### Frontend

- React 19
- Vite
- React Router DOM
- React Hook Form
- Axios
- Material UI (MUI)
- React Toastify

### Backend

- Node.js
- Express.js
- MySQL
- Sequelize ORM
- JWT Authentication
- bcryptjs
- Express Validator
- dotenv

---

## Project Structure

```text
project/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
│
├── backend/
│   ├── src/
│   ├── package.json
│   └── ...
│
└── README.md
```

---

## Prerequisites

Before running this project, make sure you have:

- Node.js (v18 or later recommended)
- npm
- MySQL Server
- Git

---

## Installation

### 1. Clone Repository

```bash
git clone https://github.com/ajaykummishra/curd-express-with-react.git
cd curd-express-with-react
```

---

## Backend Setup

### Navigate to Backend

```bash
cd backend
```

### Install Dependencies

```bash
npm install
```

### Create Environment File

Create a `.env` file inside the `backend` directory.

```env
PORT=5000

DB_HOST=localhost
DB_PORT=3306
DB_NAME=rbac_db
DB_USER=root
DB_PASSWORD=your_password

JWT_SECRET=your_jwt_secret
```

### Create Database

Login to MySQL and create a database:

```sql
CREATE DATABASE rbac_db;
```

### Start Backend Server

Development Mode

```bash
npm run dev
```

Production Mode

```bash
npm start
```

Backend will run on:

```text
http://localhost:5000
```

---

## Frontend Setup

### Navigate to Frontend

```bash
cd frontend
```

### Install Dependencies

```bash
npm install
```

### Create Environment File

Create a `.env` file inside the `frontend` directory.

```env
VITE_API_URL=http://localhost:5000/api
```

### Start Frontend

```bash
npm run dev
```

Frontend will run on:

```text
http://localhost:5173
```

---

## Available Scripts

### Frontend

Start development server

```bash
npm run dev
```

Build production files

```bash
npm run build
```

Preview production build

```bash
npm run preview
```

Run ESLint

```bash
npm run lint
```

---

### Backend

Start development server with nodemon

```bash
npm run dev
```

Start production server

```bash
npm start
```

---

## Authentication Flow

1. User registers an account.
2. Password is hashed using bcryptjs.
3. User logs in with email and password.
4. Backend generates JWT token.
5. Token is sent to frontend.
6. Protected APIs validate JWT token.
7. Access is granted based on user role.

---

## API Endpoints

### Authentication

#### Register User

```http
POST /api/auth/register
```

#### Login User

```http
POST /api/auth/login
```

---

## Database

This project uses MySQL with Sequelize ORM.

### Main Tables

- Users
- Roles (Optional)
- Permissions (Optional)

---

## Security Features

- Password Hashing (bcryptjs)
- JWT Authentication
- Input Validation
- Environment Variables
- Protected Routes
- Role-Based Authorization

---

## Environment Variables

### Backend

```env
PORT=
DB_HOST=
DB_PORT=
DB_NAME=
DB_USER=
DB_PASSWORD=
JWT_SECRET=
```

### Frontend

```env
VITE_API_URL=
```

---

## Future Improvements

- Refresh Tokens
- Forgot Password
- Email Verification
- User Profile Management
- Admin Dashboard
- Permission-Based Authorization
- Docker Support
- Unit Testing

---

## Author

Ajay Kumar Mishra

GitHub: https://github.com/ajaykummishra

---

## License

This project is licensed under the MIT License.