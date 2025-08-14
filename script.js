// Comment System JavaScript
class CommentSystem {
    constructor() {
        this.comments = [];
        this.currentSort = 'newest';
        this.commentsPerPage = 5;
        this.currentPage = 1;
        this.init();
    }

    init() {
        this.loadComments();
        this.setupEventListeners();
        this.updateCommentCount();
        this.renderComments();
    }

    setupEventListeners() {
        // Comment form submission
        const commentForm = document.getElementById('commentForm');
        commentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleCommentSubmit();
        });

        // Character counter
        const commentText = document.getElementById('commentText');
        const charCount = document.getElementById('charCount');
        commentText.addEventListener('input', () => {
            charCount.textContent = commentText.value.length;
        });

        // Sort dropdown
        const sortSelect = document.getElementById('sortSelect');
        sortSelect.addEventListener('change', (e) => {
            this.currentSort = e.target.value;
            this.currentPage = 1;
            this.renderComments();
        });

        // Load more button
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', () => {
                this.currentPage++;
                this.renderComments(true);
            });
        }
    }

    handleCommentSubmit() {
        const userName = document.getElementById('userName').value.trim();
        const userEmail = document.getElementById('userEmail').value.trim();
        const commentText = document.getElementById('commentText').value.trim();

        if (!userName || !commentText) {
            this.showToast('Please fill in all required fields', 'error');
            return;
        }

        const newComment = {
            id: this.generateId(),
            author: userName,
            email: userEmail,
            text: commentText,
            date: new Date().toISOString(),
            likes: 0,
            liked: false,
            replies: []
        };

        this.comments.unshift(newComment);
        this.saveComments();
        this.renderComments();
        this.updateCommentCount();
        this.resetForm();
        this.showToast('Comment posted successfully!');
    }

    generateId() {
        return 'comment_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    resetForm() {
        document.getElementById('commentForm').reset();
        document.getElementById('charCount').textContent = '0';
    }

    loadComments() {
        const savedComments = localStorage.getItem('forCryptoComments');
        if (savedComments) {
            this.comments = JSON.parse(savedComments);
        } else {
            // Load sample comments for demo
            this.comments = this.getSampleComments();
        }
    }

    saveComments() {
        localStorage.setItem('forCryptoComments', JSON.stringify(this.comments));
    }

    getSampleComments() {
        return [
            {
                id: 'sample_1',
                author: 'Alex Chen',
                email: 'alex@example.com',
                text: 'Great analysis on the crypto market! Bitcoin\'s recent surge has been fascinating to watch. Do you think we\'ll see continued growth through Q1?',
                date: new Date(Date.now() - 86400000).toISOString(),
                likes: 12,
                liked: false,
                replies: [
                    {
                        id: 'reply_1',
                        author: 'Sarah Miller',
                        text: 'I think the institutional adoption is a key driver. More companies are adding BTC to their balance sheets.',
                        date: new Date(Date.now() - 43200000).toISOString(),
                        likes: 5,
                        liked: false
                    }
                ]
            },
            {
                id: 'sample_2',
                author: 'Jordan Smith',
                email: 'jordan@example.com',
                text: 'The DeFi space is evolving rapidly. Layer 2 solutions are really solving the scalability issues we\'ve been facing.',
                date: new Date(Date.now() - 172800000).toISOString(),
                likes: 8,
                liked: false,
                replies: []
            },
            {
                id: 'sample_3',
                author: 'Maria Garcia',
                email: 'maria@example.com',
                text: 'Ethereum\'s transition to proof-of-stake has been remarkable. Energy consumption down by 99.95%! This is huge for sustainability.',
                date: new Date(Date.now() - 259200000).toISOString(),
                likes: 15,
                liked: false,
                replies: []
            }
        ];
    }

    sortComments(comments) {
        const sorted = [...comments];
        switch (this.currentSort) {
            case 'newest':
                return sorted.sort((a, b) => new Date(b.date) - new Date(a.date));
            case 'oldest':
                return sorted.sort((a, b) => new Date(a.date) - new Date(b.date));
            case 'popular':
                return sorted.sort((a, b) => b.likes - a.likes);
            default:
                return sorted;
        }
    }

    renderComments(append = false) {
        const commentsList = document.getElementById('commentsList');
        const sortedComments = this.sortComments(this.comments);
        const startIndex = append ? 0 : 0;
        const endIndex = this.currentPage * this.commentsPerPage;
        const commentsToShow = sortedComments.slice(startIndex, endIndex);

        if (!append) {
            commentsList.innerHTML = '';
        }

        if (commentsToShow.length === 0) {
            commentsList.innerHTML = `
                <div class="no-comments">
                    <i class="fas fa-comment-slash"></i>
                    <p>No comments yet. Be the first to share your thoughts!</p>
                </div>
            `;
            document.getElementById('loadMoreContainer').style.display = 'none';
            return;
        }

        // Remove "no comments" message if it exists
        const noComments = commentsList.querySelector('.no-comments');
        if (noComments) {
            noComments.remove();
        }

        commentsToShow.forEach(comment => {
            if (!append || !document.getElementById(comment.id)) {
                const commentElement = this.createCommentElement(comment);
                commentsList.appendChild(commentElement);
            }
        });

        // Show/hide load more button
        const loadMoreContainer = document.getElementById('loadMoreContainer');
        if (sortedComments.length > endIndex) {
            loadMoreContainer.style.display = 'block';
        } else {
            loadMoreContainer.style.display = 'none';
        }
    }

    createCommentElement(comment) {
        const template = document.getElementById('commentTemplate');
        const commentElement = template.content.cloneNode(true);
        const article = commentElement.querySelector('.comment-item');
        
        article.id = comment.id;
        commentElement.querySelector('.comment-author').textContent = comment.author;
        commentElement.querySelector('.comment-date').textContent = this.formatDate(comment.date);
        commentElement.querySelector('.comment-text').textContent = comment.text;
        
        // Like button
        const likeBtn = commentElement.querySelector('.like-btn');
        likeBtn.dataset.commentId = comment.id;
        likeBtn.querySelector('.like-count').textContent = comment.likes;
        if (comment.liked) {
            likeBtn.classList.add('liked');
        }
        likeBtn.addEventListener('click', () => this.handleLike(comment.id));

        // Reply button
        const replyBtn = commentElement.querySelector('.reply-btn');
        replyBtn.dataset.commentId = comment.id;
        replyBtn.addEventListener('click', () => this.handleReplyClick(comment.id));

        // Report button
        const reportBtn = commentElement.querySelector('.report-btn');
        reportBtn.dataset.commentId = comment.id;
        reportBtn.addEventListener('click', () => this.handleReport(comment.id));

        // Render replies if any
        if (comment.replies && comment.replies.length > 0) {
            const repliesContainer = commentElement.querySelector('.replies-container');
            repliesContainer.style.display = 'block';
            comment.replies.forEach(reply => {
                const replyElement = this.createReplyElement(reply, comment.id);
                repliesContainer.appendChild(replyElement);
            });
        }

        return commentElement;
    }

    createReplyElement(reply, parentId) {
        const replyDiv = document.createElement('div');
        replyDiv.className = 'reply-item';
        replyDiv.innerHTML = `
            <div class="comment-header-info">
                <h4 class="comment-author">${reply.author}</h4>
                <span class="comment-date">${this.formatDate(reply.date)}</span>
            </div>
            <p class="comment-text">${reply.text}</p>
            <div class="comment-actions">
                <button class="action-btn like-btn ${reply.liked ? 'liked' : ''}" data-reply-id="${reply.id}" data-parent-id="${parentId}">
                    <i class="far fa-thumbs-up"></i>
                    <span class="like-count">${reply.likes}</span>
                </button>
            </div>
        `;

        const likeBtn = replyDiv.querySelector('.like-btn');
        likeBtn.addEventListener('click', () => this.handleReplyLike(parentId, reply.id));

        return replyDiv;
    }

    handleReplyClick(commentId) {
        const commentElement = document.getElementById(commentId);
        const repliesContainer = commentElement.querySelector('.replies-container');
        
        // Check if reply form already exists
        if (repliesContainer.querySelector('.reply-form')) {
            return;
        }

        repliesContainer.style.display = 'block';
        
        const template = document.getElementById('replyFormTemplate');
        const replyForm = template.content.cloneNode(true);
        
        const form = replyForm.querySelector('.reply-form');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleReplySubmit(commentId, form);
        });

        const cancelBtn = replyForm.querySelector('.reply-cancel-btn');
        cancelBtn.addEventListener('click', () => {
            form.remove();
            if (repliesContainer.children.length === 0) {
                repliesContainer.style.display = 'none';
            }
        });

        repliesContainer.insertBefore(replyForm, repliesContainer.firstChild);
    }

    handleReplySubmit(commentId, form) {
        const name = form.querySelector('.reply-name').value.trim();
        const text = form.querySelector('.reply-text').value.trim();

        if (!name || !text) {
            this.showToast('Please fill in all fields', 'error');
            return;
        }

        const comment = this.comments.find(c => c.id === commentId);
        if (!comment) return;

        const newReply = {
            id: this.generateId(),
            author: name,
            text: text,
            date: new Date().toISOString(),
            likes: 0,
            liked: false
        };

        if (!comment.replies) {
            comment.replies = [];
        }
        comment.replies.push(newReply);
        
        this.saveComments();
        
        // Add reply to DOM
        const repliesContainer = document.getElementById(commentId).querySelector('.replies-container');
        const replyElement = this.createReplyElement(newReply, commentId);
        repliesContainer.appendChild(replyElement);
        
        // Remove form
        form.remove();
        
        this.showToast('Reply posted successfully!');
    }

    handleLike(commentId) {
        const comment = this.comments.find(c => c.id === commentId);
        if (!comment) return;

        if (comment.liked) {
            comment.likes--;
            comment.liked = false;
        } else {
            comment.likes++;
            comment.liked = true;
        }

        this.saveComments();
        
        // Update UI
        const commentElement = document.getElementById(commentId);
        const likeBtn = commentElement.querySelector('.like-btn');
        const likeCount = likeBtn.querySelector('.like-count');
        
        likeBtn.classList.toggle('liked');
        likeCount.textContent = comment.likes;
    }

    handleReplyLike(parentId, replyId) {
        const comment = this.comments.find(c => c.id === parentId);
        if (!comment || !comment.replies) return;

        const reply = comment.replies.find(r => r.id === replyId);
        if (!reply) return;

        if (reply.liked) {
            reply.likes--;
            reply.liked = false;
        } else {
            reply.likes++;
            reply.liked = true;
        }

        this.saveComments();
        
        // Update UI
        const replyBtn = document.querySelector(`[data-reply-id="${replyId}"]`);
        if (replyBtn) {
            replyBtn.classList.toggle('liked');
            replyBtn.querySelector('.like-count').textContent = reply.likes;
        }
    }

    handleReport(commentId) {
        if (confirm('Are you sure you want to report this comment?')) {
            this.showToast('Comment reported. Thank you for helping keep our community safe.');
            // In a real application, this would send a report to the backend
            console.log('Reported comment:', commentId);
        }
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
        const diffMinutes = Math.floor(diffTime / (1000 * 60));

        if (diffMinutes < 1) {
            return 'Just now';
        } else if (diffMinutes < 60) {
            return `${diffMinutes} minute${diffMinutes > 1 ? 's' : ''} ago`;
        } else if (diffHours < 24) {
            return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
        } else if (diffDays < 7) {
            return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
        } else {
            return date.toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'short', 
                day: 'numeric' 
            });
        }
    }

    updateCommentCount() {
        const totalComments = this.comments.reduce((total, comment) => {
            return total + 1 + (comment.replies ? comment.replies.length : 0);
        }, 0);
        document.getElementById('commentCount').textContent = `(${totalComments})`;
    }

    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        const toastMessage = document.getElementById('toastMessage');
        
        toastMessage.textContent = message;
        toast.className = 'toast show';
        if (type === 'error') {
            toast.classList.add('error');
        }

        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
}

// Initialize the comment system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new CommentSystem();
});