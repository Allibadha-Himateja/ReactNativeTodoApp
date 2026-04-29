import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type Todo = {
  _id: string;
  title: string;
  completed: boolean;
};

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000/api';

export default function TodoScreen() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchTodos = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/todos`);
      const data = await response.json();
      setTodos(data);
    } catch {
      Alert.alert('Error', 'Could not load todos. Check API URL and backend server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  const createTodo = async () => {
    if (!title.trim()) return;

    try {
      const response = await fetch(`${API_URL}/todos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim() }),
      });

      if (!response.ok) throw new Error('Create failed');

      setTitle('');
      fetchTodos();
    } catch {
      Alert.alert('Error', 'Could not create todo.');
    }
  };

  const toggleTodo = async (todo: Todo) => {
    try {
      const response = await fetch(`${API_URL}/todos/${todo._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !todo.completed }),
      });

      if (!response.ok) throw new Error('Update failed');

      fetchTodos();
    } catch {
      Alert.alert('Error', 'Could not update todo.');
    }
  };

  const deleteTodo = async (id: string) => {
    try {
      const response = await fetch(`${API_URL}/todos/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Delete failed');

      fetchTodos();
    } catch {
      Alert.alert('Error', 'Could not delete todo.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Todo App</Text>
      <View style={styles.row}>
        <TextInput
          style={styles.input}
          placeholder="Add todo"
          value={title}
          onChangeText={setTitle}
        />
        <Pressable style={styles.addBtn} onPress={createTodo}>
          <Text style={styles.btnText}>Add</Text>
        </Pressable>
      </View>

      <Pressable style={styles.refreshBtn} onPress={fetchTodos}>
        <Text style={styles.refreshText}>{loading ? 'Loading...' : 'Refresh'}</Text>
      </Pressable>

      <FlatList
        data={todos}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <View style={styles.todoRow}>
            <Pressable onPress={() => toggleTodo(item)} style={styles.todoTextWrap}>
              <Text style={[styles.todoText, item.completed && styles.completed]}>{item.title}</Text>
            </Pressable>
            <Pressable onPress={() => deleteTodo(item._id)}>
              <Text style={styles.deleteText}>Delete</Text>
            </Pressable>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No todos yet.</Text>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  title: { fontSize: 28, fontWeight: '700', marginBottom: 16 },
  row: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  input: { flex: 1, borderWidth: 1, borderColor: '#ddd', borderRadius: 8, paddingHorizontal: 12, height: 44 },
  addBtn: { backgroundColor: '#111', paddingHorizontal: 16, justifyContent: 'center', borderRadius: 8 },
  btnText: { color: '#fff', fontWeight: '600' },
  refreshBtn: { marginBottom: 12 },
  refreshText: { color: '#444' },
  todoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingVertical: 12,
  },
  todoTextWrap: { flex: 1 },
  todoText: { fontSize: 16 },
  completed: { textDecorationLine: 'line-through', color: '#888' },
  deleteText: { color: '#d11a2a', fontWeight: '600' },
  empty: { color: '#777', marginTop: 24, textAlign: 'center' },
});
