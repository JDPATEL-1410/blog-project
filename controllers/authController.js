const jwt = require('jsonwebtoken');
const User = require('../models/User');

const signToken = id => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '90d'
    });
};

const createSendToken = (user, statusCode, res) => {
    const token = signToken(user._id);
    const cookieOptions = {
        expires: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production'
    };

    res.cookie('jwt', token, cookieOptions);

    // Remove password from output
    user.password = undefined;

    res.redirect('/');
};

exports.getRegisterForm = (req, res) => {
    res.render('register');
};

exports.register = async (req, res) => {
    try {
        const { username, email, password, role } = req.body;
        const newUser = await User.create({
            username,
            email,
            password,
            role: role || 'user'
        });

        createSendToken(newUser, 201, res);
    } catch (err) {
        if (err.code === 11000) {
            const field = Object.keys(err.keyValue)[0];
            req.flash('error', `${field.charAt(0).toUpperCase() + field.slice(1)} already exists. Please choose another.`);
        } else {
            req.flash('error', err.message);
        }
        res.redirect('/register');
    }
};

exports.getLoginForm = (req, res) => {
    res.render('login');
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            req.flash('error', 'Please provide email and password');
            return res.redirect('/login');
        }

        const user = await User.findOne({ email }).select('+password');

        if (!user || !(await user.correctPassword(password, user.password))) {
            req.flash('error', 'Incorrect email or password');
            return res.redirect('/login');
        }

        createSendToken(user, 200, res);
    } catch (err) {
        req.flash('error', 'Login failed');
        res.redirect('/login');
    }
};

exports.logout = (req, res) => {
    res.cookie('jwt', 'loggedout', {
        expires: new Date(Date.now() + 10 * 1000),
        httpOnly: true
    });
    res.redirect('/');
};
