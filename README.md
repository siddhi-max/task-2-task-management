# Task 2 - Task Management Application

A complete full-stack task management application for the internship Task 2.

## Tech Stack
- Frontend: React + Vite
- Backend: Node.js + Express
- Database: MongoDB
- Authentication: JWT + bcrypt
- Styling: Plain CSS

## Features
- User registration and login
- JWT authentication
- Protected task APIs
- Create, read, update and delete tasks
- Task statuses: Pending, In Progress, Completed
- Search and status filtering
- Responsive dashboard
- Each user can access only their own tasks

## Project Structure

```text
Task-2-Task-Management/
├── backend/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   └── package.json
└── README.md
```

## 1. Install Node.js
Install Node.js LTS from the official Node.js website if it is not already installed.

## 2. Setup MongoDB
Create a MongoDB Atlas database or use a local MongoDB server.

Copy:
`backend/.env.example` to `backend/.env`

Then set:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=change_this_to_a_long_random_secret
```

## 3. Start Backend

Open a terminal:

```bash
cd backend
npm install
npm run dev
```

Backend runs at:
`http://localhost:5000`

Health check:
`http://localhost:5000/api/health`

## 4. Start Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the URL shown by Vite, normally:
`http://localhost:5173`

## 5. Test
1. Register a new account.
2. Login.
3. Create a task.
4. Edit the task.
5. Change its status.
6. Search/filter tasks.
7. Delete the task.
8. Logout and login again.

## Important
Do not upload your real `.env` file or MongoDB password to GitHub. Use `.env.example` as the template.

## Deployment
- Backend can be deployed to Render/Railway.
- Frontend can be deployed to Vercel/Netlify.
- MongoDB Atlas can be used as the cloud database.
- After deployment, update the frontend API URL and CORS origin as required.

## Submission
For the internship portal, submit the deployed frontend URL (and any additional URL/fields requested by the portal). Keep screenshots of the working application as proof.
