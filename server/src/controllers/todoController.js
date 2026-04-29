const Todo = require('../models/Todo');

exports.getTodos = async (_req, res) => {
  const todos = await Todo.find().sort({ createdAt: -1 });
  res.json(todos);
};

exports.createTodo = async (req, res) => {
  const { title } = req.body;

  if (!title?.trim()) {
    return res.status(400).json({ message: 'Title is required.' });
  }

  const todo = await Todo.create({ title: title.trim() });
  return res.status(201).json(todo);
};

exports.updateTodo = async (req, res) => {
  const { id } = req.params;

  const updated = await Todo.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!updated) {
    return res.status(404).json({ message: 'Todo not found.' });
  }

  return res.json(updated);
};

exports.deleteTodo = async (req, res) => {
  const { id } = req.params;

  const deleted = await Todo.findByIdAndDelete(id);

  if (!deleted) {
    return res.status(404).json({ message: 'Todo not found.' });
  }

  return res.status(204).send();
};
