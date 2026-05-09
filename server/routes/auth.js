const express = require('express');
const router = express.Router();
const { register, login, getUser, updateProfile } = require('../controllers/authController');
const { auth } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/user', auth, getUser);
router.put('/profile', auth, updateProfile);

module.exports = router;
