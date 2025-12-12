import { useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import EntryForm from './components/EntryForm';
import UserTable from './components/UserTable';

const apiBase = '/api';

function useUsers() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const params = useMemo(() => new URLSearchParams({ q, page, pageSize }), [q, page]);

  const fetchList = async () => {
    setLoading(true); setError('');
    try {
      const res = await fetch(`${apiBase}/users?${params.toString()}`);
      if (!res.ok) throw new Error(await res.text());
      const json = await res.json();
      setData(json.data || []);
      setTotal(json.total || 0);
    } catch (e) {
      setError(e?.message || '加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchList(); }, [params.toString()]);

  return { loading, error, data, total, q, setQ, page, setPage, pageSize, refresh: fetchList };
}

export default function App() {
  return (
    <BrowserRouter>
      <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Header />
        <main style={{ flex: 1, overflow: 'auto' }}>
          <Routes>
            <Route path="/" element={<BlogHero />} />
            <Route path="/user" element={<UserManagePage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

function Header() {
  return (
    <header style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', gap: 16 }}>
      <div style={{ fontWeight: 700, letterSpacing: 0.4, color: '#cfe1ff' }}>
        <span style={{ color: '#7ab1ff' }}>Aqua</span>Blog
      </div>
      <nav style={{ display: 'flex', gap: 12 }}>
        <TabLink to="/">首页</TabLink>
        <TabLink to="/user">用户管理</TabLink>
      </nav>
    </header>
  );
}

function TabLink({ to, children }) {
  return (
    <NavLink to={to} end
      style={({ isActive }) => ({
        background: isActive ? 'linear-gradient(90deg,#244b9a,#1b7fff)' : 'transparent',
        color: isActive ? '#fff' : '#cfe1ff',
        border: '1px solid rgba(255,255,255,0.15)',
        padding: '8px 14px',
        borderRadius: 10,
        textDecoration: 'none'
      })}
    >{children}</NavLink>
  );
}

function UserManagePage() {
  const users = useUsers();
  return (
    <div style={{ maxWidth: 1100, margin: '24px auto', padding: '0 16px' }}>
      <EntryForm onSuccess={users.refresh} />
      <div style={{ height: 16 }} />
      <UserTable users={users} />
    </div>
  );
}

function NotFound() {
  const navigate = useNavigate();
  useEffect(() => {
    const t = setTimeout(() => navigate('/'), 1500);
    return () => clearTimeout(t);
  }, [navigate]);
  return (
    <div style={{ padding: 24, color: '#bcd3ff' }}>页面不存在，正在返回首页...</div>
  );
}

function BlogHero() {
  return (
    <section style={{ position: 'relative', padding: '64px 20px 40px' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: 24, alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 14, color: '#8fb2ff', letterSpacing: 2, textTransform: 'uppercase' }}>INSIGHT • TECH • DESIGN</div>
          <h1 style={{ margin: '10px 0 16px', fontSize: 44, lineHeight: 1.12, color: '#e9f0ff' }}>
            以工程的严谨，打造炫酷且实用的 Web 体验
          </h1>
          <p style={{ color: '#bcd3ff', fontSize: 16, lineHeight: 1.7 }}>
            这是一个简洁的博客示例页面，同时内置了用户信息的增删改查管理模块。
            下方提供了搜索、分页、编辑与删除能力，支持邮箱唯一约束与基础校验。
          </p>
          <div style={{ display: 'flex', gap: 12, marginTop: 18 }}>
            <a href="#manage" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); }} style={ctaStyle}>开始体验</a>
            <a href="javascript:void(0)" style={{ ...ctaStyle, background: 'transparent', border: '1px solid rgba(255,255,255,0.18)' }}>了解更多</a>
          </div>
        </div>
        <CanvasBlob />
      </div>
      <div style={{ height: 36 }} />
      <BlogList />
    </section>
  );
}

const ctaStyle = {
  background: 'linear-gradient(90deg,#224fb0,#1b7fff)',
  color: '#fff', padding: '10px 16px', borderRadius: 12, textDecoration: 'none'
};

function CanvasBlob() {
  return (
    <div style={{ position: 'relative', height: 320, borderRadius: 16, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.08)' }}>
      <div style={{
        position: 'absolute', inset: 0,
        background: 'radial-gradient(closest-side, rgba(122,177,255,0.35), rgba(122,177,255,0) 65%)',
        filter: 'blur(20px)'
      }}/>
      <div style={{
        position: 'absolute', inset: 0,
        background: 'conic-gradient(from 180deg at 50% 50%, rgba(76,116,255,0.2), rgba(0,0,0,0) 60%)'
      }}/>
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(2,6,14,0.5) 100%)' }}/>
    </div>
  );
}

function BlogList() {
  const items = [
    { title: '现代前端性能优化的 12 条实践', desc: '从网络、渲染、交互三个层面出发...' },
    { title: 'React 18 并发特性到底改变了什么', desc: '深入理解并发模式与可中断渲染...' },
    { title: '用直观方式理解 WebGL 与三维世界', desc: '从向量到矩阵，从材质到后期...' }
  ];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 16 }}>
      {items.map((it, i) => (
        <div key={i} style={{
          border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, padding: 16,
          background: 'linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0))'
        }}>
          <div style={{ fontWeight: 700, color: '#e9f0ff', marginBottom: 6 }}>{it.title}</div>
          <div style={{ color: '#bcd3ff' }}>{it.desc}</div>
        </div>
      ))}
    </div>
  );
}

function Footer() {
  return (
    <footer style={{ padding: 16, borderTop: '1px solid rgba(255,255,255,0.08)', color: '#9fb8ff', textAlign: 'center' }}>
      © {new Date().getFullYear()} AquaBlog · Crafted with React + Express + MySQL
    </footer>
  );
}


