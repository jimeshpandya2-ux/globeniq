
'use client';

import { useState } from 'react';
import { createClient } from '@supabase/supabase-js';

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');

    if (password.length < 8) {
      setMessage('Password must be at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setMessage('Passwords do not match.');
      return;
    }

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !key) {
      setMessage('Login configuration is missing.');
      return;
    }

    setLoading(true);

    const supabase = createClient(url, key);

    const { error } = await supabase.auth.updateUser({
      password,
    });

    if (error) {
      setMessage(error.message);
    } else {
      setMessage('Password updated successfully. You can now sign in.');
      setPassword('');
      setConfirmPassword('');
    }

    setLoading(false);
  };

  return (
    <main style={{ maxWidth: 420, margin: '80px auto', padding: 24 }}>
      <h1>GLOBENIQ</h1>
      <h2>Set New Administrator Password</h2>

      <form onSubmit={handleReset}>
        <label>New password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          required
          style={{ display: 'block', width: '100%', padding: 12, margin: '8px 0 20px' }}
        />

        <label>Confirm new password</label>
        <input
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          minLength={8}
          required
          style={{ display: 'block', width: '100%', padding: 12, margin: '8px 0 20px' }}
        />

        <button
          type="submit"
          disabled={loading}
          style={{ padding: 12, width: '100%' }}
        >
          {loading ? 'Updating...' : 'Update Password'}
        </button>
      </form>

      {message && <p>{message}</p>}

      <p>
        <a href="/login">Back to administrator login</a>
      </p>
    </main>
  );
}
