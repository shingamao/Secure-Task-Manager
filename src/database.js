// src/database.js
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

// This function connects to the local database file and configures it
export async function getDatabaseConnection() {
    return open({
        filename: './database.db',
        driver: sqlite3.Database
    });
}

// This function creates tables if they do not exist yet
export async function initializeDatabase() {
    const db = await getDatabaseConnection();
    
    // Create Users table
    await db.exec(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL
        )
    `);

    // Create Tasks table
    await db.exec(`
        CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            title TEXT NOT NULL,
            status TEXT DEFAULT 'pending',
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    `);
    
    console.log("Database tables initialized successfully!");
}