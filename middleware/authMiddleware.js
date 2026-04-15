const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
    try {
        let token;
        if (req.cookies.jwt) {
            token = req.cookies.jwt;
        }

        if (!token) {
            req.flash('error', 'Please log in to access this page');
            return res.redirect('/login');
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const currentUser = await User.findById(decoded.id);

        if (!currentUser) {
            return res.redirect('/login');
        }

        req.user = currentUser;
        res.locals.user = currentUser; // For EJS templates
        next();
    } catch (err) {
        req.flash('error', 'Authentication failed');
        res.redirect('/login');
    }
};

const restrictTo = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            req.flash('error', 'You do not have permission to perform this action');
            return res.redirect('/');
        }
        next();
    };
};

// Middleware to just check if user is logged in (for navbar display etc)
const isLoggedIn = async (req, res, next) => {
    if (req.cookies.jwt) {
        try {
            const decoded = jwt.verify(req.cookies.jwt, process.env.JWT_SECRET);
            const currentUser = await User.findById(decoded.id);
            if (!currentUser) return next();
            res.locals.user = currentUser;
            req.user = currentUser;
            return next();
        } catch (err) {
            return next();
        }
    }
    next();
};

module.exports = { protect, restrictTo, isLoggedIn };
