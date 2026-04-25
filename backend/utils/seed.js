require('dotenv').config();
const mongoose = require('mongoose');
const { customAlphabet } = require('nanoid');
const User = require('../models/User');
const Influencer = require('../models/Influencer');
const Sale = require('../models/Sale');
const Payment = require('../models/Payment');
const Click = require('../models/Click');

const codeGen = customAlphabet('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 8);

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected. Seeding...');

  await Promise.all([
    User.deleteMany({}),
    Influencer.deleteMany({}),
    Sale.deleteMany({}),
    Payment.deleteMany({}),
    Click.deleteMany({}),
  ]);

  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@brand.com',
    password: 'admin123',
    role: 'admin',
  });
  const finance = await User.create({
    name: 'Finance User',
    email: 'finance@brand.com',
    password: 'finance123',
    role: 'finance',
  });

  const influencerSeeds = [
    { name: 'Alice Smith', email: 'alice@influencer.com', commissionRate: 12 },
    { name: 'Bob Johnson', email: 'bob@influencer.com', commissionRate: 10 },
    { name: 'Carol Lee', email: 'carol@influencer.com', commissionRate: 15 },
  ];

  const influencers = [];
  for (const s of influencerSeeds) {
    const u = await User.create({
      name: s.name,
      email: s.email,
      password: 'pass123',
      role: 'influencer',
    });
    const inf = await Influencer.create({
      user: u._id,
      referralCode: `INF${codeGen()}`,
      commissionRate: s.commissionRate,
      destinationUrl: 'https://example.com/product',
    });
    influencers.push(inf);
  }

  // sales over last 30 days
  const products = ['Sneakers', 'Hoodie', 'Cap', 'Backpack', 'Watch'];
  for (const inf of influencers) {
    for (let i = 0; i < 30; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const sales = Math.floor(Math.random() * 4);
      for (let k = 0; k < sales; k++) {
        const amount = 30 + Math.floor(Math.random() * 200);
        await Sale.create({
          influencer: inf._id,
          amount,
          commission: +(amount * (inf.commissionRate / 100)).toFixed(2),
          product: products[Math.floor(Math.random() * products.length)],
          date,
        });
      }
      // clicks
      const clicks = sales * 5 + Math.floor(Math.random() * 30);
      for (let c = 0; c < clicks; c++) {
        await Click.create({ influencer: inf._id, date });
      }
      inf.clicks += clicks;
    }
    await inf.save();
  }

  // one pending payment per influencer
  for (const inf of influencers) {
    const sales = await Sale.find({ influencer: inf._id });
    const due = sales.reduce((s, x) => s + x.commission, 0);
    if (due > 0) {
      await Payment.create({
        influencer: inf._id,
        amount: +due.toFixed(2),
        status: 'pending',
      });
    }
  }

  console.log('✅ Seed complete');
  console.log('Admin:    admin@brand.com / admin123');
  console.log('Finance:  finance@brand.com / finance123');
  console.log('Influencer: alice@influencer.com / pass123');
  process.exit(0);
})();
