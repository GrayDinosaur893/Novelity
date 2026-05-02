# Novel Reader App

A full-stack web application for reading and managing novels and PDF chapters. 

## Tech Stack
- **Frontend**: React, Vite, React Router, react-pdf
- **Backend**: Node.js, Express
- **Database**: MongoDB (Mongoose)

## Features
- Read novels with a custom PDF reader interface that supports infinite vertical scrolling.
- Dedicated user authentication (Register / Login) using a MongoDB database.
- Admin portal to manage novel and chapter uploads securely.
- Binary storage of PDF chapters natively inside MongoDB.
- Login auditing logs for administrators.

## Local Development
1. Clone the repository.
2. Ensure you have Node.js installed.
3. Install frontend dependencies: `npm install`
4. Install backend dependencies: `cd backend && npm install`
5. Create a `.env` file in the `backend/` directory with `MONGO_URI=your_connection_string`.
6. Start the frontend: `npm run dev` in the root directory.
7. Start the backend: `npm start` in the `backend/` directory.

## Deployment Setup
This project is configured to deploy directly to Vercel. 
- The React frontend is automatically built and served via Vite.
- The Node.js Express backend is served as Serverless Functions via the included `vercel.json` configuration.
- Set up the `MONGO_URI` in your Vercel Project Environment Variables.
