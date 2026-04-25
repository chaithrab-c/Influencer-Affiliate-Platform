import { useEffect, useState } from 'react';
import api from '../api/client';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
} from 'recharts';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

function Stat({ label, value, color = 'indigo' }) {
  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border">
      <p className="text-sm text-slate-500">{label}</p>
      <p className={`text-2xl font-bold text-${color}-600 mt-1`}>{value}</p>
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/analytics/overview').then((r) => setData(r.data));
  }, []);

  if (!data) return <p>Loading…</p>;

  const exportCsv = () => {
    const token = localStorage.getItem('token');
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/export/sales.csv`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.blob())
      .then((b) => {
        const url = URL.createObjectURL(b);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'sales.csv';
        a.click();
      });
  };

  const exportPdf = () => {
    const token = localStorage.getItem('token');
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/export/payments.pdf`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.blob())
      .then((b) => {
        const url = URL.createObjectURL(b);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'payments.pdf';
        a.click();
      });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center flex-wrap gap-2">
        <h1 className="text-2xl font-bold">Brand Dashboard</h1>
        <div className="flex gap-2">
          <button onClick={exportCsv} className="px-3 py-2 bg-emerald-600 text-white rounded-lg text-sm">
            Export Sales CSV
          </button>
          <button onClick={exportPdf} className="px-3 py-2 bg-rose-600 text-white rounded-lg text-sm">
            Export Payments PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Stat label="Revenue" value={`$${data.totals.revenue.toLocaleString()}`} />
        <Stat label="Commission" value={`$${data.totals.commission.toLocaleString()}`} color="emerald" />
        <Stat label="Sales" value={data.totals.sales} color="purple" />
        <Stat label="Clicks" value={data.totals.clicks} color="amber" />
        <Stat label="Conv. Rate" value={`${data.totals.conversionRate}%`} color="rose" />
        <Stat label="Influencers" value={data.totals.influencers} color="cyan" />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border">
          <h3 className="font-semibold mb-3">Sales Over Time</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={data.salesOverTime}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="amount" stroke="#6366f1" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border">
          <h3 className="font-semibold mb-3">Top Influencers</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data.topInfluencers}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="amount" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border lg:col-span-2">
          <h3 className="font-semibold mb-3">Revenue Split</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data.revenueSplit}
                dataKey="value"
                nameKey="name"
                outerRadius={110}
                label
              >
                {data.revenueSplit.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
