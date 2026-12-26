
'use client';

import { useState } from 'react';
import { createClient } from '@supabase/supabase-js';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !key) {
      setMessage('Login configuration is missing.');
      setLoading(false);
      return;
    }

    const supabase = createClient(url, key);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setMessage(error.message);
    } else {
      window.location.href = '/admin';
    }

    setLoading(false);
  };

  return (
    <main style={{ maxWidth: 420, margin: '80px auto', padding: 24 }}>
      <h1>GLOBENIQ</h1>
      <h2>Administrator Login</h2>
      <form onSubmit={handleLogin}>
        <label>Email address</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{ display: 'block', width: '100%', padding: 12, margin: '8px 0 20px' }}
        />
        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{ display: 'block', width: '100%', padding: 12, margin: '8px 0 20px' }}
        />
        <button type="submit" disabled={loading} style={{ padding: 12, width: '100%' }}>
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
      {message && <p>{message}</p>}
    </main>
  );
}
