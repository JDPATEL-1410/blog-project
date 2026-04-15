const Article = require('../models/Article');
const User = require('../models/User');
const Comment = require('../models/Comment');

exports.getAllArticles = async (req, res) => {
    try {
        const articles = await Article.find().populate('author', 'username').sort('-createdAt');
        res.render('articleList', { articles });
    } catch (err) {
        req.flash('error', 'Error fetching articles');
        res.redirect('/');
    }
};

exports.getMyArticles = async (req, res) => {
    try {
        const articles = await Article.find({ author: req.user._id }).sort('-createdAt');
        res.render('myArticles', { articles });
    } catch (err) {
        req.flash('error', 'Error fetching your articles');
        res.redirect('/');
    }
};

exports.getCreateArticleForm = (req, res) => {
    res.render('articleForm', { article: {}, title: 'Create Article' });
};

exports.createArticle = async (req, res) => {
    try {
        const { title, content } = req.body;
        const newArticle = await Article.create({
            title,
            content,
            author: req.user._id
        });

        // Add article to user's articles array
        await User.findByIdAndUpdate(req.user._id, {
            $push: { articles: newArticle._id }
        });

        req.flash('success', 'Article created successfully');
        res.redirect('/my-articles');
    } catch (err) {
        req.flash('error', 'Error creating article');
        res.redirect('/create-article');
    }
};

exports.getArticle = async (req, res) => {
    try {
        const article = await Article.findById(req.params.id)
            .populate('author', 'username')
            .populate({
                path: 'comments',
                populate: { path: 'author', select: 'username' }
            });

        if (!article) {
            req.flash('error', 'Article not found');
            return res.redirect('/');
        }

        res.render('articleItem', { article });
    } catch (err) {
        req.flash('error', 'Error fetching article');
        res.redirect('/');
    }
};

exports.getEditArticleForm = async (req, res) => {
    try {
        const article = await Article.findById(req.params.id);
        
        if (!article || article.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            req.flash('error', 'Not authorized');
            return res.redirect('/');
        }

        res.render('articleForm', { article, title: 'Edit Article' });
    } catch (err) {
        res.redirect('/');
    }
};

exports.updateArticle = async (req, res) => {
    try {
        const article = await Article.findById(req.params.id);

        if (!article || article.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            req.flash('error', 'Not authorized');
            return res.redirect('/');
        }

        const { title, content } = req.body;
        await Article.findByIdAndUpdate(req.params.id, { title, content });

        req.flash('success', 'Article updated successfully');
        res.redirect(`/article/${req.params.id}`);
    } catch (err) {
        req.flash('error', 'Error updating article');
        res.redirect('/');
    }
};

exports.deleteArticle = async (req, res) => {
    try {
        const article = await Article.findById(req.params.id);

        if (!article || article.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            req.flash('error', 'Not authorized');
            return res.redirect('/');
        }

        await Article.findByIdAndDelete(req.params.id);
        
        // Remove from user array
        await User.findByIdAndUpdate(article.author, {
            $pull: { articles: article._id }
        });

        // Delete associated comments
        await Comment.deleteMany({ article: article._id });

        req.flash('success', 'Article deleted successfully');
        res.redirect('/my-articles');
    } catch (err) {
        req.flash('error', 'Error deleting article');
        res.redirect('/');
    }
};

exports.addComment = async (req, res) => {
    try {
        const { content } = req.body;
        const articleId = req.params.id;

        const comment = await Comment.create({
            content,
            author: req.user._id,
            article: articleId
        });

        await Article.findByIdAndUpdate(articleId, {
            $push: { comments: comment._id }
        });

        req.flash('success', 'Comment added');
        res.redirect(`/article/${articleId}`);
    } catch (err) {
        req.flash('error', 'Error adding comment');
        res.redirect('back');
    }
};
