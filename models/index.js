const { Sequelize } = require('sequelize');
const sequelize = require('../config/database');

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

// Import models
db.User = require('./User')(sequelize, Sequelize);
db.Role = require('./Role')(sequelize, Sequelize);
db.Doctor = require('./Doctor')(sequelize, Sequelize);
db.Patient = require('./Patient')(sequelize, Sequelize);
db.LabTest = require('./LabTest')(sequelize, Sequelize);
db.Report = require('./Report')(sequelize, Sequelize);
db.Treatment = require('./Treatment')(sequelize, Sequelize);
db.Inventory = require('./Inventory')(sequelize, Sequelize);
db.Ambulance = require('./Ambulance')(sequelize, Sequelize);
db.Emergency = require('./Emergency')(sequelize, Sequelize);

// Define associations
// User belongs to Role
db.User.belongsTo(db.Role, { foreignKey: 'roleId' });
db.Role.hasMany(db.User, { foreignKey: 'roleId' });

// Doctor belongs to User
db.Doctor.belongsTo(db.User, { foreignKey: 'userId' });
db.User.hasOne(db.Doctor, { foreignKey: 'userId' });

// Patient belongs to User
db.Patient.belongsTo(db.User, { foreignKey: 'userId' });
db.User.hasOne(db.Patient, { foreignKey: 'userId' });

// LabTest belongs to Patient
db.LabTest.belongsTo(db.Patient, { foreignKey: 'patientId' });
db.Patient.hasMany(db.LabTest, { foreignKey: 'patientId' });

// Report belongs to LabTest
db.Report.belongsTo(db.LabTest, { foreignKey: 'labTestId' });
db.LabTest.hasMany(db.Report, { foreignKey: 'labTestId' });

// Treatment belongs to Patient and Doctor
db.Treatment.belongsTo(db.Patient, { foreignKey: 'patientId' });
db.Patient.hasMany(db.Treatment, { foreignKey: 'patientId' });
db.Treatment.belongsTo(db.Doctor, { foreignKey: 'doctorId' });
db.Doctor.hasMany(db.Treatment, { foreignKey: 'doctorId' });

// Report belongs to Patient and LabTest
db.Report.belongsTo(db.Patient, { foreignKey: 'patientId' });
db.Patient.hasMany(db.Report, { foreignKey: 'patientId' });

// Emergency belongs to Patient, Doctor, and Ambulance
db.Emergency.belongsTo(db.Patient, { foreignKey: 'patientId' });
db.Patient.hasMany(db.Emergency, { foreignKey: 'patientId' });

db.Emergency.belongsTo(db.Doctor, { foreignKey: 'doctorId' });
db.Doctor.hasMany(db.Emergency, { foreignKey: 'doctorId' });

db.Emergency.belongsTo(db.Ambulance, { foreignKey: 'ambulanceId' });
db.Ambulance.hasMany(db.Emergency, { foreignKey: 'ambulanceId' });

module.exports = db;