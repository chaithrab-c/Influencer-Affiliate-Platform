import { useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Sales() {
  const { user } = useAuth();
  const [sales, setSales] = useState([]);
  const [form, setForm] = useState({ referralCode: '', amount: '', product: '' });

  const load = () => api.get('/sales').then((r) => setSales(r.data));
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/sales', { ...form, amount: Number(form.amount) });
      setForm({ referralCode: '', amount: '', product: '' });
      load();
    } catch (e) {
      alert(e.response?.data?.error || 'Failed');
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Sales</h1>

      {user.role === 'admin' && (
        <form onSubmit={submit} className="bg-white p-4 rounded-xl border flex flex-wrap gap-2">
          <input className="border rounded p-2 flex-1" placeholder="Referral code"
            value={form.referralCode} onChange={(e) => setForm({ ...form, referralCode: e.target.value })} />
          <input className="border rounded p-2 w-32" placeholder="Amount" type="number"
            value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          <input className="border rounded p-2 flex-1" placeholder="Product"
            value={form.product} onChange={(e) => setForm({ ...form, product: e.target.value })} />
          <button className="bg-indigo-600 text-white px-4 rounded">Record Sale</button>
        </form>
      )}

      <div className="bg-white rounded-xl border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-left">
            <tr><th className="p-3">Date</th><th>Influencer</th><th>Product</th><th>Amount</th><th>Commission</th></tr>
          </thead>
          <tbody>
            {sales.map((s) => (
              <tr key={s._id} className="border-t">
                <td className="p-3">{new Date(s.date).toLocaleDateString()}</td>
                <td>{s.influencer?.user?.name}</td>
                <td>{s.product}</td>
                <td>${s.amount.toFixed(2)}</td>
                <td className="text-emerald-600">${s.commission.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
