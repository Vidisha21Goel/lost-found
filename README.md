# 🎒 Lost & Found Item Management System

A full-stack MERN application for managing lost and found items on a college campus.

## 🚀 Features

- Secure user registration and login (JWT + bcrypt)
- Report lost/found items with full details
- View, search, update, and delete items
- Protected routes (only logged-in users can manage items)
- Responsive UI built with React + Bootstrap

## 🛠️ Tech Stack

- **MongoDB** – Database
- **Express.js** – Backend framework
- **React.js** – Frontend library
- **Node.js** – Runtime environment
- **JWT** – Authentication
- **bcryptjs** – Password hashing
- **Axios** – HTTP client

---

## 📁 Project Structure

```
lost-found/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   └── Item.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── itemRoutes.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── server.js
│   ├── .env
│   └── package.json
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── pages/
    │   │   ├── Register.js
    │   │   ├── Login.js
    │   │   └── Dashboard.js
    │   ├── api.js
    │   ├── App.js
    │   ├── App.css
    │   └── index.js
    └── package.json
```

---

## ⚙️ Setup Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/lost-found-mern.git
cd lost-found-mern
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` folder:

```
PORT=5000
MONGO_URI=mongodb+srv://your_username:your_password@cluster0.xxxx.mongodb.net/lostfounddb
JWT_SECRET=your_jwt_secret_key
```

Start the backend:

```bash
npm start
```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm start
```

The frontend runs on `http://localhost:3000`  
The backend runs on `http://localhost:5000`

---

## 🌐 API Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | /api/register | Register a new user | No |
| POST | /api/login | Login and get JWT | No |
| GET | /api/items | Get all items | No |
| GET | /api/items/:id | Get item by ID | No |
| GET | /api/items/search?name=xyz | Search items | No |
| POST | /api/items | Add new item | Yes |
| PUT | /api/items/:id | Update item | Yes |
| DELETE | /api/items/:id | Delete item | Yes |
| GET | /dashboard | Protected dashboard | Yes |

---

## 🚀 Deployment

- **Backend**: Deployed on [Render](https://render.com)
- **Frontend**: Deployed on [Render](https://render.com) (static site)

### Render Deployment Steps

**Backend:**
1. Push code to GitHub
2. Create new Web Service on Render
3. Connect your GitHub repo
4. Set Root Directory: `backend`
5. Build Command: `npm install`
6. Start Command: `node server.js`
7. Add environment variables (MONGO_URI, JWT_SECRET, PORT)

**Frontend:**
1. Create new Static Site on Render
2. Set Root Directory: `frontend`
3. Build Command: `npm install && npm run build`
4. Publish Directory: `build`
5. Add environment variable: `REACT_APP_API_URL=https://your-backend.onrender.com`

---

## 🔗 Live Links

- **Backend API**: `https://your-backend-name.onrender.com`
- **Frontend App**: `https://your-frontend-name.onrender.com`