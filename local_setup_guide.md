# Local Setup Guide — Run Locally with MongoDB Atlas

## Overview

Two servers must run simultaneously:
| Server | Port | Directory |
|---|---|---|
| **Backend** (Node/Express) | `5001` | `backend/` |
| **Frontend** (React/Vite) | `5173` | `beauty-parlour-react/` |

The frontend already auto-detects localhost and points to `http://localhost:5001/api` — no change needed.

---

## Step 1 — Get Your MongoDB Atlas Connection String

1. Go to [cloud.mongodb.com](https://cloud.mongodb.com) → **Your Project → Clusters**
2. Click **Connect → Drivers** → copy the connection string, e.g.:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/<dbname>?retryWrites=true&w=majority
   ```
3. Replace `<username>`, `<password>`, and `<dbname>` (e.g. `gwen-beauty`) with your values.

> [!IMPORTANT]
> In Atlas → **Network Access**, add `0.0.0.0/0` (Allow from Anywhere) or your specific IP so the local machine can connect.

---

## Step 2 — Create the Backend `.env` File

Inside `backend/`, create a new file called **`.env`** (no extension):

```env
# MongoDB Atlas
MONGODB_URI=mongodb+srv://YOUR_USER:YOUR_PASS@cluster0.xxxxx.mongodb.net/gwen-beauty?retryWrites=true&w=majority

# Server
PORT=5001
NODE_ENV=development

# JWT (any long random string is fine locally)
JWT_SECRET=my_local_super_secret_key_12345

# Email (optional for local testing — leave blank if not needed)
EMAIL_USER=
EMAIL_PASS=
RESEND_API_KEY=
```

> [!CAUTION]
> Never commit `.env` to Git. The [.gitignore](file:///c:/Users/ADMIN/Downloads/Beauty-Parlour-Ecommerce-Website-with-admin-Pannel-main/.gitignore) should already exclude it.

---

## Step 3 — Add Vite's Port to Backend CORS

Open [backend/server.js](file:///c:/Users/ADMIN/Downloads/Beauty-Parlour-Ecommerce-Website-with-admin-Pannel-main/backend/server.js) and add `http://localhost:5173` to the allowed origins list:

```diff
 const ALLOWED_ORIGINS = [
     'http://localhost:3000',
+    'http://localhost:5173',
+    'http://localhost:5174',
     'http://localhost:5001',
     'http://127.0.0.1:5001',
     'https://gwen46.netlify.app',
     'http://127.0.0.1:5500',
     'http://localhost:5500',
 ];
```

---

## Step 4 — Start the Backend

```powershell
# From the project root
cd backend
npm install          # first time only
node server.js
```

You should see:
```
✅ MongoDB Connected Successfully
🚀 Server running on port 5001
```

---

## Step 5 — Start the Frontend (React/Vite)

```powershell
# New terminal tab — from project root
cd beauty-parlour-react
npm install          # first time only
npm run dev
```

Open → **http://localhost:5173**

---

## Step 6 — Create the Admin User (First Time Only)

With the backend running, open a **third terminal**:

```powershell
cd backend
node createAdmin.js
```

Output:
```
✅ Admin user created successfully!
📧 Email: admin@beautyparlour.com
🔑 Password: admin123
```

Then go to **http://localhost:5173/admin** and log in with those credentials.

> [!TIP]
> Change the admin password immediately after first login via the **Passwords** section in the admin panel.

---

## Step 7 — (Optional) Seed Products

If your Atlas database is empty:

```powershell
cd backend
node addTestData.js    # or: node seedProducts.js
```

---

## Summary Checklist

- [ ] Atlas cluster created & IP whitelisted
- [ ] [backend/.env](file:///c:/Users/ADMIN/Downloads/Beauty-Parlour-Ecommerce-Website-with-admin-Pannel-main/backend/.env) created with `MONGODB_URI`
- [ ] `http://localhost:5173` added to [server.js](file:///c:/Users/ADMIN/Downloads/Beauty-Parlour-Ecommerce-Website-with-admin-Pannel-main/backend/server.js) CORS list
- [ ] Backend started (`node server.js` → port 5001)
- [ ] Frontend started (`npm run dev` → port 5173)
- [ ] Admin user created (`node createAdmin.js`)
