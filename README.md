# React Native Todo App + Node.js + MongoDB Atlas

Minimal full-stack Todo application.

- **Frontend**: React Native (Expo + Expo Router)
- **Backend**: Node.js + Express
- **Database**: MongoDB Atlas (or local MongoDB)
- **Features**: CRUD only (no auth, no due date, no priority, no realtime)

---

## 0) What you need installed in your NEW local folder

1. Node.js 20+  
2. npm 10+  
3. Git  
4. Expo Go app in mobile (optional, if testing on phone)

Check versions:

```bash
node -v
npm -v
git --version
```

---

## 1) Create a fresh folder and clone project

```bash
mkdir react-native-todo-clean
cd react-native-todo-clean
git clone <YOUR_REPO_URL> .
```

Install dependencies:

```bash
npm install
```

---

## 2) MongoDB Atlas setup (very detailed)

> You said cluster already exists. Great — use same cluster.

### Step 2.1: Create DB user (username/password)

1. Open MongoDB Atlas dashboard.
2. Left menu -> **Security** -> **Database Access**.
3. Click **Add New Database User**.
4. Authentication Method: **Password**.
5. Enter:
   - Username: example `todo_user`
   - Password: click **Autogenerate Secure Password** (or your own strong password)
6. Save that password somewhere safe.
7. Role: **Read and write to any database**.
8. Click **Add User**.

### Step 2.2: Allow your IP

1. Left menu -> **Security** -> **Network Access**.
2. Click **Add IP Address**.
3. For development, choose **Allow Access from Anywhere** (`0.0.0.0/0`).
   - Later you can restrict for security.
4. Save.

### Step 2.3: Get connection string

1. Go to **Database** -> your cluster -> **Connect**.
2. Choose **Drivers**.
3. Copy the URL similar to:

```txt
mongodb+srv://<db_username>:<db_password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
```

4. Replace placeholders:
   - `<db_username>` => your Atlas DB user
   - `<db_password>` => your Atlas DB user password

5. Add database name before `?`, like this:

```txt
mongodb+srv://todo_user:YourPassword@cluster0.xxxxx.mongodb.net/react_native_todo?retryWrites=true&w=majority&appName=Cluster0
```

---

## 3) Configure environment variables

Create `.env` file from example:

```bash
cp .env.example .env
```

Now edit `.env`:

```env
MONGODB_URI=mongodb+srv://todo_user:YourPassword@cluster0.xxxxx.mongodb.net/react_native_todo?retryWrites=true&w=majority&appName=Cluster0
PORT=4000
EXPO_PUBLIC_API_URL=http://localhost:4000/api
```

### If running mobile app on physical phone

`localhost` phone ki backend ni point cheyyadu. So your laptop LAN IP use cheyyali.

Example:

```env
EXPO_PUBLIC_API_URL=http://192.168.1.10:4000/api
```

How to find LAN IP:

- macOS/Linux: `ifconfig`
- Windows: `ipconfig`

---

## 4) Run backend

```bash
npm run server
```

You should see:

- `MongoDB connected`
- `Server running on port 4000`

Health check test:

Open browser:
- `http://localhost:4000/health`

Expected response:

```json
{"status":"ok"}
```

---

## 5) Run React Native app

In a new terminal:

```bash
npm start
```

Then:
- Press `a` for Android emulator, OR
- Press `i` for iOS simulator, OR
- Scan QR from Expo Go.

---

## 6) CRUD testing checklist

1. Add todo text and tap **Add**.
2. Verify item appears in list.
3. Tap todo text -> completed toggles.
4. Tap **Delete** -> item removed.
5. Tap **Refresh** -> list reloads from backend.

---

## 7) Common errors and exact fix

### Error: `MongoServerError: bad auth`
- Wrong username/password in `MONGODB_URI`.
- Recheck Atlas DB user credentials.

### Error: `not authorized on ...`
- User role incorrect.
- Give **Read and write to any database** role.

### Error: `IP not whitelisted`
- Add IP in Atlas Network Access.

### Error: app cannot fetch todos
- Backend not running.
- Wrong `EXPO_PUBLIC_API_URL`.
- On real phone, use LAN IP, not localhost.

---

## 8) Quick command flow (copy/paste)

```bash
mkdir react-native-todo-clean
cd react-native-todo-clean
git clone <YOUR_REPO_URL> .
npm install
cp .env.example .env
# edit .env with Atlas URI
npm run server
# new terminal
npm start
```

---

If you want, next I can give you:
1. **Screenshot-based Atlas guide** (click-by-click), and
2. A **pre-flight checklist** you can run every time before starting the app.
