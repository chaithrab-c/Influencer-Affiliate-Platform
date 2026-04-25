import { useEffect, useState } from 'react';
import api from '../api/client';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts';

export default function AIInsights() {
  const [influencers, setInfluencers] = useState([]);
  const [selected, setSelected] = useState('');
  const [forecast, setForecast] = useState(null);
  const [insights, setInsights] = useState(null);
  const [fraud, setFraud] = useState([]);
  const [days, setDays] = useState(7);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/influencers').then((r) => {
      setInfluencers(r.data);
      if (r.data[0]) setSelected(r.data[0]._id);
    });
    api.get('/ai/fraud').then((r) => setFraud(r.data));
  }, []);

  const run = async () => {
    if (!selected) return;
    setLoading(true);
    try {
      const [pred, ins] = await Promise.all([
        api.get(`/ai/predict/${selected}?days=${days}`),
        api.get(`/ai/insights/${selected}`),
      ]);
      setForecast(pred.data);
      setInsights(ins.data);
    } catch (e) {
      alert('AI service unreachable. Make sure Python service runs on :8000');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">🤖 AI Insights</h1>

      <div className="bg-white p-4 rounded-xl border flex flex-wrap gap-3 items-end">
        <div>
          <label className="text-sm block mb-1">Influencer</label>
          <select value={selected} onChange={(e) => setSelected(e.target.value)} className="border rounded p-2">
            {influencers.map((i) => (
              <option key={i._id} value={i._id}>{i.user?.name} ({i.referralCode})</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-sm block mb-1">Forecast days</label>
          <select value={days} onChange={(e) => setDays(+e.target.value)} className="border rounded p-2">
            <option value={7}>7</option>
            <option value={30}>30</option>
          </select>
        </div>
        <button onClick={run} disabled={loading} className="bg-indigo-600 text-white px-4 py-2 rounded">
          {loading ? 'Analyzing…' : 'Run AI Analysis'}
        </button>
      </div>

      {forecast && (
        <div className="bg-white p-4 rounded-xl border">
          <h3 className="font-semibold mb-2">📈 Sales Forecast (next {days} days) · Trend: {forecast.trend}</h3>
          {forecast.forecast?.length ? (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={forecast.forecast}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line dataKey="amount" stroke="#6366f1" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-slate-500">{forecast.message}</p>
          )}
        </div>
      )}

      {insights && (
        <div className="bg-white p-4 rounded-xl border">
          <h3 className="font-semibold mb-2">💡 Performance Insights</h3>
          <ul className="space-y-1">
            {insights.insights?.map((i, idx) => (
              <li key={idx} className="text-sm">{i}</li>
            ))}
          </ul>
          {insights.ai && (
            <div className="mt-4 p-3 bg-indigo-50 rounded text-sm whitespace-pre-wrap">
              <strong>AI Summary:</strong>
              {'\n'}{insights.ai}
            </div>
          )}
        </div>
      )}

      <div className="bg-white p-4 rounded-xl border">
        <h3 className="font-semibold mb-2">🚨 Fraud Detection (Click Anomalies)</h3>
        {fraud.length === 0 ? (
          <p className="text-slate-500 text-sm">No suspicious activity detected.</p>
        ) : (
          <div className="space-y-2">
            {fraud.map((f, i) => (
              <div key={i} className="border-l-4 border-red-500 pl-3 py-1">
                <p className="font-medium">{f.influencer} ({f.code})</p>
                <p className="text-sm text-slate-600">
                  {f.spikes.length} spike(s) detected · mean clicks/day: {f.mean_clicks}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
