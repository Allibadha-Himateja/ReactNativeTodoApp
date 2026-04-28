import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import {
  createTodo,
  fetchTodos,
  removeTodo,
  setTodoCompleted,
  type TodoDocument,
} from '@/lib/mongodbDataApi';

export default function HomeScreen() {
  const [todos, setTodos] = useState<TodoDocument[]>([]);
  const [newTitle, setNewTitle] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const loadTodos = useCallback(async (refresh = false) => {
    setError('');

    if (refresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    try {
      const documents = await fetchTodos();
      setTodos(documents);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Could not load todos from MongoDB.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  const pendingCount = useMemo(() => todos.filter((todo) => !todo.completed).length, [todos]);

  const onCreate = useCallback(async () => {
    if (isSaving) {
      return;
    }

    setError('');
    setIsSaving(true);

    try {
      const newTodo = await createTodo(newTitle);
      setTodos((current) => [newTodo, ...current]);
      setNewTitle('');
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : 'Could not save todo to MongoDB.');
    } finally {
      setIsSaving(false);
    }
  }, [isSaving, newTitle]);

  const onToggle = useCallback(async (todo: TodoDocument) => {
    setError('');

    const nextCompleted = !todo.completed;
    setTodos((current) =>
      current.map((item) => (item._id === todo._id ? { ...item, completed: nextCompleted } : item)),
    );

    try {
      await setTodoCompleted(todo._id, nextCompleted);
    } catch (toggleError) {
      setTodos((current) =>
        current.map((item) => (item._id === todo._id ? { ...item, completed: todo.completed } : item)),
      );
      setError(toggleError instanceof Error ? toggleError.message : 'Could not update todo in MongoDB.');
    }
  }, []);

  const onDelete = useCallback(async (todo: TodoDocument) => {
    setError('');

    const previous = todos;
    setTodos((current) => current.filter((item) => item._id !== todo._id));

    try {
      await removeTodo(todo._id);
    } catch (deleteError) {
      setTodos(previous);
      setError(deleteError instanceof Error ? deleteError.message : 'Could not delete todo from MongoDB.');
    }
  }, [todos]);

  useEffect(() => {
    void loadTodos();
  }, [loadTodos]);

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#D2E6F2', dark: '#13212A' }}
      headerImage={<View style={styles.headerArt} />}>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">MongoDB Todos</ThemedText>
        <ThemedText>{pendingCount} pending</ThemedText>
      </ThemedView>

      <ThemedView style={styles.card}>
        <ThemedText type="subtitle">Add Todo</ThemedText>
        <TextInput
          placeholder="Write a task"
          value={newTitle}
          onChangeText={setNewTitle}
          style={styles.input}
          autoCapitalize="sentences"
        />
        <Pressable onPress={onCreate} style={styles.primaryButton} disabled={isSaving}>
          <ThemedText style={styles.buttonLabel}>{isSaving ? 'Saving...' : 'Save to MongoDB'}</ThemedText>
        </Pressable>
      </ThemedView>

      <ThemedView style={styles.card}>
        <View style={styles.listHeader}>
          <ThemedText type="subtitle">Todo List</ThemedText>
          <Pressable onPress={() => loadTodos(true)}>
            <ThemedText type="link">Refresh</ThemedText>
          </Pressable>
        </View>

        {error ? <ThemedText style={styles.errorText}>{error}</ThemedText> : null}

        {isLoading ? (
          <ActivityIndicator />
        ) : (
          <FlatList
            data={todos}
            keyExtractor={(item) => item._id}
            scrollEnabled={false}
            refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={() => loadTodos(true)} />}
            ListEmptyComponent={<ThemedText>No todos yet. Add one above.</ThemedText>}
            renderItem={({ item }) => (
              <View style={styles.todoRow}>
                <Pressable onPress={() => onToggle(item)} style={styles.todoMain}>
                  <ThemedText style={item.completed ? styles.todoCompleted : undefined}>{item.title}</ThemedText>
                </Pressable>
                <Pressable onPress={() => onDelete(item)} hitSlop={12}>
                  <ThemedText style={styles.deleteText}>Delete</ThemedText>
                </Pressable>
              </View>
            )}
          />
        )}
      </ThemedView>

      <Pressable onPress={() => loadTodos()} style={styles.secondaryButton}>
        <ThemedText style={styles.buttonLabel}>Load Todos From Cluster</ThemedText>
      </Pressable>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  headerArt: {
    backgroundColor: '#67A3C6',
    width: '100%',
    height: 180,
  },
  titleContainer: {
    gap: 4,
    marginBottom: 10,
  },
  card: {
    gap: 10,
    marginBottom: 14,
    padding: 12,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#8095A2',
  },
  input: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#92A5B1',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    color: '#0D1B23',
    backgroundColor: '#FFFFFF',
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#0F6FA8',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  secondaryButton: {
    backgroundColor: '#274457',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  buttonLabel: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  errorText: {
    color: '#CF2626',
  },
  todoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#A8BAC5',
  },
  todoMain: {
    flex: 1,
    marginRight: 10,
  },
  todoCompleted: {
    textDecorationLine: 'line-through',
    opacity: 0.6,
  },
  deleteText: {
    color: '#D64242',
    fontWeight: '600',
  },
});
