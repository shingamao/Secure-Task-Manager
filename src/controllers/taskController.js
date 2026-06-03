// src/controllers/taskController.js
import { getDatabaseConnection } from '../database.js';

// CREATE: Add a new task
export async function createTask(req, res) {
    try {
        const { title } = req.body;
        if (!title || title.trim() === "") {
            return res.status(400).json({ error: "Task title cannot be empty." });
        }

        const db = await getDatabaseConnection();
        const result = await db.run(
            'INSERT INTO tasks (user_id, title, status) VALUES (?, ?, ?)',
            [req.user.userId, title, 'pending']
        );

        return res.status(201).json({
            message: "Task created successfully!",
            task: { id: result.lastID, title, status: 'pending' }
        });
    } catch (error) {
        return res.status(500).json({ error: "Failed to create task." });
    }
}

// READ: Fetch all tasks belonging to the logged-in user
export async function getTasks(req, res) {
    try {
        const db = await getDatabaseConnection();
        const tasks = await db.all('SELECT * FROM tasks WHERE user_id = ?', [req.user.userId]);
        return res.status(200).json(tasks);
    } catch (error) {
        return res.status(500).json({ error: "Failed to fetch tasks." });
    }
}

// UPDATE: Modify the completion status of a task
export async function updateTaskStatus(req, res) {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (status !== 'pending' && status !== 'completed') {
            return res.status(400).json({ error: "Status must be either 'pending' or 'completed'." });
        }

        const db = await getDatabaseConnection();
        
        // Ensure task exists and belongs to the active user
        const task = await db.get('SELECT * FROM tasks WHERE id = ? AND user_id = ?', [id, req.user.userId]);
        if (!task) {
            return res.status(404).json({ error: "Task not found." });
        }

        await db.run('UPDATE tasks SET status = ? WHERE id = ?', [status, id]);
        return res.status(200).json({ message: "Task updated successfully!" });
    } catch (error) {
        return res.status(500).json({ error: "Failed to update task." });
    }
}

// DELETE: Safely purge an existing task
export async function deleteTask(req, res) {
    try {
        const { id } = req.params;
        const db = await getDatabaseConnection();

        const task = await db.get('SELECT * FROM tasks WHERE id = ? AND user_id = ?', [id, req.user.userId]);
        if (!task) {
            return res.status(404).json({ error: "Task not found." });
        }

        await db.run('DELETE FROM tasks WHERE id = ?', [id]);
        return res.status(200).json({ message: "Task deleted successfully!" });
    } catch (error) {
        return res.status(500).json({ error: "Failed to delete task." });
    }
}