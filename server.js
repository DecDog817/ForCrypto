const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const validator = require('validator');

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet({
    contentSecurityPolicy: false, // Disable for development, enable in production with proper settings
}));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
});

const commentLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10 // limit each IP to 10 comment posts per windowMs
});

app.use('/api/', limiter);
app.use('/api/comments', commentLimiter);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Database setup
const db = new sqlite3.Database('./comments.db', (err) => {
    if (err) {
        console.error('Error opening database:', err);
    } else {
        console.log('Connected to SQLite database');
        initializeDatabase();
    }
});

// Initialize database tables
function initializeDatabase() {
    db.run(`
        CREATE TABLE IF NOT EXISTS comments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            author TEXT NOT NULL,
            email TEXT,
            text TEXT NOT NULL,
            date DATETIME DEFAULT CURRENT_TIMESTAMP,
            likes INTEGER DEFAULT 0,
            parent_id INTEGER,
            is_reported BOOLEAN DEFAULT 0,
            is_approved BOOLEAN DEFAULT 1,
            ip_address TEXT,
            FOREIGN KEY (parent_id) REFERENCES comments (id)
        )
    `, (err) => {
        if (err) {
            console.error('Error creating comments table:', err);
        } else {
            console.log('Comments table ready');
            insertSampleData();
        }
    });

    db.run(`
        CREATE TABLE IF NOT EXISTS likes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            comment_id INTEGER NOT NULL,
            user_identifier TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (comment_id) REFERENCES comments (id),
            UNIQUE(comment_id, user_identifier)
        )
    `, (err) => {
        if (err) {
            console.error('Error creating likes table:', err);
        } else {
            console.log('Likes table ready');
        }
    });
}

// Insert sample data if table is empty
function insertSampleData() {
    db.get("SELECT COUNT(*) as count FROM comments", (err, row) => {
        if (err) {
            console.error('Error checking comments count:', err);
            return;
        }
        
        if (row.count === 0) {
            const sampleComments = [
                {
                    author: 'Alex Chen',
                    email: 'alex@example.com',
                    text: 'Great analysis on the crypto market! Bitcoin\'s recent surge has been fascinating to watch. Do you think we\'ll see continued growth through Q1?',
                    likes: 12
                },
                {
                    author: 'Jordan Smith',
                    email: 'jordan@example.com',
                    text: 'The DeFi space is evolving rapidly. Layer 2 solutions are really solving the scalability issues we\'ve been facing.',
                    likes: 8
                },
                {
                    author: 'Maria Garcia',
                    email: 'maria@example.com',
                    text: 'Ethereum\'s transition to proof-of-stake has been remarkable. Energy consumption down by 99.95%! This is huge for sustainability.',
                    likes: 15
                }
            ];

            sampleComments.forEach(comment => {
                db.run(
                    "INSERT INTO comments (author, email, text, likes) VALUES (?, ?, ?, ?)",
                    [comment.author, comment.email, comment.text, comment.likes],
                    (err) => {
                        if (err) {
                            console.error('Error inserting sample comment:', err);
                        }
                    }
                );
            });

            // Add a sample reply
            setTimeout(() => {
                db.run(
                    "INSERT INTO comments (author, text, parent_id, likes) VALUES (?, ?, ?, ?)",
                    ['Sarah Miller', 'I think the institutional adoption is a key driver. More companies are adding BTC to their balance sheets.', 1, 5],
                    (err) => {
                        if (err) {
                            console.error('Error inserting sample reply:', err);
                        }
                    }
                );
            }, 1000);
        }
    });
}

// Validation helper
function validateComment(data) {
    const errors = [];
    
    if (!data.author || data.author.trim().length < 2 || data.author.trim().length > 50) {
        errors.push('Author name must be between 2 and 50 characters');
    }
    
    if (data.email && !validator.isEmail(data.email)) {
        errors.push('Invalid email format');
    }
    
    if (!data.text || data.text.trim().length < 1 || data.text.trim().length > 1000) {
        errors.push('Comment text must be between 1 and 1000 characters');
    }
    
    return errors;
}

// API Routes

// Get all comments with pagination
app.get('/api/comments', (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const sort = req.query.sort || 'newest';
    const offset = (page - 1) * limit;
    
    let orderBy = 'date DESC';
    if (sort === 'oldest') {
        orderBy = 'date ASC';
    } else if (sort === 'popular') {
        orderBy = 'likes DESC, date DESC';
    }
    
    // Get total count
    db.get("SELECT COUNT(*) as total FROM comments WHERE parent_id IS NULL AND is_approved = 1", (err, countRow) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        
        // Get comments
        db.all(
            `SELECT * FROM comments 
             WHERE parent_id IS NULL AND is_approved = 1 
             ORDER BY ${orderBy} 
             LIMIT ? OFFSET ?`,
            [limit, offset],
            (err, comments) => {
                if (err) {
                    return res.status(500).json({ error: 'Database error' });
                }
                
                // Get replies for each comment
                const commentIds = comments.map(c => c.id);
                if (commentIds.length > 0) {
                    db.all(
                        `SELECT * FROM comments 
                         WHERE parent_id IN (${commentIds.map(() => '?').join(',')}) 
                         AND is_approved = 1 
                         ORDER BY date ASC`,
                        commentIds,
                        (err, replies) => {
                            if (err) {
                                return res.status(500).json({ error: 'Database error' });
                            }
                            
                            // Organize replies under their parent comments
                            const commentsWithReplies = comments.map(comment => {
                                comment.replies = replies.filter(r => r.parent_id === comment.id);
                                return comment;
                            });
                            
                            res.json({
                                comments: commentsWithReplies,
                                pagination: {
                                    page,
                                    limit,
                                    total: countRow.total,
                                    pages: Math.ceil(countRow.total / limit)
                                }
                            });
                        }
                    );
                } else {
                    res.json({
                        comments: [],
                        pagination: {
                            page,
                            limit,
                            total: countRow.total,
                            pages: Math.ceil(countRow.total / limit)
                        }
                    });
                }
            }
        );
    });
});

// Post a new comment
app.post('/api/comments', (req, res) => {
    const { author, email, text, parent_id } = req.body;
    const errors = validateComment({ author, email, text });
    
    if (errors.length > 0) {
        return res.status(400).json({ errors });
    }
    
    const ip_address = req.ip || req.connection.remoteAddress;
    
    db.run(
        `INSERT INTO comments (author, email, text, parent_id, ip_address) 
         VALUES (?, ?, ?, ?, ?)`,
        [
            validator.escape(author.trim()),
            email ? validator.normalizeEmail(email) : null,
            validator.escape(text.trim()),
            parent_id || null,
            ip_address
        ],
        function(err) {
            if (err) {
                console.error('Error inserting comment:', err);
                return res.status(500).json({ error: 'Failed to post comment' });
            }
            
            db.get("SELECT * FROM comments WHERE id = ?", [this.lastID], (err, comment) => {
                if (err) {
                    return res.status(500).json({ error: 'Failed to retrieve comment' });
                }
                res.status(201).json(comment);
            });
        }
    );
});

// Like/unlike a comment
app.post('/api/comments/:id/like', (req, res) => {
    const commentId = req.params.id;
    const userIdentifier = req.ip || req.connection.remoteAddress;
    
    // Check if user already liked this comment
    db.get(
        "SELECT * FROM likes WHERE comment_id = ? AND user_identifier = ?",
        [commentId, userIdentifier],
        (err, existingLike) => {
            if (err) {
                return res.status(500).json({ error: 'Database error' });
            }
            
            if (existingLike) {
                // Unlike: Remove the like
                db.run(
                    "DELETE FROM likes WHERE comment_id = ? AND user_identifier = ?",
                    [commentId, userIdentifier],
                    (err) => {
                        if (err) {
                            return res.status(500).json({ error: 'Failed to unlike' });
                        }
                        
                        // Update likes count
                        db.run(
                            "UPDATE comments SET likes = likes - 1 WHERE id = ?",
                            [commentId],
                            (err) => {
                                if (err) {
                                    return res.status(500).json({ error: 'Failed to update likes' });
                                }
                                res.json({ liked: false, message: 'Comment unliked' });
                            }
                        );
                    }
                );
            } else {
                // Like: Add a like
                db.run(
                    "INSERT INTO likes (comment_id, user_identifier) VALUES (?, ?)",
                    [commentId, userIdentifier],
                    (err) => {
                        if (err) {
                            return res.status(500).json({ error: 'Failed to like' });
                        }
                        
                        // Update likes count
                        db.run(
                            "UPDATE comments SET likes = likes + 1 WHERE id = ?",
                            [commentId],
                            (err) => {
                                if (err) {
                                    return res.status(500).json({ error: 'Failed to update likes' });
                                }
                                res.json({ liked: true, message: 'Comment liked' });
                            }
                        );
                    }
                );
            }
        }
    );
});

// Report a comment
app.post('/api/comments/:id/report', (req, res) => {
    const commentId = req.params.id;
    const { reason } = req.body;
    
    db.run(
        "UPDATE comments SET is_reported = 1 WHERE id = ?",
        [commentId],
        (err) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to report comment' });
            }
            
            // In a real application, you might want to:
            // - Send an email to moderators
            // - Log the report with more details
            // - Track who reported it
            
            res.json({ message: 'Comment reported successfully' });
        }
    );
});

// Delete a comment (would require authentication in production)
app.delete('/api/comments/:id', (req, res) => {
    const commentId = req.params.id;
    
    // In production, verify user has permission to delete
    // For now, we'll just soft delete by setting is_approved to 0
    
    db.run(
        "UPDATE comments SET is_approved = 0 WHERE id = ? OR parent_id = ?",
        [commentId, commentId],
        (err) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to delete comment' });
            }
            res.json({ message: 'Comment deleted successfully' });
        }
    );
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Serve the main HTML file
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log('Press Ctrl+C to stop the server');
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\nShutting down server...');
    db.close((err) => {
        if (err) {
            console.error('Error closing database:', err);
        } else {
            console.log('Database connection closed');
        }
        process.exit(0);
    });
});