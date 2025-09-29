const { Sequelize, DataTypes } = require('sequelize');
require('dotenv').config();
const sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASS, {
  host: process.env.DB_HOST,
  dialect: 'mysql',
  port: process.env.DB_PORT || 3306,
  logging: false,
});

const db = {};
db.Sequelize = Sequelize;
db.sequelize = sequelize;

db.User = require('./user')(sequelize, DataTypes);
db.Store = require('./store')(sequelize, DataTypes);
db.Rating = require('./rating')(sequelize, DataTypes);

// Associations
db.User.hasMany(db.Store, { foreignKey: 'ownerId' });
db.Store.belongsTo(db.User, { foreignKey: 'ownerId' });

db.User.hasMany(db.Rating, { foreignKey: 'userId' });
db.Rating.belongsTo(db.User, { foreignKey: 'userId' });

db.Store.hasMany(db.Rating, { foreignKey: 'storeId' });
db.Rating.belongsTo(db.Store, { foreignKey: 'storeId' });

module.exports = db;
