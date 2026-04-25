import { useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const colors = {
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-blue-100 text-blue-700',
  paid: 'bg-emerald-100 text-emerald-700',
};

export default function Payments() {
  const { user } = useAuth();
  const [list, setList] = useState([]);

  const load = () => api.get('/payments').then((r) => setList(r.data));
  useEffect(() => { load(); }, []);

  const update = async (id, status) => {
    await api.patch(`/payments/${id}`, { status });
    load();
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Payments</h1>
      <div className="bg-white rounded-xl border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-left">
            <tr>
              <th className="p-3">Date</th>
              <th>Influencer</th>
              <th>Amount</th>
              <th>Status</th>
              {user.role !== 'influencer' && <th>Action</th>}
            </tr>
          </thead>
          <tbody>
            {list.map((p) => (
              <tr key={p._id} className="border-t">
                <td className="p-3">{new Date(p.createdAt).toLocaleDateString()}</td>
                <td>{p.influencer?.user?.name}</td>
                <td>${p.amount.toFixed(2)}</td>
                <td>
                  <span className={`px-2 py-1 rounded text-xs ${colors[p.status]}`}>{p.status}</span>
                </td>
                {user.role !== 'influencer' && (
                  <td className="space-x-1">
                    {p.status === 'pending' && (
                      <button onClick={() => update(p._id, 'approved')}
                        className="px-2 py-1 bg-blue-600 text-white text-xs rounded">Approve</button>
                    )}
                    {p.status === 'approved' && (
                      <button onClick={() => update(p._id, 'paid')}
                        className="px-2 py-1 bg-emerald-600 text-white text-xs rounded">Mark Paid</button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
