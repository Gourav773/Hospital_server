module.exports = (sequelize, DataTypes) => {
  const Emergency = sequelize.define(
    'Emergency',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      patientId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: 'patients',
          key: 'id',
        },
      },
      patientName: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      patientPhone: {
        type: DataTypes.STRING(15),
        allowNull: false,
      },
      emergencyType: {
        type: DataTypes.ENUM('Accident', 'Medical', 'Trauma', 'Other'),
        allowNull: false,
      },
      severity: {
        type: DataTypes.ENUM('Low', 'Medium', 'High', 'Critical'),
        defaultValue: 'Medium',
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      location: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      ambulanceId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: 'ambulances',
          key: 'id',
        },
      },
      doctorId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: 'doctors',
          key: 'id',
        },
      },
      status: {
        type: DataTypes.ENUM('Reported', 'Dispatched', 'InTransit', 'Arrived', 'Completed', 'Cancelled'),
        defaultValue: 'Reported',
      },
      reportedAt: {
        type: DataTypes.DATE,
        defaultValue: sequelize.literal('CURRENT_TIMESTAMP'),
      },
      resolvedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      createdAt: {
        type: DataTypes.DATE,
        defaultValue: sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updatedAt: {
        type: DataTypes.DATE,
        defaultValue: sequelize.literal('CURRENT_TIMESTAMP'),
        onUpdate: sequelize.literal('CURRENT_TIMESTAMP'),
      },
    },
    {
      tableName: 'emergencies',
      timestamps: true,
    }
  );

  return Emergency;
};