const router = require('express').Router();
const axios = require('axios');
const Sale = require('../models/Sale');
const Click = require('../models/Click');
const Influencer = require('../models/Influencer');
const { protect, allow } = require('../middleware/auth');

const AI_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

// Sales prediction
router.get('/predict/:influencerId', protect, allow('admin', 'finance'), async (req, res, next) => {
  try {
    const days = Number(req.query.days || 7);
    const sales = await Sale.find({ influencer: req.params.influencerId }).sort({ date: 1 });
    const history = sales.map((s) => ({
      date: s.date.toISOString().slice(0, 10),
      amount: s.amount,
    }));
    const { data } = await axios.post(`${AI_URL}/predict`, { history, days });
    res.json(data);
  } catch (e) {
    next(e);
  }
});

// AI insights
router.get('/insights/:influencerId', protect, allow('admin', 'finance'), async (req, res, next) => {
  try {
    const inf = await Influencer.findById(req.params.influencerId).populate('user', 'name');
    const sales = await Sale.find({ influencer: req.params.influencerId });
    const { data } = await axios.post(`${AI_URL}/insights`, {
      influencer: { name: inf?.user?.name, code: inf?.referralCode, clicks: inf?.clicks },
      sales: sales.map((s) => ({
        date: s.date.toISOString().slice(0, 10),
        amount: s.amount,
      })),
    });
    res.json(data);
  } catch (e) {
    next(e);
  }
});

// Fraud detection — abnormal click spikes per influencer
router.get('/fraud', protect, allow('admin'), async (_req, res, next) => {
  try {
    const influencers = await Influencer.find().populate('user', 'name');
    const out = [];
    for (const inf of influencers) {
      const clicks = await Click.find({ influencer: inf._id });
      const byDay = {};
      clicks.forEach((c) => {
        const d = new Date(c.date).toISOString().slice(0, 10);
        byDay[d] = (byDay[d] || 0) + 1;
      });
      const series = Object.values(byDay);
      if (series.length < 3) continue;
      const { data } = await axios.post(`${AI_URL}/fraud`, { clicks_per_day: series });
      if (data.suspicious) {
        out.push({
          influencer: inf.user?.name,
          code: inf.referralCode,
          ...data,
        });
      }
    }
    res.json(out);
  } catch (e) {
    next(e);
  }
});

module.exports = router;
