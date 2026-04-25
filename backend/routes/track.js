const router = require('express').Router();
const Influencer = require('../models/Influencer');
const Click = require('../models/Click');

// Public click-tracking redirect
router.get('/:code', async (req, res, next) => {
  try {
    const inf = await Influencer.findOne({ referralCode: req.params.code.toUpperCase() });
    if (!inf) return res.status(404).send('Invalid referral code');
    await Click.create({
      influencer: inf._id,
      ip: req.ip,
      userAgent: req.get('user-agent'),
    });
    inf.clicks += 1;
    await inf.save();
    res.redirect(inf.destinationUrl || 'https://example.com');
  } catch (e) {
    next(e);
  }
});

module.exports = router;
