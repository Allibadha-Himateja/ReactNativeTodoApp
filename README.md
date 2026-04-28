# React Native Todo App (Expo + MongoDB Atlas)

This app now uses **MongoDB Atlas Data API** directly from Expo to create, read, update, and delete todos in your Atlas cluster.

## 1) Configure MongoDB Atlas

1. In Atlas, open **App Services** and create/select your app.
2. Enable the **Data API** for that app.
3. Create a Data API key with read/write access to your `todoapp.todos` collection.
4. Ensure your cluster has a database and collection:
   - Database: `todoapp`
   - Collection: `todos`

## 2) Configure environment variables

Create a local `.env` file from `.env.example`:

```bash
cp .env.example .env
```

Then fill values:

- `EXPO_PUBLIC_MONGODB_APP_ID`
- `EXPO_PUBLIC_MONGODB_DATA_API_KEY`
- `EXPO_PUBLIC_MONGODB_DATA_SOURCE` (usually your Atlas cluster name, e.g. `Cluster0`)
- `EXPO_PUBLIC_MONGODB_DATABASE`
- `EXPO_PUBLIC_MONGODB_COLLECTION`

> `EXPO_PUBLIC_*` variables are bundled to the client app. Use a scoped/limited Data API key (dev-only key is recommended).

## 3) Run the app

```bash
npm install
npx expo start
```

## Integration notes

- MongoDB calls are centralized in `lib/mongodbDataApi.ts` for better reliability and reuse.
- CRUD operations use Atlas Data API endpoints:
  - `find`
  - `insertOne`
  - `updateOne`
  - `deleteOne`
- UI uses optimistic updates for toggle/delete, and falls back cleanly on errors.
- Errors from Atlas are surfaced in-app to make cluster/config issues visible quickly.
