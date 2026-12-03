const { Router } = require('express');
const sessionController = require('../controllers/session.controller');
const playerController = require('../controllers/player.controller');
const rules = require('../validators/session.validator');
const validate = require('../middlewares/validate');
const requireUser = require('../middlewares/require-user');
const gameplayController = require('../controllers/gameplay.controller');

const router = Router();

router.post('/', requireUser('HOST'), rules.createRules, validate,
    sessionController.create);

router.get('/:code', rules.codeParam, validate, sessionController.get);

router.get('/:code/leaderboard', rules.leaderboardRules, validate,
    sessionController.getLeaderboard);

router.get('/:code/question', rules.codeParam, validate,
    gameplayController.getCurrentQuestion);

router.post('/:code/answers', requireUser(), rules.answerRules, validate,
    gameplayController.submitAnswer);

router.patch('/:code', requireUser('HOST'), rules.statusRules, validate,
    sessionController.update);

// Players are a part of a session, so their URLs sit under it.
router.post('/:code/players', requireUser(), rules.joinRules, validate, playerController.join);
router.get('/:code/players', rules.codeParam, validate, playerController.list);

module.exports = router;