// Database settings for BOTH the running API and sequelize-cli.
// Values come from .env - nothing secret is written in this file.
const env = require('./env');

const baseSettings = {
  dialect: 'postgres',
  logging: false,
  seederStorage: 'sequelize',
  pool: { max: 10, min: 0, idle: 10000 },
};

function createSettings(databaseName) {
  const settings = { ...baseSettings };

  if (env.db.url) {
    settings.use_env_variable = 'DATABASE_URL';

    if (env.db.ssl) {
      settings.dialectOptions = {
        ssl: {
          require: true,
          rejectUnauthorized: false,
        },
      };
    }
  } else {
    Object.assign(settings, {
      username: env.db.user,
      password: env.db.password,
      database: databaseName,
      host: env.db.host,
      port: env.db.port,
    });
  }

  return settings;
}

module.exports = {
  development: createSettings(env.db.name),
  test: createSettings(`${env.db.name}_test`),
  production: createSettings(env.db.name),
};
