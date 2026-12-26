# Task Manager (Full Stack To-Do)

React frontend + Express backend + MongoDB. Users register, log in, and manage their own tasks.

## Structure
- `server/` Express API (auth + tasks + image upload with Multer, JWT protected)
- `client/` React app (Vite, React Router, Axios, Context API)

## Features
- Register, login, protected routes (JWT)
- Task CRUD with priority and due date
- Image upload per task (Multer)
- Filtering by status and priority, search, and sorting

## Run
Terminal 1:
```bash
cd server
npm install
# copy .env.example to .env and fill in MONGO_URI and JWT_SECRET
npm run dev
```
Terminal 2:
```bash
cd client
npm install
npm run dev
```
Open http://localhost:5173