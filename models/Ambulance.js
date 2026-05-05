module.exports = (sequelize, DataTypes) => {
  const Ambulance = sequelize.define(
    'Ambulance',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      vehicleNumber: {
        type: DataTypes.STRING(20),
        allowNull: false,
        unique: true,
      },
      model: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      driverName: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      driverPhone: {
        type: DataTypes.STRING(15),
        allowNull: false,
      },
      driverLicense: {
        type: DataTypes.STRING(50),
        allowNull: true,
      },
      capacity: {
        type: DataTypes.INTEGER,
        defaultValue: 1,
      },
      status: {
        type: DataTypes.ENUM('Available', 'InUse', 'Maintenance', 'Inactive'),
        defaultValue: 'Available',
      },
      latitude: {
        type: DataTypes.DECIMAL(10, 8),
        allowNull: true,
      },
      longitude: {
        type: DataTypes.DECIMAL(11, 8),
        allowNull: true,
      },
      equipmentList: {
        type: DataTypes.JSON,
        defaultValue: [],
      },
      lastServiceDate: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      insuranceExpiry: {
        type: DataTypes.DATE,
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
      tableName: 'ambulances',
      timestamps: true,
    }
  );

  return Ambulance;
};