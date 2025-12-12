import { useState } from 'react';

export default function EntryForm({ onSuccess }) {
  const [user_name, setUserName] = useState('');
  const [age, setAge] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');

  async function submit(e) {
    e.preventDefault();
    setLoading(true); setError(''); setOk('');
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_name, age: Number(age), email })
      });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || '提交失败');
      }
      setOk('录入成功');
      setUserName(''); setAge(''); setEmail('');
      onSuccess && onSuccess();
    } catch (e) {
      setError(e?.message || '提交失败');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} style={{
      border: '1px solid rgba(255,255,255,0.1)', borderRadius: 14, padding: 16,
      background: 'linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0))'
    }}>
      <div style={{ fontWeight: 700, color: '#e9f0ff', marginBottom: 8 }}>数据录入</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 12 }}>
        <Field label="用户名称">
          <input value={user_name} onChange={e => setUserName(e.target.value)} placeholder="张三" required
            style={inputStyle} />
        </Field>
        <Field label="年龄">
          <input value={age} onChange={e => setAge(e.target.value)} placeholder="18" type="number" min="0" max="255" required
            style={inputStyle} />
        </Field>
        <Field label="邮箱">
          <input value={email} onChange={e => setEmail(e.target.value)} placeholder="name@example.com" type="email" required
            style={inputStyle} />
        </Field>
      </div>
      <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 10 }}>
        <button disabled={loading} type="submit" style={btnPrimary}>{loading ? '提交中...' : '提交'}</button>
        {ok && <span style={{ color: '#7de6a4' }}>{ok}</span>}
        {error && <span style={{ color: '#ff9aa9' }}>{error}</span>}
      </div>
    </form>
  );
}

function Field({ label, children }) {
  return (
    <label style={{ color: '#bcd3ff', fontSize: 12 }}>
      <div style={{ marginBottom: 6 }}>{label}</div>
      {children}
    </label>
  );
}

const inputStyle = {
  width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.15)',
  background: 'rgba(8,12,24,0.6)', color: '#e9f0ff', outline: 'none'
};

const btnPrimary = {
  background: 'linear-gradient(90deg,#224fb0,#1b7fff)', color: '#fff',
  padding: '10px 16px', borderRadius: 12, border: 'none', cursor: 'pointer'
};


