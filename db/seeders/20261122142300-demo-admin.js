'use strict';

/** @type {import('sequelize-cli').Seeder} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkUpdate(
      'users',
      { role: 'ADMIN' },
      { school_id: '2026-1006' }
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkUpdate(
      'users',
      { role: 'PLAYER' },
      { school_id: '2026-1006' }
    );
  },
};