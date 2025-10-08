// controllers/portfolioController.js
const Portfolio = require('../models/Portfolio');
const Partner = require('../models/Partner');

const addPortfolioItem = async (req, res) => {
  try {
    const { title, description, imageUrl, category } = req.body;

    const partner = await Partner.findOne({ userId: req.user._id });
    if (!partner) {
      return res.status(404).json({ error: 'Partner profile not found' });
    }

    const maxIndex = await Portfolio.findOne({ partnerId: partner._id })
      .sort({ index: -1 })
      .select('index');

    const portfolio = new Portfolio({
      partnerId: partner._id,
      title,
      description,
      imageUrl,
      category,
      index: maxIndex ? maxIndex.index + 1 : 0
    });

    await portfolio.save();

    res.status(201).json({
      message: 'Portfolio item added successfully',
      portfolio
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getPortfolio = async (req, res) => {
  try {
    const partner = await Partner.findOne({ userId: req.user._id });
    if (!partner) {
      return res.status(404).json({ error: 'Partner profile not found' });
    }

    const portfolio = await Portfolio.find({
      partnerId: partner._id,
      isActive: true
    }).sort({ index: 1 });

    res.json({ portfolio });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const updatePortfolioItem = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const partner = await Partner.findOne({ userId: req.user._id });
    if (!partner) {
      return res.status(404).json({ error: 'Partner profile not found' });
    }

    const portfolio = await Portfolio.findOneAndUpdate(
      { _id: id, partnerId: partner._id },
      updates,
      { new: true }
    );

    if (!portfolio) {
      return res.status(404).json({ error: 'Portfolio item not found' });
    }

    res.json({ message: 'Portfolio item updated successfully', portfolio });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const deletePortfolioItem = async (req, res) => {
  try {
    const { id } = req.params;

    const partner = await Partner.findOne({ userId: req.user._id });
    if (!partner) {
      return res.status(404).json({ error: 'Partner profile not found' });
    }

    const portfolio = await Portfolio.findOneAndUpdate(
      { _id: id, partnerId: partner._id },
      { isActive: false },
      { new: true }
    );

    if (!portfolio) {
      return res.status(404).json({ error: 'Portfolio item not found' });
    }

    res.json({ message: 'Portfolio item deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const reorderPortfolio = async (req, res) => {
  try {
    const { items } = req.body; // Array of { id, index }

    const partner = await Partner.findOne({ userId: req.user._id });
    if (!partner) {
      return res.status(404).json({ error: 'Partner profile not found' });
    }

    const updatePromises = items.map(item =>
      Portfolio.findOneAndUpdate(
        { _id: item.id, partnerId: partner._id },
        { index: item.index }
      )
    );

    await Promise.all(updatePromises);

    res.json({ message: 'Portfolio reordered successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  addPortfolioItem,
  getPortfolio,
  updatePortfolioItem,
  deletePortfolioItem,
  reorderPortfolio
};