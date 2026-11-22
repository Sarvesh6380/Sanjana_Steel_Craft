'use client';

import { useEffect, useState } from 'react';
import { api, API } from '@/lib/api';

type Admin = { email: string; role: string };
type Row = Record<string, any> & { id: string };
type ProductDraft = {
  name: string;
  category: string;
  summary: string;
  description: string;
  specifications: string;
  image_url: string;
  catalogue_url: string;
  featured: boolean;
  published: boolean;
  sort_order: number;
};
type ProjectDraft = {
  title: string;
  division: string;
  location: string;
  description: string;
  image_url: string;
  completed_on: string;
  published: boolean;
};

const emptyProduct: ProductDraft = {
  name: '',
  category: '',
  summary: '',
  description: '',
  specifications: '{}',
  image_url: '',
  catalogue_url: '',
  featured: false,
  published: true,
  sort_order: 0,
};

const emptyProject: ProjectDraft = {
  title: '',
  division: 'Sanjana Structures',
  location: '',
  description: '',
  image_url: '',
  completed_on: '',
  published: true,
};

const tabs = ['enquiries', 'products', 'projects', 'site content'] as const;

export default function Admin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState('');
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [tab, setTab] = useState<(typeof tabs)[number]>('enquiries');
  const [rows, setRows] = useState<Row[]>([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [loadingList, setLoadingList] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [product, setProduct] = useState<ProductDraft>(emptyProduct);
  const [project, setProject] = useState<ProjectDraft>(emptyProject);
  const [contentKey, setContentKey] = useState('home');
  const [contentText, setContentText] = useState('{}');

  useEffect(() => {
    const handleExpired = () => {
      setAdmin(null);
      setToken('');
      setRows([]);
      setError('Your session has expired. Please sign in again.');
    };
    window.addEventListener('steelcraft-session-expired', handleExpired);

    const saved = sessionStorage.getItem('steelcraft-admin-token');
    if (saved) {
      api<Admin>('/admin/me', {}, saved)
        .then((me) => {
          setToken(saved);
          setAdmin(me);
        })
        .catch(() => {
          sessionStorage.removeItem('steelcraft-admin-token');
          setAdmin(null);
          setToken('');
        });
    }

    return () => window.removeEventListener('steelcraft-session-expired', handleExpired);
  }, []);

  useEffect(() => {
    if (admin && token) void load(tab, token);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [admin, token, tab]);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const result = await api<{ token: string; admin: Admin }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      sessionStorage.setItem('steelcraft-admin-token', result.token);
      setToken(result.token);
      setAdmin(result.admin);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Login failed');
    } finally {
      setBusy(false);
    }
  }

  async function load(nextTab = tab, authToken = token) {
    setError('');
    setNotice('');
    setTab(nextTab);
    setLoadingList(true);
    try {
      if (nextTab === 'site content') {
        const content = await api<Record<string, unknown>>(`/admin/content/${contentKey}`, {}, authToken);
        setContentText(JSON.stringify(content, null, 2));
      } else {
        const endpoint = nextTab === 'enquiries' ? '/admin/enquiries' : `/admin/${nextTab}`;
        setRows(await api<Row[]>(endpoint, {}, authToken));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load data');
    } finally {
      setLoadingList(false);
    }
  }

  function logout() {
    sessionStorage.removeItem('steelcraft-admin-token');
    setToken('');
    setAdmin(null);
    setRows([]);
    setError('');
    setNotice('');
  }

  function editProduct(row: Row) {
    setEditing(row.id);
    setProduct({
      ...emptyProduct,
      ...row,
      specifications: JSON.stringify(row.specifications || {}, null, 2),
      image_url: row.image_url || '',
      catalogue_url: row.catalogue_url || '',
    });
  }

  function editProject(row: Row) {
    setEditing(row.id);
    setProject({
      ...emptyProject,
      ...row,
      image_url: row.image_url || '',
      completed_on: row.completed_on || '',
    });
  }

  function resetEditor() {
    setEditing(null);
    setProduct(emptyProduct);
    setProject(emptyProject);
  }

  async function saveProduct(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const data = {
        ...product,
        specifications: JSON.parse(product.specifications || '{}'),
        image_url: product.image_url || null,
        catalogue_url: product.catalogue_url || null,
      };
      const isUpdate = Boolean(editing && editing !== 'new');
      await api(
        `/admin/products${isUpdate ? `/${editing}` : ''}`,
        { method: isUpdate ? 'PUT' : 'POST', body: JSON.stringify(data) },
        token
      );
      setNotice(editing ? 'Product updated.' : 'Product created.');
      resetEditor();
      await load('products');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to save product. Check that Specifications is valid JSON.');
    } finally {
      setBusy(false);
    }
  }

  async function saveProject(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const data = {
        ...project,
        image_url: project.image_url || null,
        completed_on: project.completed_on || null,
      };
      const isUpdate = Boolean(editing && editing !== 'new');
      await api(
        `/admin/projects${isUpdate ? `/${editing}` : ''}`,
        { method: isUpdate ? 'PUT' : 'POST', body: JSON.stringify(data) },
        token
      );
      setNotice(editing ? 'Project updated.' : 'Project created.');
      resetEditor();
      await load('projects');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to save project');
    } finally {
      setBusy(false);
    }
  }

  async function remove(kind: 'products' | 'projects', id: string) {
    if (!window.confirm(`Delete this ${kind === 'products' ? 'product' : 'project'}?`)) return;
    try {
      await api(`/admin/${kind}/${id}`, { method: 'DELETE' }, token);
      setNotice('Record deleted.');
      await load(kind);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to delete record');
    }
  }

  async function updateEnquiry(row: Row, status: string) {
    try {
      await api(`/admin/enquiries/${row.id}`, { method: 'PATCH', body: JSON.stringify({ status }) }, token);
      setNotice('Enquiry status updated.');
      await load('enquiries');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to update enquiry');
    }
  }

  async function uploadFile(
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'image_url' | 'catalogue_url',
    target: 'product' | 'project'
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const body = new FormData();
      body.append('file', file);
      const headers = new Headers({ Authorization: `Bearer ${token}` });
      const response = await fetch(`${API}/admin/upload`, { method: 'POST', headers, body });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Upload failed');
      if (target === 'product') setProduct((draft) => ({ ...draft, [field]: result.url }));
      else setProject((draft) => ({ ...draft, [field]: result.url }));
      setNotice('File uploaded. Save the record to keep the URL.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  }

  async function saveContent(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const value = JSON.parse(contentText);
      await api(`/admin/content/${contentKey}`, { method: 'PUT', body: JSON.stringify(value) }, token);
      setNotice(`“${contentKey}” content saved successfully.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to save content. Check that the JSON is valid.');
    } finally {
      setBusy(false);
    }
  }

  if (!admin) {
    return (
      <section className="admin-shell">
        <div className="admin-login">
          <p className="eyebrow">Sanjana Steel Craft Management</p>
          <h1>Admin sign in</h1>
          <p>Sign in with an authorised administrator account.</p>
          <form onSubmit={login}>
            <label>
              Email
              <input
                className="field"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label>
              Password
              <input
                className="field"
                type="password"
                required
                minLength={10}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            <button className="btn btn-orange" disabled={busy}>
              {busy ? 'Signing in…' : 'Sign in securely'}
            </button>
          </form>
          {error && (
            <p className="admin-error" role="alert">
              {error}
            </p>
          )}
        </div>
      </section>
    );
  }

  const input = (label: string, value: string | number, change: (v: any) => void, type = 'text') => (
    <label>
      {label}
      <input
        className="field"
        type={type}
        value={value}
        onChange={(e) => change(type === 'number' ? Number(e.target.value) : e.target.value)}
      />
    </label>
  );

  const visibleTabs = admin.role === 'editor' ? tabs.filter((item) => item !== 'site content') : tabs;
  const isEditor = admin.role === 'editor';

  return (
    <section className="admin-shell">
      <div className="container admin-dashboard">
        <div className="admin-heading">
          <div>
            <p className="eyebrow">Content management</p>
            <h1>Welcome, {admin.email}</h1>
            <p>
              Role: <strong>{admin.role.toUpperCase()}</strong>
              {isEditor && ' (Read/write products & projects; deletion and site content restricted)'}
            </p>
          </div>
          <button className="btn admin-logout" onClick={logout}>
            Sign out
          </button>
        </div>

        <div className="admin-tabs">
          {visibleTabs.map((item) => (
            <button
              key={item}
              onClick={() => {
                resetEditor();
                setTab(item);
              }}
              className={tab === item ? 'active' : ''}
            >
              {item}
            </button>
          ))}
        </div>

        {error && (
          <p className="admin-error" role="alert">
            {error}
          </p>
        )}
        {notice && (
          <p className="admin-notice" role="status">
            {notice}
          </p>
        )}

        {tab === 'products' && (
          <div className="admin-panel">
            <div className="admin-panel-title">
              <h2>Products</h2>
              <button
                className="btn btn-orange"
                onClick={() => {
                  resetEditor();
                  setEditing('new');
                }}
              >
                Add product
              </button>
            </div>
            {editing !== null && (
              <form className="admin-editor" onSubmit={saveProduct}>
                <h3>{editing === 'new' ? 'New product' : 'Edit product'}</h3>
                <div className="admin-form-grid">
                  {input('Product name', product.name, (v) => setProduct({ ...product, name: v }))}
                  {input('Category', product.category, (v) => setProduct({ ...product, category: v }))}
                  {input('Summary', product.summary, (v) => setProduct({ ...product, summary: v }))}
                  {input('Sort order', product.sort_order, (v) => setProduct({ ...product, sort_order: v }), 'number')}
                  <label className="wide">
                    Description
                    <textarea
                      className="field"
                      rows={3}
                      value={product.description}
                      onChange={(e) => setProduct({ ...product, description: e.target.value })}
                    />
                  </label>
                  <label className="wide">
                    Specifications (JSON)
                    <textarea
                      className="field"
                      rows={4}
                      value={product.specifications}
                      onChange={(e) => setProduct({ ...product, specifications: e.target.value })}
                    />
                  </label>
                  {input('Image URL', product.image_url, (v) => setProduct({ ...product, image_url: v }))}
                  <label>
                    Upload image
                    <input
                      className="field"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => void uploadFile(e, 'image_url', 'product')}
                    />
                  </label>
                  {input('Catalogue PDF URL', product.catalogue_url, (v) =>
                    setProduct({ ...product, catalogue_url: v })
                  )}
                  <label>
                    Upload PDF
                    <input
                      className="field"
                      type="file"
                      accept="application/pdf"
                      onChange={(e) => void uploadFile(e, 'catalogue_url', 'product')}
                    />
                  </label>
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={product.featured}
                      onChange={(e) => setProduct({ ...product, featured: e.target.checked })}
                    />{' '}
                    Featured
                  </label>
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={product.published}
                      onChange={(e) => setProduct({ ...product, published: e.target.checked })}
                    />{' '}
                    Published
                  </label>
                </div>
                <div className="admin-actions">
                  <button className="btn btn-orange" disabled={busy}>
                    {busy ? 'Saving…' : 'Save product'}
                  </button>
                  <button type="button" className="btn admin-logout" onClick={resetEditor}>
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {loadingList ? (
              <p className="py-6 text-gray-500">Loading products...</p>
            ) : (
              <div className="admin-records">
                {rows.map((row) => (
                  <article key={row.id}>
                    <div>
                      <strong>{row.name}</strong>
                      <span>
                        {row.category} · {row.published ? 'Published' : 'Draft'}
                        {row.featured ? ' · (Featured)' : ''}
                      </span>
                    </div>
                    <div className="record-actions">
                      <button onClick={() => editProduct(row)}>Edit</button>
                      {!isEditor ? (
                        <button onClick={() => void remove('products', row.id)}>Delete</button>
                      ) : (
                        <span className="text-xs text-gray-400" title="Editors cannot delete records">
                          Delete (Restricted)
                        </span>
                      )}
                    </div>
                  </article>
                ))}
                {!rows.length && <p>No products found in catalogue.</p>}
              </div>
            )}
          </div>
        )}

        {tab === 'projects' && (
          <div className="admin-panel">
            <div className="admin-panel-title">
              <h2>Projects</h2>
              <button
                className="btn btn-orange"
                onClick={() => {
                  resetEditor();
                  setEditing('new');
                }}
              >
                Add project
              </button>
            </div>
            {editing !== null && (
              <form className="admin-editor" onSubmit={saveProject}>
                <h3>{editing === 'new' ? 'New project' : 'Edit project'}</h3>
                <div className="admin-form-grid">
                  {input('Project title', project.title, (v) => setProject({ ...project, title: v }))}
                  {input('Service / division', project.division, (v) => setProject({ ...project, division: v }))}
                  {input('Location', project.location, (v) => setProject({ ...project, location: v }))}
                  {input('Completed on', project.completed_on, (v) => setProject({ ...project, completed_on: v }), 'date')}
                  <label className="wide">
                    Description
                    <textarea
                      className="field"
                      rows={3}
                      value={project.description}
                      onChange={(e) => setProject({ ...project, description: e.target.value })}
                    />
                  </label>
                  {input('Image URL', project.image_url, (v) => setProject({ ...project, image_url: v }))}
                  <label>
                    Upload project image
                    <input
                      className="field"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => void uploadFile(e, 'image_url', 'project')}
                    />
                  </label>
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={project.published}
                      onChange={(e) => setProject({ ...project, published: e.target.checked })}
                    />{' '}
                    Published
                  </label>
                </div>
                <div className="admin-actions">
                  <button className="btn btn-orange" disabled={busy}>
                    {busy ? 'Saving…' : 'Save project'}
                  </button>
                  <button type="button" className="btn admin-logout" onClick={resetEditor}>
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {loadingList ? (
              <p className="py-6 text-gray-500">Loading projects...</p>
            ) : (
              <div className="admin-records">
                {rows.map((row) => (
                  <article key={row.id}>
                    <div>
                      <strong>{row.title}</strong>
                      <span>
                        {row.division} · {row.location} · {row.published ? 'Published' : 'Draft'}
                      </span>
                    </div>
                    <div className="record-actions">
                      <button onClick={() => editProject(row)}>Edit</button>
                      {!isEditor ? (
                        <button onClick={() => void remove('projects', row.id)}>Delete</button>
                      ) : (
                        <span className="text-xs text-gray-400" title="Editors cannot delete records">
                          Delete (Restricted)
                        </span>
                      )}
                    </div>
                  </article>
                ))}
                {!rows.length && <p>No projects found in portfolio.</p>}
              </div>
            )}
          </div>
        )}

        {tab === 'enquiries' && (
          <div className="admin-panel">
            <h2>Customer enquiries</h2>
            {loadingList ? (
              <p className="py-6 text-gray-500">Loading enquiries...</p>
            ) : (
              <div className="admin-records">
                {rows.map((row) => (
                  <article className="enquiry-row" key={row.id}>
                    <div>
                      <strong>
                        {row.name} · <span className="uppercase font-bold text-[#4B006E]">{row.enquiry_type}</span>
                      </strong>
                      <span>
                        {row.company || 'Individual'} · {row.email} · {row.phone}
                      </span>
                      <p>
                        <strong>{row.subject}</strong> — {row.message}
                      </p>
                    </div>
                    <select
                      className="field"
                      aria-label={`Status for ${row.name}`}
                      value={row.status}
                      onChange={(e) => void updateEnquiry(row, e.target.value)}
                    >
                      <option value="new">New</option>
                      <option value="in_progress">In progress</option>
                      <option value="quoted">Quoted</option>
                      <option value="closed">Closed</option>
                    </select>
                  </article>
                ))}
                {!rows.length && <p>No customer enquiries received yet.</p>}
              </div>
            )}
          </div>
        )}

        {tab === 'site content' && (
          <form className="admin-panel" onSubmit={saveContent}>
            <h2>Site content (CMS)</h2>
            <p>Edit JSON content for public pages and contact details. Updates are stored in Supabase PostgreSQL.</p>
            <label>
              Content section
              <select className="field" value={contentKey} onChange={(e) => setContentKey(e.target.value)}>
                <option value="home">Homepage</option>
                <option value="about">About Us</option>
                <option value="services">Services</option>
                <option value="industries">Industries</option>
                <option value="quality">Quality & Certifications</option>
                <option value="company">Company profile</option>
                <option value="contact">Contact details</option>
              </select>
            </label>
            <button type="button" className="admin-load-content" onClick={() => void load('site content')}>
              Load section
            </button>
            <label>
              Content JSON
              <textarea
                className="field content-editor"
                spellCheck={false}
                value={contentText}
                onChange={(e) => setContentText(e.target.value)}
              />
            </label>
            <button className="btn btn-orange" disabled={busy}>
              {busy ? 'Saving…' : 'Save content'}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
