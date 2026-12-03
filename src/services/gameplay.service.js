const { sequelize } = require('../models');

const sessionRepository = require('../repositories/session.repository');
const questionRepository = require('../repositories/question.repository');
const playerRepository = require('../repositories/player.repository');
const answerRepository = require('../repositories/answer.repository');

const {
    notFound,
    forbidden,
    conflict,
    badRequest,
} = require('../errors/app-error');

const { constraintOf } = require('../errors/db-errors');

function pointsFor(question, isCorrect, elapsedMs) {
    if (!isCorrect || elapsedMs > question.time_limit_sec * 1000) {
        return 0;
    }

    const basePoints = 1000;
    const timeLimitMs = question.time_limit_sec * 1000;

    return Math.max(
        0,
        Math.round(basePoints * (1 - elapsedMs / (2 * timeLimitMs)))
    );
}

async function getCurrentQuestion(code) {
    const session = await sessionRepository.findByCode(code);

    if (!session) {
        throw notFound(
            'SESSION_NOT_FOUND',
            `No session has the join code ${code}.`
        );
    }

    if (session.status !== 'playing') {
        throw conflict(
            'SESSION_NOT_RUNNING',
            'The session must be playing to view the current question.'
        );
    }

    if (!session.current_position) {
        throw conflict(
            'NO_CURRENT_QUESTION',
            'The session has no current question.'
        );
    }

    const question = await questionRepository.findByPosition(
        session.set_id,
        session.current_position
    );

    if (!question) {
        throw notFound(
            'QUESTION_NOT_FOUND',
            'The current question could not be found.'
        );
    }

    return question;
}

async function submitAnswer(code, user, body) {
    try {
        return await sequelize.transaction(async (transaction) => {
            const session = await sessionRepository.findByCode(code, {
                transaction,
                lock: transaction.LOCK.UPDATE,
            });

            if (!session) {
                throw notFound(
                    'SESSION_NOT_FOUND',
                    `No session has the join code ${code}.`
                );
            }

            if (session.status !== 'playing') {
                throw conflict(
                    'SESSION_NOT_RUNNING',
                    'The session must be playing to submit an answer.'
                );
            }

            const player = await playerRepository.findSeat(
                session.session_id,
                user.user_id,
                { transaction, lock: transaction.LOCK.UPDATE }
            );

            if (!player) {
                throw forbidden('You must join this session before answering.');
            }

            if (!session.current_position || !session.question_started_at) {
                throw conflict(
                    'NO_CURRENT_QUESTION',
                    'The session has no active question.'
                );
            }

            const question = await questionRepository.findByPositionForAnswer(
                session.set_id,
                session.current_position,
                { transaction }
            );

            if (!question) {
                throw conflict(
                    'NO_CURRENT_QUESTION',
                    'The current question could not be found.'
                );
            }

            if (Number(body.question_id) !== question.question_id) {
                throw conflict(
                    'NOT_CURRENT_QUESTION',
                    'The submitted question is not the current question.'
                );
            }

            const choiceIndex = Number(body.choice_index);

            const validChoice = question.QuestionChoices.some(
                (choice) => choice.choice_index === choiceIndex
            );

            if (!validChoice) {
                throw badRequest(
                    'INVALID_CHOICE',
                    'The selected choice does not belong to this question.'
                );
            }

            const isCorrect = choiceIndex === question.correct_index;

            const elapsedMs =
                Date.now() - new Date(session.question_started_at).getTime();

            const points = pointsFor(question, isCorrect, elapsedMs);

            const answer = await answerRepository.create(
                {
                    player_id: player.player_id,
                    question_id: question.question_id,
                    choice_index: choiceIndex,
                    is_correct: isCorrect,
                },
                { transaction }
            );

            await playerRepository.addScore(
                player.player_id,
                points,
                { transaction }
            );

            return {
                answer,
                points_awarded: points,
                final_score: player.final_score + points,
            };
        });
    } catch (error) {
        if (constraintOf(error) === 'uq_answer_once') {
            throw conflict(
                'ALREADY_ANSWERED',
                'You have already answered this question.'
            );
        }

        throw error;
    }
}

module.exports = {
    pointsFor,
    getCurrentQuestion,
    submitAnswer,
};