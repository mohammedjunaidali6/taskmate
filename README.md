# TaskMate — Full-Stack Task Management Application

TaskMate is a full-stack task management mobile application built with React Native and Expo, supported by a Node.js and Express backend and PostgreSQL database.

It helps users organize daily tasks, track progress, manage priorities and stay productive through a clean and responsive mobile interface.

## Features

### Authentication
- User registration and login
- JWT-based authentication
- Secure password hashing
- Persistent authentication using Expo SecureStore
- Protected application navigation

### Dashboard
- Total task statistics
- Pending and completed task counts
- Recent task overview
- Task progress tracking

### Task Management
- Create, view, update and delete tasks
- Task descriptions
- Priority management
- Task status management
- Due dates
- Search and filtering

### User Interface
- React Native components
- Responsive mobile layouts
- Bottom tab navigation
- Keyboard-friendly authentication forms
- Reusable UI components

## Technology Stack

| Area | Technologies |
|---|---|
| Mobile | React Native, Expo, JavaScript |
| Navigation | React Navigation |
| API Integration | Axios |
| State Management | Zustand |
| Secure Storage | Expo SecureStore |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Authentication | JWT, bcrypt |
| Validation | Backend request validation |
| Testing | Jest, React Native Testing Library, Node.js Test Runner |
| Build | Expo EAS Build |
| Version Control | Git, GitHub |

## Project Structure

```text
taskmate/
│
├── mobile/
│   ├── assets/
│   ├── src/
│   │   ├── components/
│   │   ├── constants/
│   │   ├── navigation/
│   │   ├── screens/
│   │   ├── services/
│   │   ├── store/
│   │   └── theme/
│   ├── __tests__/
│   ├── App.js
│   ├── app.json
│   ├── package.json
│   └── eas.json
│
├── backend/
│   ├── database/
│   ├── scripts/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── repositories/
│   │   ├── routes/
│   │   ├── services/
│   │   └── validators/
│   ├── tests/
│   ├── server.js
│   └── package.json
│
├── .gitignore
├── LICENSE
└── README.md
```

## Prerequisites

Install the following before running the project:

- Node.js and npm
- PostgreSQL
- pgAdmin 4
- Expo Go for mobile development
- Git

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/mohammedjunaidali6/taskmate.git
cd taskmate
```

### 2. Configure PostgreSQL

Create a PostgreSQL database named:

```sql
CREATE DATABASE taskmate;
```

### 3. Configure the backend

```bash
cd backend
npm install
```

Create your local environment file from the example:

```powershell
Copy-Item .env.example .env
```

Update `backend/.env` with your PostgreSQL connection URL, JWT secret and other required environment values.

Initialize the database:

```bash
npm run db:init
```

Start the backend:

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/api/v1/health
```

### 4. Configure the mobile application

Open a second terminal:

```bash
cd mobile
npm install
```

Create your local environment file:

```powershell
Copy-Item .env.example .env
```

Update `mobile/.env`:

```env
EXPO_PUBLIC_API_URL=http://YOUR_COMPUTER_IP:5000/api/v1
```

Replace `YOUR_COMPUTER_IP` with your computer's local IPv4 address.

Start Expo:

```bash
npx expo start
```

Open Expo Go on your Android phone and scan the QR code.

Keep your computer and phone connected to the same Wi-Fi network.

## Running Tests

### Backend tests

From the backend directory:

```bash
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

### Mobile tests

From the mobile directory:

```bash
npm test -- --runInBand
```

## Android APK Build

TaskMate uses Expo Application Services (EAS) to generate Android APK builds.

From the mobile directory:

```bash
npx eas-cli@latest build --platform android --profile preview
```

Download the generated APK from your Expo build page and install it on your Android device.

For API-dependent functionality, the local backend and PostgreSQL database must be running, and the phone must be able to reach the computer over the network.

## Environment Variables and Security

Real environment files are intentionally excluded from Git.

- `backend/.env` contains local database and authentication configuration.
- `mobile/.env` contains the local API URL.
- `.env.example` files provide configuration templates.

Never commit database passwords, JWT secrets, access tokens or other private credentials.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.