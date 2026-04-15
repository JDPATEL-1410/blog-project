const express = require('express');
const articleController = require('../controllers/articleController');
const { protect, isLoggedIn } = require('../middleware/authMiddleware');

const router = express.Router();

// Public routes (but check if logged in for navbar)
router.get('/', isLoggedIn, articleController.getAllArticles);
router.get('/article/:id', isLoggedIn, articleController.getArticle);

// Protected routes
router.use(protect);

router.get('/my-articles', articleController.getMyArticles);
router.get('/create-article', articleController.getCreateArticleForm);
router.post('/create-article', articleController.createArticle);

router.get('/edit-article/:id', articleController.getEditArticleForm);
router.post('/edit-article/:id', articleController.updateArticle);

router.get('/delete-article/:id', articleController.deleteArticle);

// Comments
router.post('/article/:id/comment', articleController.addComment);

module.exports = router;
