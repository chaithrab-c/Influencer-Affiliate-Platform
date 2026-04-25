const router = require('express').Router();
const Sale = require('../models/Sale');
const Influencer = require('../models/Influencer');
const Click = require('../models/Click');
const { protect, allow } = require('../middleware/auth');

router.get('/overview', protect, allow('admin', 'finance'), async (_req, res, next) => {
  try {
    const sales = await Sale.find().populate({
      path: 'influencer',
      populate: { path: 'user', select: 'name' },
    });
    const totalRevenue = sales.reduce((s, x) => s + x.amount, 0);
    const totalCommission = sales.reduce((s, x) => s + x.commission, 0);
    const totalClicks = await Click.countDocuments();
    const conversionRate = totalClicks ? (sales.length / totalClicks) * 100 : 0;

    // Sales over time (group by day)
    const byDay = {};
    sales.forEach((s) => {
      const d = new Date(s.date).toISOString().slice(0, 10);
      byDay[d] = (byDay[d] || 0) + s.amount;
    });
    const salesOverTime = Object.entries(byDay)
      .map(([date, amount]) => ({ date, amount }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // Top influencers
    const byInf = {};
    sales.forEach((s) => {
      const name = s.influencer?.user?.name || 'Unknown';
      byInf[name] = (byInf[name] || 0) + s.amount;
    });
    const topInfluencers = Object.entries(byInf)
      .map(([name, amount]) => ({ name, amount }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);

    // Revenue split by influencer
    const revenueSplit = topInfluencers.map((x) => ({ name: x.name, value: x.amount }));

    res.json({
      totals: {
        revenue: +totalRevenue.toFixed(2),
        commission: +totalCommission.toFixed(2),
        clicks: totalClicks,
        sales: sales.length,
        conversionRate: +conversionRate.toFixed(2),
        influencers: await Influencer.countDocuments(),
      },
      salesOverTime,
      topInfluencers,
      revenueSplit,
    });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
