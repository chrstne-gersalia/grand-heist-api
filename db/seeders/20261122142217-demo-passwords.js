'use strict';

const password = require('../../src/security/password');

/** @type {import('sequelize-cli').Seeder} */
module.exports = {
  async up(queryInterface) {
    const hash = await password.hash('GrandHeist123');

    await queryInterface.bulkUpdate(
      'users',
      { password_hash: hash },
      {
        password_hash: [
          null,
          'FAKE_HASH_NOT_A_REAL_PASSWORD',
        ],
      }
    );
  },

  async down() {
    // No rollback: preserve demo account passwords.
  },
};