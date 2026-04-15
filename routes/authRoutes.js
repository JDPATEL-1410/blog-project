const express = require('express');
const authController = require('../controllers/authController');

const router = express.Router();

router.get('/register', authController.getRegisterForm);
router.post('/register', authController.register);

router.get('/login', authController.getLoginForm);
router.post('/login', authController.login);

router.get('/logout', authController.logout);

module.exports = router;
