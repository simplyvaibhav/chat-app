# Real-Time Chat Application

A full-stack real-time messaging application built with **React, Node.js, Express, MongoDB, and Socket.IO**. The application provides user authentication, user discovery, conversations, and real-time communication with online presence tracking.

## Features

- **User Authentication** – User registration and login with JWT-based authentication.
- **Protected Routes** – Restricts access to authenticated users.
- **Real-Time Messaging** – Socket.IO-powered communication.
- **User Discovery** – Browse registered users and search for other users.
- **Conversation Management** – Create and manage one-to-one conversations.
- **Online Presence** – Track users' online and offline status.
- **Last Seen** – Maintain users' last-seen timestamps.
- **Message History** – Retrieve messages belonging to a conversation.
- **Message Deletion** – Delete messages through authenticated API endpoints.
- **State Management** – Zustand for application state and TanStack Query for server-state management.
- **Socket Authentication** – Verify JWT tokens during Socket.IO connections.

## Tech Stack

### Frontend

| Technology | Purpose |
|---|---|
| React 19 | UI development |
| Vite | Development server and build tool |
| React Router | Client-side routing |
| Zustand | Global state management |
| TanStack Query | Server-state management |
| Axios | HTTP requests |
| Socket.IO Client | Real-time communication |
| Tailwind CSS 4 | Styling |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express 5 | REST API |
| MongoDB | Database |
| Mongoose | Database modeling |
| Socket.IO | Real-time communication |
| JWT | Authentication |
| bcrypt / bcryptjs | Password hashing |
| Zod | Data validation |
| Helmet | HTTP security headers |
| Express Rate Limit | API rate limiting |

## Project Structure

```text
chat-app/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── socket/
│   │   ├── store/
│   │   └── App.jsx
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── models/
│   │   ├── routes/
│   │   └── sockets/
│   └── package.json
│
└── README.md
```

## Getting Started

Follow these steps to run the application locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB (local installation or MongoDB Atlas)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/simplyvaibhav/chat-app.git

cd chat-app
```

### 2. Setup Backend

```bash
cd server

npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=3000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
CLIENT_URL=http://localhost:5173
```

Start the backend development server:

```bash
npm run dev
```

The backend will run at:

`http://localhost:3000`

### 3. Setup Frontend

Open another terminal:

```bash
cd client

npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_SOCKET_URL=http://localhost:3000
VITE_API_URL=http://localhost:3000/api
```

Start the frontend:

```bash
npm run dev
```

The frontend will run at:

`http://localhost:5173`

## Application Architecture

The application uses a client-server architecture.

1. The React frontend communicates with the Express backend through REST APIs.
2. JWT authentication protects private API endpoints.
3. MongoDB stores application data.
4. Socket.IO establishes persistent connections for real-time communication.
5. Socket connections are authenticated using JWT tokens.
6. Users join private Socket.IO rooms using their user IDs.
7. Online users are tracked using a server-side Map containing socket IDs.
8. User presence and last-seen information are updated when connections are established or disconnected.

## API Overview

The backend exposes the following API route groups:

| Endpoint | Purpose |
|---|---|
| `/api/auth` | Authentication |
| `/api/users` | User management and discovery |
| `/api/conversations` | Conversation management |
| `/api/messages` | Message retrieval and deletion |

Private endpoints require authentication.

## Environment Variables

### Backend

| Variable | Description |
|---|---|
| `PORT` | Backend server port |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used for JWT verification |
| `CLIENT_URL` | Frontend origin allowed by CORS |

### Frontend

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend REST API base URL |
| `VITE_SOCKET_URL` | Socket.IO server URL |

**Important:** Never commit `.env` files or expose your JWT secret and database credentials.

## Learning Outcomes

This project demonstrates practical experience with:

- Full-stack application development.
- REST API development and integration.
- JWT authentication and protected resources.
- MongoDB schema design and database operations.
- Real-time communication using WebSockets.
- Socket.IO connection authentication.
- Online user presence management.
- Frontend state management.
- Client-server architecture.

## Future Improvements

- Typing indicators.
- Read receipts and message delivery status.
- Image and file sharing.
- Group conversations.
- Message notifications.
- Message pagination.
- End-to-end encryption.

## Author

**Vaibhav**

Full-Stack Developer | MCA

- GitHub: https://github.com/simplyvaibhav

---

If you find this project useful or interesting, consider giving the repository a ⭐.