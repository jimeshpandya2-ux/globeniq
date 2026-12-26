

'use client';

import { useState } from 'react';
import { createClient } from '@supabase/supabase-js';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const getSupabase = () => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !key) return null;
    return createClient(url, key);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const supabase = getSupabase();

    if (!supabase) {
      setMessage('Login configuration is missing.');
      setLoading(false);
      return;
    }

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

  const handleForgotPassword = async () => {
    if (!email) {
      setMessage('Please enter your email address first.');
      return;
    }

    setLoading(true);
    setMessage('');

    const supabase = getSupabase();

    if (!supabase) {
      setMessage('Login configuration is missing.');
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });

    if (error) {
      setMessage(error.message);
    } else {
      setMessage('Password recovery email sent. Please check your inbox.');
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
          {loading ? 'Please wait...' : 'Sign in'}
        </button>
      </form>

      <p>
        <button type="button" onClick={handleForgotPassword} disabled={loading}>
          Forgot Password?
        </button>
      </p>

      {message && <p>{message}</p>}
    </main>
  );
}
