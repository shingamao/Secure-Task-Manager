// src/middleware/authMiddleware.js
import jwt from 'jsonwebtoken';

const JWT_SECRET = 'super-secret-key-change-this-in-production';

export function authenticateToken(req, res, next) {
    // Attempt to read token from cookies or the Authorization Request Header
    const token = req.cookies.token || req.headers['authorization']?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: "Access denied. Please log in first." });
    }

    try {
        // Verify token authenticity
        const verified = jwt.verify(token, JWT_SECRET);
        req.user = verified; // Attach user info to request object
        next(); // Move forward to the requested route
    } catch (error) {
        return res.status(403).json({ error: "Invalid or expired session token." });
    }
}