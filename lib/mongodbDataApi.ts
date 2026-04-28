const DATA_API_BASE_URL = 'https://data.mongodb-api.com/app';

type MongoDbAction = 'find' | 'insertOne' | 'updateOne' | 'deleteOne';

type MongoDbConfig = {
  appId: string;
  apiKey: string;
  dataSource: string;
  database: string;
  collection: string;
};

type FindResponse<T> = {
  documents: T[];
};

type InsertOneResponse = {
  insertedId: string;
};

type UpdateOneResponse = {
  matchedCount: number;
  modifiedCount: number;
};

type DeleteOneResponse = {
  deletedCount: number;
};

export type TodoDocument = {
  _id: string;
  title: string;
  completed: boolean;
  createdAt: string;
};

const getConfig = (): MongoDbConfig => {
  const appId = process.env.EXPO_PUBLIC_MONGODB_APP_ID;
  const apiKey = process.env.EXPO_PUBLIC_MONGODB_DATA_API_KEY;
  const dataSource = process.env.EXPO_PUBLIC_MONGODB_DATA_SOURCE;
  const database = process.env.EXPO_PUBLIC_MONGODB_DATABASE;
  const collection = process.env.EXPO_PUBLIC_MONGODB_COLLECTION;

  if (!appId || !apiKey || !dataSource || !database || !collection) {
    throw new Error(
      'Missing MongoDB Data API env vars. Set EXPO_PUBLIC_MONGODB_APP_ID, EXPO_PUBLIC_MONGODB_DATA_API_KEY, EXPO_PUBLIC_MONGODB_DATA_SOURCE, EXPO_PUBLIC_MONGODB_DATABASE, EXPO_PUBLIC_MONGODB_COLLECTION.',
    );
  }

  return { appId, apiKey, dataSource, database, collection };
};

const callMongo = async <TResponse>(action: MongoDbAction, body: Record<string, unknown>) => {
  const config = getConfig();

  const response = await fetch(`${DATA_API_BASE_URL}/${config.appId}/endpoint/data/v1/action/${action}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-key': config.apiKey,
    },
    body: JSON.stringify({
      dataSource: config.dataSource,
      database: config.database,
      collection: config.collection,
      ...body,
    }),
  });

  const json = (await response.json()) as { error?: string; error_code?: string } & TResponse;

  if (!response.ok || json.error) {
    throw new Error(json.error ?? `MongoDB request failed with status ${response.status}`);
  }

  return json;
};

export const fetchTodos = async () => {
  const result = await callMongo<FindResponse<TodoDocument>>('find', {
    filter: {},
    sort: { createdAt: -1 },
    limit: 100,
  });

  return result.documents;
};

export const createTodo = async (title: string) => {
  const cleanedTitle = title.trim();

  if (!cleanedTitle) {
    throw new Error('Todo title cannot be empty.');
  }

  const now = new Date().toISOString();
  const result = await callMongo<InsertOneResponse>('insertOne', {
    document: {
      title: cleanedTitle,
      completed: false,
      createdAt: now,
    },
  });

  return {
    _id: result.insertedId,
    title: cleanedTitle,
    completed: false,
    createdAt: now,
  } satisfies TodoDocument;
};

export const setTodoCompleted = async (id: string, completed: boolean) => {
  const result = await callMongo<UpdateOneResponse>('updateOne', {
    filter: { _id: { $oid: id } },
    update: { $set: { completed } },
  });

  if (result.matchedCount === 0) {
    throw new Error('Todo not found in the database.');
  }
};

export const removeTodo = async (id: string) => {
  const result = await callMongo<DeleteOneResponse>('deleteOne', {
    filter: { _id: { $oid: id } },
  });

  if (result.deletedCount === 0) {
    throw new Error('Todo not found in the database.');
  }
};
