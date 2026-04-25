import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState('admin@brand.com');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
      nav('/');
    } catch (e) {
      setError(e.response?.data?.error || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-600 p-4">
      <form onSubmit={submit} className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
        <h1 className="text-2xl font-bold mb-1">AffiliateAI</h1>
        <p className="text-slate-500 mb-6">Sign in to your dashboard</p>
        {error && <div className="bg-red-100 text-red-700 p-2 rounded mb-3">{error}</div>}
        <label className="text-sm font-medium">Email</label>
        <input
          className="w-full border rounded-lg p-2 mb-3 mt-1"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <label className="text-sm font-medium">Password</label>
        <input
          type="password"
          className="w-full border rounded-lg p-2 mb-4 mt-1"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700">
          Sign In
        </button>
        <p className="text-sm text-center mt-4">
          New?{' '}
          <Link to="/register" className="text-indigo-600 hover:underline">
            Create account
          </Link>
        </p>
        <div className="mt-4 text-xs text-slate-500 border-t pt-3">
          <p>Demo: admin@brand.com / admin123</p>
          <p>Demo: alice@influencer.com / pass123</p>
        </div>
      </form>
    </div>
  );
}
