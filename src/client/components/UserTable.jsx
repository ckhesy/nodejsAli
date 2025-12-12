import { useEffect, useState } from 'react';

export default function UserTable({ users }) {
  const { loading, error, data, total, q, setQ, page, setPage, pageSize, refresh } = users;
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ user_name: '', age: '', email: '' });

  useEffect(() => {
    if (editing) {
      setForm({
        user_name: editing.user_name,
        age: editing.age,
        email: editing.email
      });
    } else {
      setForm({ user_name: '', age: '', email: '' });
    }
  }, [editing]);

  async function del(id) {
    if (!confirm('确认删除该用户吗？')) return;
    const res = await fetch(`/api/users/${id}`, { method: 'DELETE' });
    if (!res.ok) return alert('删除失败');
    refresh();
  }

  async function save() {
    if (!editing) return;
    const res = await fetch(`/api/users/${editing.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_name: form.user_name,
        age: Number(form.age),
        email: form.email
      })
    });
    if (!res.ok) return alert('更新失败');
    setEditing(null);
    refresh();
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <section id="manage" style={{
      border: '1px solid rgba(255,255,255,0.1)', borderRadius: 14, padding: 16,
      background: 'linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0))'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ fontWeight: 700, color: '#e9f0ff' }}>信息查询</div>
        <div style={{ display: 'flex', gap: 8 }}>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="搜索名称或邮箱"
            style={inputStyle} />
          <button onClick={refresh} style={btn}>搜索</button>
        </div>
      </div>

      {error && <div style={{ color: '#ff9aa9', marginBottom: 8 }}>{error}</div>}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={trHead}>
              <th style={thTd}>ID</th>
              <th style={thTd}>名称</th>
              <th style={thTd}>年龄</th>
              <th style={thTd}>邮箱</th>
              <th style={thTd}>创建时间</th>
              <th style={thTd}>更新时间</th>
              <th style={thTd}>操作</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} style={{ ...thTd, textAlign: 'center', color: '#9fb8ff' }}>加载中...</td></tr>
            ) : data.length === 0 ? (
              <tr><td colSpan={7} style={{ ...thTd, textAlign: 'center', color: '#9fb8ff' }}>暂无数据</td></tr>
            ) : data.map(row => (
              <tr key={row.id} style={trBody}>
                <td style={thTd}>{row.id}</td>
                <td style={thTd}>
                  {editing?.id === row.id ? (
                    <input value={form.user_name} onChange={e => setForm({ ...form, user_name: e.target.value })} style={inputSmall} />
                  ) : row.user_name}
                </td>
                <td style={thTd}>
                  {editing?.id === row.id ? (
                    <input type="number" min="0" max="255" value={form.age} onChange={e => setForm({ ...form, age: e.target.value })} style={inputSmall} />
                  ) : row.age}
                </td>
                <td style={thTd}>
                  {editing?.id === row.id ? (
                    <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} style={inputSmall} />
                  ) : row.email}
                </td>
                <td style={thTd}>{formatDT(row.create_time)}</td>
                <td style={thTd}>{formatDT(row.update_time)}</td>
                <td style={thTd}>
                  {editing?.id === row.id ? (
                    <>
                      <button onClick={save} style={btn}>保存</button>
                      <button onClick={() => setEditing(null)} style={btnGhost}>取消</button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => setEditing(row)} style={btn}>编辑</button>
                      <button onClick={() => del(row.id)} style={btnDanger}>删除</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 10 }}>
        <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page <= 1} style={btn}>上一页</button>
        <div style={{ color: '#bcd3ff', padding: '8px 10px' }}>{page} / {totalPages}</div>
        <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page >= totalPages} style={btn}>下一页</button>
      </div>
    </section>
  );
}

function formatDT(dt) {
  if (!dt) return '';
  try {
    return new Date(dt).toLocaleString();
  } catch {
    return String(dt);
  }
}

const inputStyle = {
  width: 220, padding: '8px 12px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.15)',
  background: 'rgba(8,12,24,0.6)', color: '#e9f0ff', outline: 'none'
};
const inputSmall = {
  width: '100%', padding: '6px 8px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.15)',
  background: 'rgba(8,12,24,0.6)', color: '#e9f0ff', outline: 'none'
};
const btn = {
  background: 'linear-gradient(90deg,#224fb0,#1b7fff)', color: '#fff',
  padding: '6px 10px', borderRadius: 10, border: 'none', cursor: 'pointer'
};
const btnGhost = {
  background: 'transparent', color: '#cfe1ff',
  padding: '6px 10px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.2)', cursor: 'pointer'
};
const btnDanger = {
  background: 'linear-gradient(90deg,#b02222,#ff1b3b)', color: '#fff',
  padding: '6px 10px', borderRadius: 10, border: 'none', cursor: 'pointer'
};
const thTd = { padding: '10px 12px', borderBottom: '1px solid rgba(255,255,255,0.08)', textAlign: 'left' };
const trHead = { background: 'rgba(255,255,255,0.03)' };
const trBody = { background: 'rgba(255,255,255,0.01)' };


