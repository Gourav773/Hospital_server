module.exports = (sequelize, DataTypes) => {
  const Report = sequelize.define(
    'Report',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      patientId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'patients',
          key: 'id',
        },
      },
      labTestId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'lab_tests',
          key: 'id',
        },
      },
      reportDate: {
        type: DataTypes.DATE,
        defaultValue: sequelize.literal('CURRENT_TIMESTAMP'),
      },
      value: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      result: {
        type: DataTypes.ENUM('Normal', 'Abnormal', 'Critical'),
        defaultValue: 'Normal',
      },
      status: {
        type: DataTypes.ENUM('Pending', 'Completed', 'Reviewed'),
        defaultValue: 'Pending',
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      attachment: {
        type: DataTypes.STRING(255),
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
      tableName: 'reports',
      timestamps: true,
    }
  );

  return Report;
};