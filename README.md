# ForCrypto Comment System

A modern, feature-rich comment system designed specifically for the ForCrypto cryptocurrency website. This system provides a complete solution for user engagement with a beautiful dark-themed UI optimized for crypto enthusiasts.

## 🚀 Features

### Core Functionality
- **Post Comments**: Users can share their thoughts with name and optional email
- **Reply System**: Nested replies to create threaded discussions
- **Like/Unlike**: Interactive like system with real-time updates
- **Character Counter**: Live character count for comment text (1000 char limit)
- **Sorting Options**: Sort comments by newest, oldest, or most popular
- **Pagination**: Load more comments as needed for better performance

### User Experience
- **Beautiful Dark Theme**: Crypto-themed design with orange/gold accents
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile devices
- **Toast Notifications**: Elegant feedback for user actions
- **Smooth Animations**: Polished interactions and transitions
- **Local Storage**: Comments persist locally for offline functionality
- **Sample Data**: Pre-populated with crypto-related discussion examples

### Backend Features
- **SQLite Database**: Lightweight, file-based database for easy deployment
- **RESTful API**: Clean API endpoints for all comment operations
- **Rate Limiting**: Protection against spam and abuse
- **Input Validation**: Server-side validation and sanitization
- **Security Headers**: Helmet.js for enhanced security
- **CORS Support**: Ready for cross-origin requests

## 📦 Installation

### Prerequisites
- Node.js (v14.0.0 or higher)
- npm (v6.0.0 or higher)

### Quick Start

1. **Clone or download the project**
```bash
cd /workspace
```

2. **Install dependencies**
```bash
npm install
```

3. **Start the server**
```bash
npm start
```

4. **Open in browser**
Navigate to `http://localhost:3000`

### Development Mode
For auto-restart on file changes:
```bash
npm run dev
```

## 🎨 Frontend Structure

### Files
- `index.html` - Main HTML structure with comment section UI
- `styles.css` - Modern CSS with dark theme and responsive design
- `script.js` - Client-side JavaScript for interactive features

### Key Components
- Comment form with validation
- Comment list with sorting
- Reply system
- Like/unlike functionality
- Load more pagination
- Toast notifications

## 🔧 Backend Structure

### Server (`server.js`)
- Express.js application
- SQLite database integration
- RESTful API endpoints
- Security middleware

### Database Schema

**Comments Table**
```sql
- id (PRIMARY KEY)
- author (TEXT)
- email (TEXT)
- text (TEXT)
- date (DATETIME)
- likes (INTEGER)
- parent_id (INTEGER) - for replies
- is_reported (BOOLEAN)
- is_approved (BOOLEAN)
- ip_address (TEXT)
```

**Likes Table**
```sql
- id (PRIMARY KEY)
- comment_id (INTEGER)
- user_identifier (TEXT)
- created_at (DATETIME)
```

## 🌐 API Endpoints

### Get Comments
```
GET /api/comments?page=1&limit=10&sort=newest
```
Returns paginated comments with replies

### Post Comment
```
POST /api/comments
Body: { author, email, text, parent_id }
```
Creates a new comment or reply

### Like/Unlike Comment
```
POST /api/comments/:id/like
```
Toggles like status for a comment

### Report Comment
```
POST /api/comments/:id/report
Body: { reason }
```
Reports a comment for moderation

### Delete Comment
```
DELETE /api/comments/:id
```
Soft deletes a comment (sets is_approved to false)

### Health Check
```
GET /api/health
```
Returns server status

## 🛠️ Configuration

### Environment Variables (Optional)
```bash
PORT=3000  # Server port (default: 3000)
```

### Customization Options

1. **Change Theme Colors**: Edit CSS variables in `styles.css`
```css
:root {
    --primary-color: #f7931a;  /* Bitcoin orange */
    --secondary-color: #627eea; /* Ethereum blue */
    /* ... more color variables */
}
```

2. **Adjust Rate Limits**: Modify in `server.js`
```javascript
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // requests per window
});
```

3. **Comments Per Page**: Change in `script.js`
```javascript
this.commentsPerPage = 5; // Default is 5
```

## 🔒 Security Features

- **Input Sanitization**: XSS protection using validator.js
- **Rate Limiting**: Prevents spam and abuse
- **Helmet.js**: Sets various HTTP headers for security
- **CORS Configuration**: Control cross-origin access
- **SQL Injection Prevention**: Parameterized queries
- **IP Tracking**: For like uniqueness and moderation

## 📱 Browser Compatibility

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🚦 Running in Production

### Recommendations

1. **Enable HTTPS**: Use a reverse proxy (nginx/Apache) with SSL
2. **Environment Variables**: Store sensitive config in .env file
3. **Database Backup**: Regular SQLite database backups
4. **Monitoring**: Add logging and monitoring tools
5. **CDN**: Serve static assets through a CDN
6. **Authentication**: Add admin authentication for moderation

### Production Checklist
- [ ] Enable Helmet CSP in production
- [ ] Set up proper CORS origins
- [ ] Configure production database
- [ ] Set up monitoring/logging
- [ ] Enable HTTPS
- [ ] Set up backup strategy
- [ ] Configure firewall rules
- [ ] Set up CI/CD pipeline

## 🤝 Contributing

Feel free to customize and extend this comment system for your needs. Some ideas for enhancement:

- User authentication system
- Admin moderation panel
- Email notifications
- Rich text editor
- Image/GIF support
- Voting system (upvote/downvote)
- User profiles and avatars
- Real-time updates with WebSockets
- Export comments to CSV/JSON
- Advanced spam detection

## 📄 License

MIT License - Feel free to use this in your projects!

## 🆘 Troubleshooting

### Common Issues

**Port already in use**
```bash
# Change port in server.js or use environment variable
PORT=3001 npm start
```

**Database locked error**
- Make sure only one instance of the server is running
- Delete `comments.db` to reset the database

**Dependencies installation fails**
```bash
# Clear npm cache and reinstall
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

**Comments not persisting**
- Check browser's local storage settings
- Ensure cookies/storage is not blocked
- Check database file permissions

## 📞 Support

For issues or questions about the ForCrypto comment system, please check:
1. This README documentation
2. Code comments in the source files
3. Browser console for client-side errors
4. Server console for backend errors

---

**Built with ❤️ for the crypto community**