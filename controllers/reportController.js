const db = require('../models');

const reportController = {
  createReport: async (req, res) => {
    try {
      const { patientId, labTestId, value, result, status, notes, attachment } = req.body;

      const report = await db.Report.create({
        patientId,
        labTestId,
        value,
        result: result || 'Normal',
        status: status || 'Pending',
        notes,
        attachment
      });

      return res.status(201).json({
        success: true,
        message: 'Report created successfully',
        data: report
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getAllReports: async (req, res) => {
    try {
      const { page = 1, limit = 10, patientId, status, result } = req.query;
      const offset = (page - 1) * limit;

      const where = {};
      if (patientId) where.patientId = patientId;
      if (status) where.status = status;
      if (result) where.result = result;

      const { count, rows } = await db.Report.findAndCountAll({
        where,
        include: [
          { model: db.Patient, include: [db.User] },
          { model: db.LabTest }
        ],
        limit: parseInt(limit),
        offset,
        order: [['reportDate', 'DESC']]
      });

      return res.json({
        success: true,
        data: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          pages: Math.ceil(count / limit)
        }
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getReportById: async (req, res) => {
    try {
      const { id } = req.params;
      const report = await db.Report.findByPk(id, {
        include: [
          { model: db.Patient, include: [db.User] },
          { model: db.LabTest }
        ]
      });

      if (!report) {
        return res.status(404).json({ success: false, message: 'Report not found' });
      }

      return res.json({ success: true, data: report });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  updateReport: async (req, res) => {
    try {
      const { id } = req.params;
      const { value, result, status, notes, attachment } = req.body;

      const report = await db.Report.findByPk(id);
      if (!report) {
        return res.status(404).json({ success: false, message: 'Report not found' });
      }

      await report.update({
        value: value || report.value,
        result: result || report.result,
        status: status || report.status,
        notes: notes || report.notes,
        attachment: attachment || report.attachment
      });

      return res.json({
        success: true,
        message: 'Report updated successfully',
        data: report
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getPatientReports: async (req, res) => {
    try {
      const { patientId } = req.params;

      const reports = await db.Report.findAll({
        where: { patientId },
        include: [{ model: db.LabTest }],
        order: [['reportDate', 'DESC']]
      });

      return res.json({
        success: true,
        data: reports
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
};

module.exports = reportController;
