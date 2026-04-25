import { useEffect, useState } from 'react';
import api from '../api/client';

export default function Influencers() {
  const [list, setList] = useState([]);

  const load = () => api.get('/influencers').then((r) => setList(r.data));
  useEffect(() => { load(); }, []);

  const generatePayment = async (id) => {
    try {
      await api.post(`/payments/generate/${id}`);
      alert('Payment generated');
    } catch (e) {
      alert(e.response?.data?.error || 'Failed');
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Influencers</h1>
      <div className="bg-white rounded-xl border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-left">
            <tr>
              <th className="p-3">Name</th>
              <th>Email</th>
              <th>Code</th>
              <th>Rate</th>
              <th>Clicks</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {list.map((inf) => (
              <tr key={inf._id} className="border-t">
                <td className="p-3 font-medium">{inf.user?.name}</td>
                <td>{inf.user?.email}</td>
                <td><code>{inf.referralCode}</code></td>
                <td>{inf.commissionRate}%</td>
                <td>{inf.clicks}</td>
                <td>
                  <button
                    onClick={() => generatePayment(inf._id)}
                    className="px-3 py-1 bg-indigo-600 text-white rounded text-xs"
                  >
                    Generate Payment
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
