// server.js
import express from 'express';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';
import { initializeDatabase } from './src/database.js';
import { register, login, logout } from './src/controllers/authController.js';
import { createTask, getTasks, updateTaskStatus, deleteTask } from './src/controllers/taskController.js';
import { authenticateToken } from './src/middleware/authMiddleware.js';

const app = express();
const PORT = 3000;

// Configurations to allow the app to process static frontend files
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middlewares
app.use(express.json()); // Accepts and structuralizes raw JSON input bodies
app.use(cookieParser()); // Processes stored web verification cookies
app.use(express.static(path.join(__dirname, 'public'))); // Serves visual interfaces automatically

// Initialize SQLite Tables Database
initializeDatabase();

// --- API ROUTES ---

// Authentication Endpoints
app.post('/api/auth/register', register);
app.post('/api/auth/login', login);
app.post('/api/auth/logout', logout);

// Protected Task CRUD Endpoints
app.post('/api/tasks', authenticateToken, createTask);
app.get('/api/tasks', authenticateToken, getTasks);
app.put('/api/tasks/:id', authenticateToken, updateTaskStatus);
app.delete('/api/tasks/:id', authenticateToken, deleteTask);

// Start the Application Listener
app.listen(PORT, () => {
    console.log(`Server running successfully at http://localhost:${PORT}`);
});