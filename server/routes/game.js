const express = require('express');
const router = express.Router();
const { getCharacters, getCharacter, getMatchHistory, getLeaderboard, getUserStats } = require('../controllers/gameController');
const { auth } = require('../middleware/auth');

router.get('/characters', getCharacters);
router.get('/characters/:name', getCharacter);
router.get('/history', auth, getMatchHistory);
router.get('/leaderboard', auth, getLeaderboard);
router.get('/stats', auth, getUserStats);

module.exports = router;
