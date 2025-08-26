import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { z } from 'zod';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

const TodoSchema = z.object({
  title: z.string().min(1),
  completed: z.boolean().optional().default(false)
});

let todos = [];
let id = 1;

app.get('/', (req,res)=> res.json({ok:true, name:'todo-api', endpoints:['GET /todos','POST /todos','PATCH /todos/:id','DELETE /todos/:id']}));

app.get('/todos', (req, res) => {
  res.json(todos);
});

app.post('/todos', (req, res) => {
  const parsed = TodoSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error.format());
  const todo = { id: id++, ...parsed.data };
  todos.push(todo);
  res.status(201).json(todo);
});

app.patch('/todos/:id', (req, res) => {
  const todo = todos.find(t => t.id === Number(req.params.id));
  if (!todo) return res.status(404).json({error: 'Not found'});
  if (typeof req.body.title === 'string') todo.title = req.body.title;
  if (typeof req.body.completed === 'boolean') todo.completed = req.body.completed;
  res.json(todo);
});

app.delete('/todos/:id', (req, res) => {
  const before = todos.length;
  todos = todos.filter(t => t.id !== Number(req.params.id));
  if (todos.length === before) return res.status(404).json({error:'Not found'});
  res.status(204).send();
});

app.listen(PORT, () => console.log(`todo-api listening on ${PORT}`));
