const gameplayService = require('../services/gameplay.service');

async function getCurrentQuestion(req, res) {
    const question = await gameplayService.getCurrentQuestion(
        req.params.code
    );

    res.status(200).json({ question });
}

async function submitAnswer(req, res) {
    const result = await gameplayService.submitAnswer(
        req.params.code,
        req.user,
        req.body
    );

    res.status(201).json(result);
}

module.exports = {
    getCurrentQuestion,
    submitAnswer,
};