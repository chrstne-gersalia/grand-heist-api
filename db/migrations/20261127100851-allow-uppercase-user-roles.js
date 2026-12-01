'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.removeConstraint(
        'users',
        'ck_users_role_host_or_player',
        { transaction }
      );

      await queryInterface.addConstraint('users', {
        type: 'check',
        name: 'ck_users_role_host_or_player',
        fields: ['role'],
        where: {
          role: {
            [Sequelize.Op.in]: ['HOST', 'PLAYER', 'ADMIN', 'host', 'player'],
          },
        },
        transaction,
      });
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.removeConstraint(
        'users',
        'ck_users_role_host_or_player',
        { transaction }
      );

      await queryInterface.addConstraint('users', {
        type: 'check',
        name: 'ck_users_role_host_or_player',
        fields: ['role'],
        where: {
          role: {
            [Sequelize.Op.in]: ['host', 'player'],
          },
        },
        transaction,
      });
    });
  },
};