// src/controllers/authController.js
import { getDatabaseConnection } from '../database.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = 'super-secret-key-change-this-in-production';

// Handle User Registration
export async function register(req, res) {
    try {
        const { username, password } = req.body;

        // Validation: Fields must not be empty
        if (!username || !password) {
            return res.status(400).json({ error: "Username and password are required." });
        }

        const db = await getDatabaseConnection();

        // Check if username already exists
        const existingUser = await db.get('SELECT * FROM users WHERE username = ?', [username]);
        if (existingUser) {
            return res.status(400).json({ error: "Username is already taken." });
        }

        // Securely hash the password using bcrypt
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Insert user record into the database
        await db.run('INSERT INTO users (username, password) VALUES (?, ?)', [username, hashedPassword]);

        return res.status(201).json({ message: "User registered successfully!" });
    } catch (error) {
        return res.status(500).json({ error: "Server error during registration." });
    }
}

// Handle User Login
export async function login(req, res) {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ error: "Username and password are required." });
        }

        const db = await getDatabaseConnection();
        const user = await db.get('SELECT * FROM users WHERE username = ?', [username]);

        // If user not found, or password match fails
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ error: "Invalid username or password." });
        }

        // Generate a secure JWT session token containing user identification
        const token = jwt.sign({ userId: user.id, username: user.username }, JWT_SECRET, { expiresIn: '1h' });

        // Save token securely in an HTTP-only browser cookie
        res.cookie('token', token, { httpOnly: true });
        
        return res.status(200).json({ message: "Login successful!", token });
    } catch (error) {
        return res.status(500).json({ error: "Server error during login." });
    }
}

// Handle User Logout
export async function logout(req, res) {
    res.clearCookie('token');
    return res.status(200).json({ message: "Logged out successfully!" });
}