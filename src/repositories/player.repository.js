const { Player } = require('../models');

function findAllBySession(sessionId) {
    return Player.findAll({ where: { session_id: sessionId } });
}

function findLeaderboard(sessionId, limit = 10) {
    return Player.findAll({
        where: { session_id: sessionId },
        attributes: [
            'player_id',
            'nickname',
            'final_score',
            'status',
        ],
        order: [
            ['final_score', 'DESC'],
            ['nickname', 'ASC'],
        ],
        limit,
    });
}

function findSeat(sessionId, userId, options = {}) {
    return Player.findOne({
        where: { session_id: sessionId, user_id: userId },
        ...options,
    });
}

function countBySession(sessionId) {
    return Player.count({ where: { session_id: sessionId } });
}

function create(data, options = {}) {
    return Player.create(data, options);
}

function addScore(playerId, points, options = {}) {
    return Player.increment('final_score', {
        by: points,
        where: { player_id: playerId },
        ...options,
    });
}

module.exports = {
    findAllBySession,
    findLeaderboard,
    findSeat,
    countBySession,
    create,
    addScore,
};