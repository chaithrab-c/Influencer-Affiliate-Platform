import { useEffect, useState } from 'react';
import api from '../api/client';

export default function MyDashboard() {
  const [me, setMe] = useState(null);
  const [sales, setSales] = useState([]);
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    api.get('/influencers/me').then((r) => setMe(r.data));
    api.get('/sales').then((r) => setSales(r.data));
    api.get('/payments').then((r) => setPayments(r.data));
  }, []);

  if (!me) return <p>Loading…</p>;
  const total = sales.reduce((s, x) => s + x.amount, 0);
  const commission = sales.reduce((s, x) => s + x.commission, 0);
  const link = `${window.location.origin.replace(':5173', ':5000')}/api/track/${me.referralCode}`;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Welcome, {me.user.name}</h1>

      <div className="bg-white p-4 rounded-xl shadow-sm border">
        <h3 className="font-semibold mb-2">Your Affiliate Link</h3>
        <code className="block bg-slate-100 p-3 rounded break-all">{link}</code>
        <p className="text-sm text-slate-500 mt-2">Code: <strong>{me.referralCode}</strong> · Commission: <strong>{me.commissionRate}%</strong></p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border">
          <p className="text-sm text-slate-500">Clicks</p>
          <p className="text-2xl font-bold">{me.clicks}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border">
          <p className="text-sm text-slate-500">Sales</p>
          <p className="text-2xl font-bold">{sales.length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border">
          <p className="text-sm text-slate-500">Revenue</p>
          <p className="text-2xl font-bold">${total.toFixed(2)}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border">
          <p className="text-sm text-slate-500">Commission Earned</p>
          <p className="text-2xl font-bold text-emerald-600">${commission.toFixed(2)}</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl border">
        <h3 className="font-semibold mb-3">Recent Payments</h3>
        <table className="w-full text-sm">
          <thead className="text-left text-slate-500">
            <tr><th>Date</th><th>Amount</th><th>Status</th></tr>
          </thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p._id} className="border-t">
                <td className="py-2">{new Date(p.createdAt).toLocaleDateString()}</td>
                <td>${p.amount.toFixed(2)}</td>
                <td><StatusBadge status={p.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const colors = {
    pending: 'bg-amber-100 text-amber-700',
    approved: 'bg-blue-100 text-blue-700',
    paid: 'bg-emerald-100 text-emerald-700',
  };
  return <span className={`px-2 py-1 rounded text-xs ${colors[status]}`}>{status}</span>;
}
