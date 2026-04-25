const router = require('express').Router();
const { Parser } = require('json2csv');
const PDFDocument = require('pdfkit');
const Sale = require('../models/Sale');
const Payment = require('../models/Payment');
const { protect, allow } = require('../middleware/auth');

router.get('/sales.csv', protect, allow('admin', 'finance'), async (_req, res, next) => {
  try {
    const sales = await Sale.find()
      .populate({ path: 'influencer', populate: { path: 'user', select: 'name email' } })
      .lean();
    const rows = sales.map((s) => ({
      date: s.date,
      influencer: s.influencer?.user?.name,
      email: s.influencer?.user?.email,
      product: s.product,
      amount: s.amount,
      commission: s.commission,
    }));
    const csv = new Parser().parse(rows);
    res.header('Content-Type', 'text/csv');
    res.attachment('sales.csv').send(csv);
  } catch (e) {
    next(e);
  }
});

router.get('/payments.pdf', protect, allow('admin', 'finance'), async (_req, res, next) => {
  try {
    const payments = await Payment.find()
      .populate({ path: 'influencer', populate: { path: 'user', select: 'name email' } })
      .lean();
    res.header('Content-Type', 'application/pdf');
    res.attachment('payments.pdf');
    const doc = new PDFDocument({ margin: 40 });
    doc.pipe(res);
    doc.fontSize(20).text('Payments Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(10);
    payments.forEach((p) => {
      doc.text(
        `${new Date(p.createdAt).toLocaleDateString()} | ${p.influencer?.user?.name || '—'} | $${p.amount.toFixed(2)} | ${p.status.toUpperCase()}`
      );
    });
    doc.end();
  } catch (e) {
    next(e);
  }
});

module.exports = router;
