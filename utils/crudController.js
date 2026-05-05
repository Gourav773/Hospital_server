const createCRUDController = (Model, modelName) => {
  const getAll = async (req, res) => {
    try {
      const items = await Model.findAll();
      res.json(items);
    } catch (error) {
      res.status(500).json({ message: `Error fetching ${modelName}`, error: error.message });
    }
  };

  const getById = async (req, res) => {
    try {
      const item = await Model.findByPk(req.params.id);
      if (!item) {
        return res.status(404).json({ message: `${modelName} not found` });
      }
      res.json(item);
    } catch (error) {
      res.status(500).json({ message: `Error fetching ${modelName}`, error: error.message });
    }
  };

  const create = async (req, res) => {
    try {
      const item = await Model.create(req.body);
      res.status(201).json(item);
    } catch (error) {
      res.status(500).json({ message: `Error creating ${modelName}`, error: error.message });
    }
  };

  const update = async (req, res) => {
    try {
      const [updated] = await Model.update(req.body, {
        where: { id: req.params.id },
      });
      if (!updated) {
        return res.status(404).json({ message: `${modelName} not found` });
      }
      const item = await Model.findByPk(req.params.id);
      res.json(item);
    } catch (error) {
      res.status(500).json({ message: `Error updating ${modelName}`, error: error.message });
    }
  };

  const remove = async (req, res) => {
    try {
      const deleted = await Model.destroy({
        where: { id: req.params.id },
      });
      if (!deleted) {
        return res.status(404).json({ message: `${modelName} not found` });
      }
      res.json({ message: `${modelName} deleted successfully` });
    } catch (error) {
      res.status(500).json({ message: `Error deleting ${modelName}`, error: error.message });
    }
  };

  return {
    getAll,
    getById,
    create,
    update,
    remove,
  };
};

module.exports = createCRUDController;