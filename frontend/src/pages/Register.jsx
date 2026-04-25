import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'influencer' });
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await register(form);
      nav('/');
    } catch (e) {
      setError(e.response?.data?.error || 'Failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-600 p-4">
      <form onSubmit={submit} className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
        <h1 className="text-2xl font-bold mb-6">Create account</h1>
        {error && <div className="bg-red-100 text-red-700 p-2 rounded mb-3">{error}</div>}
        {['name', 'email', 'password'].map((f) => (
          <input
            key={f}
            className="w-full border rounded-lg p-2 mb-3"
            placeholder={f}
            type={f === 'password' ? 'password' : 'text'}
            value={form[f]}
            onChange={(e) => setForm({ ...form, [f]: e.target.value })}
          />
        ))}
        <select
          className="w-full border rounded-lg p-2 mb-4"
          value={form.role}
          onChange={(e) => setForm({ ...form, role: e.target.value })}
        >
          <option value="influencer">Influencer</option>
          <option value="admin">Admin (Brand)</option>
          <option value="finance">Finance</option>
        </select>
        <button className="w-full bg-indigo-600 text-white py-2 rounded-lg">Sign Up</button>
        <p className="text-sm text-center mt-4">
          Have an account?{' '}
          <Link to="/login" className="text-indigo-600 hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
}
