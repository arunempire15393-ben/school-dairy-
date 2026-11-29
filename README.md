
# Smart School Connect

An AI-powered school communication platform for **students, teachers and parents**. Teachers assign homework and message parents, students track their tasks, parents follow their child's progress, and everyone gets a built-in AI assistant.

> Student final-year project. Built as a working end-to-end app with real data, not static screens.

---

## Features

| Role | What they can do |
|---|---|
| **Teacher** | Create homework for a grade, send messages to linked parents, improve message drafts with AI (review before sending), see a class overview |
| **Student** | See homework for their grade, mark tasks done or undo, filter All / Pending / Completed, chat with the AI assistant |
| **Parent** | See each linked child's homework with Done / Pending status and a progress bar, read teacher messages |
| **Everyone** | Secure login, role-based dashboard, notification bell, AI chat with memory, responsive layout (sidebar on desktop, menu on mobile) |

### AI features (Gemini)

- **Improve with AI**: rewrites a teacher's draft message. Nothing is sent until the teacher reviews it and clicks **Send**.
- **AI Assistant**: a chat that remembers the conversation, answers general questions, and uses the user's own school data for homework questions.
- **Optional web search**: Google Search grounding with clickable source links.

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, JavaScript, Material UI, React Router, Axios |
| Backend | Node.js, Express |
| Database | MongoDB Atlas with Mongoose |
| Login | Firebase Authentication (email and password) |
| AI | Google Gemini API (server side only) |
| Validation | Zod |
| Security middleware | Helmet, CORS, express-rate-limit |

---

## How login and roles work

```
1. User signs in with Firebase (email + password)
2. Frontend sends the Firebase ID token with every request (Authorization: Bearer ...)
3. Backend verifies the token with firebase-admin
4. Backend loads the user from MongoDB, which holds the role
5. Role middleware allows or blocks the route
```

Firebase answers **who you are**. MongoDB answers **what you can do**. Roles are stored only in MongoDB, so users cannot change them from the browser.

---

## Project structure

```
smart-school-connect/
├── frontend/                  React app (what users see)
│   └── src/
│       ├── app/               layout, theme
│       ├── config/            Firebase setup
│       ├── services/          one Axios client
│       ├── shared/components/ reusable UI (alerts, stat cards)
│       └── features/
│           ├── auth/          login, protected routes
│           ├── dashboard/     role dashboards
│           ├── homework/      homework pages and API calls
│           ├── messages/      teacher to parent messages
│           ├── ai/            AI assistant chat
│           └── notifications/ notification bell
│
└── backend/                   Express API (rules, database, AI keys)
    ├── server.js
    ├── seed.js                creates the demo accounts
    └── src/
        ├── config/            database and Firebase Admin setup
        ├── middleware/        login check, role check
        └── modules/           each feature: model, service, controller, routes
            ├── auth/
            ├── homework/
            ├── messages/
            ├── ai/
            └── notifications/
```

Every backend module follows the same flow: **routes → controller → service → model**.

---

## Getting started

### Requirements

- Node.js 20 or newer
- A free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster
- A free [Firebase](https://console.firebase.google.com) project with **Email/Password** sign-in enabled
- A [Google AI Studio](https://aistudio.google.com) API key

### 1. Clone the repository

```bash
git clone <your-repository-link>
cd smart-school-connect
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and fill in the values:

```
PORT=5000
CLIENT_URL=http://localhost:5173
MONGODB_URI=
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.8-flash
```

- `MONGODB_URI`: the Atlas connection link, ending with `/smartschool`.
- `FIREBASE_*`: from Firebase **Project settings → Service accounts → Generate new private key**. Keep the `\n` characters and the double quotes in `FIREBASE_PRIVATE_KEY`.
- `GEMINI_API_KEY`: from Google AI Studio. Model names change often, so update `GEMINI_MODEL` if you get a 404.

Create the demo accounts (run once):

```bash
node seed.js
```

Start the API:

```bash
npm run dev
```

You should see `MongoDB connected` and `Server running on http://localhost:5000`.

### 3. Set up the frontend

Open a second terminal:

```bash
cd frontend
npm install
```

Copy `.env.example` to `.env`:

```
VITE_API_URL=http://localhost:5000/api
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_APP_ID=
```

The Firebase web config values come from **Project settings → Your apps → Web app**. They are public by design. Never put private keys in the frontend.

```bash
npm run dev
```

Open `http://localhost:5173`.

---

 ## Demo accounts

`node seed.js` creates these accounts. The passwords are defined in `backend/seed.js`.

| Role | Email | Password |
|---|---|---|
| Teacher | teacher@school.com | Teacher123 |
| Student | alex@school.com | Student123 |
| Parent | parent@school.com (linked to Alex) | Parent123 |

> These are demo accounts for testing only. Change the passwords in `backend/seed.js` and run `node seed.js` again before any real use.

### Quick demo flow

1. Sign in as the **teacher** and add homework for Grade `8`.
2. Sign in as **Alex**. The bell shows a notification. Mark the homework done.
3. Sign in as the **parent**. The progress bar and Done status appear.
4. As the **teacher**, write a rough message, click **Improve with AI**, review it, then send it.
---

## API overview

All routes need a valid Firebase token. Role rules are enforced on the backend.

| Method and route | Who | Purpose |
|---|---|---|
| `GET /api/auth/me` | All | Current user and role |
| `GET /api/homework` | Teacher, student | List homework (students also get status) |
| `POST /api/homework` | Teacher | Create homework |
| `PATCH /api/homework/:id/status` | Student | Mark done or pending |
| `GET /api/homework/children` | Parent | Each child's homework and status |
| `GET /api/messages` | Teacher, parent | Sent or received messages |
| `POST /api/messages` | Teacher | Send a message to linked parents |
| `POST /api/ai/improve-message` | Teacher | AI rewrite of a draft |
| `GET /api/ai/chat` | All | Saved chat history |
| `POST /api/ai/chat` | All | Send a chat message |
| `DELETE /api/ai/chat` | All | Clear chat history |
| `GET /api/notifications` | All | Own notifications and unread count |
| `PATCH /api/notifications/read-all` | All | Mark all as read |

---

## Security

- API keys and the database link live only in `backend/.env`, which is git-ignored.
- Roles are stored in MongoDB and checked by middleware on every protected route. Hiding a button in the UI is never the only protection.
- Users only receive their own data: students see their grade, parents see only linked children, and notifications and chats are tied to the logged-in user.
- All input is validated with Zod, and request size is limited.
- AI never saves or sends anything on its own. Teachers approve every AI message.
- The AI receives data that the **server** reads for the logged-in user. The browser sends only the question, so nobody can trick the AI into showing someone else's records.
- Helmet security headers, restricted CORS, and rate limits on the API and on AI calls.
- Chat history is saved on the server, so users cannot inject fake earlier messages.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `MongoDB connection failed` with SSL or timeout errors | Add your current IP in Atlas under **Network Access**. It changes with Wi-Fi |
| `bad auth` | Wrong database username or password in `MONGODB_URI` |
| `ESERVFAIL` on the Atlas link | DNS problem. Try another network or your phone hotspot |
| Login says `auth/invalid-credential` | Run `node seed.js` again to reset the demo passwords |
| `Gemini error: 404` | The model name changed. Update `GEMINI_MODEL` |
| `Gemini error: 429` | Free quota used up. Wait, or use a key from a new AI Studio project |
| `Gemini error: 503` | Google is busy. Try again in a minute |
| `ENOSPC` during `npm install` | The disk is full. Free space, then run `npm cache clean --force` |

---

## Roadmap

- Teacher progress view (who completed each homework)
- Change password and profile page
- Attendance
- Deployment (hosted frontend and backend)

---

## License

This project was built for learning. Add a license if you plan to share or reuse it.
