
const sessionRepository = require('../repositories/session.repository');
const questionSetRepository = require('../repositories/question-set.repository');
const questionRepository = require('../repositories/question.repository');
const playerRepository = require('../repositories/player.repository');
const answerRepository = require('../repositories/answer.repository');

const {
    notFound,
    forbidden,
    conflict,
} = require('../errors/app-error');

const { constraintOf } = require('../errors/db-errors');

const MAX_PLAYERS = 30;

function randomCode() {
    return String(Math.floor(100000 + Math.random() * 900000));
}

async function findOrFail(code) {
    const session = await sessionRepository.findByCode(code);

    if (!session) {
        throw notFound(
            'SESSION_NOT_FOUND',
            `No session has the join code ${code}.`
        );
    }

    return session;
}

async function create(data, user) {
    const questionSet = await questionSetRepository.findById(data.set_id);

    if (!questionSet) {
        throw notFound(
            'QUESTION_SET_NOT_FOUND',
            `No question set has the id ${data.set_id}.`
        );
    }

    const mayUse = questionSet.host_id === user.user_id;

    if (!mayUse) {
        throw forbidden('This question set belongs to another host.');
    }

    for (let attempt = 1; attempt <= 5; attempt += 1) {
        try {
            return await sessionRepository.create({
                set_id: questionSet.set_id,
                join_code: randomCode(),
                status: 'waiting',
            });
        } catch (error) {
            if (constraintOf(error) !== 'sessions_join_code_key') {
                throw error;
            }
        }
    }

    throw conflict(
        'JOIN_CODE_GENERATION_FAILED',
        'Could not find a free join code after 5 attempts.'
    );
}

async function get(code) {
    return findOrFail(code);
}

async function update(code, changes, user) {
    const session = await findOrFail(code);

    const questionSet = await questionSetRepository.findById(session.set_id);

    if (!questionSet) {
        throw notFound(
            'QUESTION_SET_NOT_FOUND',
            `No question set has the id ${session.set_id}.`
        );
    }

    if (questionSet.host_id !== user.user_id) {
        throw forbidden('Only the host who owns this session may update it.');
    }

    const updates = {};

    // Start the game.
    if (changes.status !== undefined) {
        const NEXT_STATUS = {
            waiting: ['playing', 'ended'],
            playing: ['ended'],
            ended: [],
        };

        if (!NEXT_STATUS[session.status]?.includes(changes.status)) {
            throw conflict(
                'INVALID_SESSION_STATUS_TRANSITION',
                `Cannot change session status from ${session.status} to ${changes.status}.`
            );
        }

        updates.status = changes.status;

        if (changes.status === 'playing') {
            updates.started_at = new Date();
            updates.current_position = 1;
            updates.question_started_at = new Date();
        }

        if (changes.status === 'ended') {
            updates.ended_at = new Date();
        }
    }

    if (changes.current_position !== undefined) {
        if (session.status !== 'playing') {
            throw conflict(
                'SESSION_NOT_RUNNING',
                'The session must be playing before advancing questions.'
            );
        }

        const questions = await questionRepository.findAllBySetId(
            session.set_id
        );

        const totalQuestions = questions.length;

        if (session.current_position >= totalQuestions) {
            throw conflict(
                'NO_MORE_QUESTIONS',
                'The session has already reached its last question.'
            );
        }

        const expectedPosition = (session.current_position || 0) + 1;

        if (changes.current_position !== expectedPosition) {
            throw conflict(
                'NOT_NEXT_QUESTION',
                `The next question position must be ${expectedPosition}.`
            );
        }

        const currentQuestion = questions[session.current_position - 1];

        if (!currentQuestion) {
            throw conflict(
                'CURRENT_QUESTION_NOT_FOUND',
                'The current question could not be found.'
            );
        }

        const players = await playerRepository.findAllBySession(
            session.session_id
        );

        if (players.length === 0) {
            throw conflict(
                'NO_PLAYERS',
                'There are no players in this session.'
            );
        }

        const answeredCount =
            await answerRepository.countByPlayersAndQuestion(
                players.map((player) => player.player_id),
                currentQuestion.question_id
            );

        if (answeredCount !== players.length) {
            throw conflict(
                'QUESTION_NOT_COMPLETED',
                'All players must answer the current question before advancing.'
            );
        }

        updates.current_position = changes.current_position;
        updates.question_started_at = new Date();
    }

    return sessionRepository.update(session, updates);
}

async function getLeaderboard(code, limit = 10) {
    const session = await findOrFail(code);

    const totalQuestions = await questionRepository.countBySetId(
        session.set_id
    );

    const players = await playerRepository.findLeaderboard(
        session.session_id,
        limit
    );

    const leaderboard = await Promise.all(
        players.map(async (player) => {
            const answeredQuestions = await answerRepository.countByPlayer(
                player.player_id
            );

            return {
                player_id: player.player_id,
                nickname: player.nickname,
                score: player.final_score,
                status: player.status,
                completed: answeredQuestions === totalQuestions,
            };
        })
    );

    return leaderboard;
}

module.exports = {
    findOrFail,
    create,
    get,
    update,
    getLeaderboard,
    randomCode,
    MAX_PLAYERS,
};
