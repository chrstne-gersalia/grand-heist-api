const { GameSession } = require('../models');

function findAll() {
    return GameSession.findAll();
}

function findById(sessionId) {
    return GameSession.findByPk(sessionId);
}

function findByCode(joinCode, options = {}) {
    return GameSession.findOne({
        where: { join_code: joinCode },
        ...options,
    });
}

function existsBySetId(setId) {
    return GameSession.findOne({ where: { set_id: setId }, attributes: ['session_id'], });
}

function create(data) {
    return GameSession.create(data);
}

function update(session, changes) {
    return session.update(changes);
}

module.exports = {
    findAll,
    findById,
    findByCode,
    existsBySetId,
    create,
    update,
};