const { Answer } = require('../models');

function create(data, options = {}) {
    return Answer.create(data, options);
}

function countByPlayer(playerId) {
    return Answer.count({
        where: { player_id: playerId },
        distinct: true,
        col: 'question_id',
    });
}

function countByPlayersAndQuestion(playerIds, questionId) {
    return Answer.count({
        where: {
            player_id: playerIds,
            question_id: questionId,
        },
    });
}

module.exports = {
    create,
    countByPlayer,
    countByPlayersAndQuestion,
};