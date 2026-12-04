import React, { useMemo, useState } from "react";
import { LayoutDashboard, Code2, Users, GitCommitHorizontal, History, Star, GitFork, AlertCircle, Search, ExternalLink, RefreshCw, Database, Activity } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
const COLORS = ["#9b7af7", "#22d3ee", "#34d399", "#f59e0b", "#fb7185", "#60a5fa"];
const fmt = new Intl.NumberFormat();

function Metric({ title, value, note, icon: Icon, color }) {
  return <article className="metric-card"><div className="metric-top"><span>{title}</span><i className={color}><Icon size={18} /></i></div><strong>{fmt.format(Number(value) || 0)}</strong><small>{note}</small></article>;
}
function Heading({ tag, title, note, right }) {
  return <div className="panel-heading"><div><label>{tag}</label><h3>{title}</h3>{note && <p>{note}</p>}</div>{right}</div>;
}

export default function App() {
  const [owner, setOwner] = useState("");
  const [repo, setRepo] = useState("");
  const [data, setData] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const analytics = data?.analytics;
  const languages = useMemo(() => Object.entries(analytics?.languages || {}).map(([name, bytes]) => ({ name, bytes: Number(bytes) })).sort((a, b) => b.bytes - a.bytes), [analytics]);
  const totalBytes = languages.reduce((sum, item) => sum + item.bytes, 0);

  async function loadHistory() {
    const response = await fetch(`${API_URL}/api/history?limit=8`);
    if (response.ok) setHistory(await response.json());
  }
  async function analyze(event) {
    event.preventDefault();
    const o = owner.trim(), r = repo.trim();
    if (!o || !r) { setError("Enter both a Code2 username and repository name."); return; }
    setLoading(true); setError("");
    try {
      const response = await fetch(`${API_URL}/api/repository/${encodeURIComponent(o)}/${encodeURIComponent(r)}`);
      const result = await response.json();
      if (!response.ok) throw new Error(result.detail || "Unable to analyze this repository.");
      setData(result);
      await loadHistory();
    } catch (err) { setError(err.message || "Could not connect to the analytics API."); }
    finally { setLoading(false); }
  }
  async function refreshHistory() {
    try { await loadHistory(); } catch { setError("Could not refresh history. Check that the backend is running."); }
  }

  return <div className="layout">
    <aside className="sidebar">
      <a className="brand" href="#top"><span className="brand-icon"><Code2 size={22} /></span>Repo<span>Lens</span></a>
      <p className="side-label">WORKSPACE</p>
      <nav>
        <a className="selected" href="#overview"><LayoutDashboard size={17} /> Overview</a>
        <a href="#languages"><Code2 size={17} /> Languages</a>
        <a href="#contributors"><Users size={17} /> Contributors</a>
        <a href="#commits"><GitCommitHorizontal size={17} /> Commits</a>
        <a href="#history"><History size={17} /> Search history</a>
      </nav>
      <div className="side-bottom"><span className="online-dot" /> API workspace<p><Database size={14} /> Local SQLite database</p><small>REPOLENS · Code2 ANALYTICS</small></div>
    </aside>

    <main className="main" id="top">
      <header className="topbar"><div>Workspace <b>/</b> <strong>Repository analytics</strong></div><a href="https://Code2.com" target="_blank" rel="noreferrer"><Code2 size={18} /></a></header>
      <section className="intro" id="overview">
        <div><div className="eyebrow"><Activity size={14} /> DEVELOPER INTELLIGENCE</div><h1>Repository <span>overview</span></h1><p>Explore repository performance, code composition, and contributor activity.</p></div>
        <div className="connection"><i /> Connected to local analytics database</div>
      </section>

      <section className="search-card">
        <div className="search-title"><div className="search-icon"><Search size={19} /></div><div><h2>Analyze a repository</h2><p>Enter a public Code2 owner and repository to fetch live insights.</p></div></div>
        <form onSubmit={analyze}>
          <label>CODE2 OWNER<input value={owner} onChange={e => setOwner(e.target.value)} placeholder="e.g. facebook" /></label>
          <label>REPOSITORY<input value={repo} onChange={e => setRepo(e.target.value)} placeholder="e.g. react" /></label>
          <button disabled={loading}>{loading ? <><span className="spinner" /> Analyzing</> : <><Search size={15} /> Analyze</>}</button>
        </form>
        <div className="try-example">Try an example: <button type="button" onClick={() => { setOwner("facebook"); setRepo("react"); }}>facebook / react</button></div>
      </section>
      {error && <div className="error"><AlertCircle size={16} />{error}</div>}

      {!data && <section className="welcome"><div className="welcome-symbol"><Code2 size={42} /></div><div><label>YOUR ANALYTICS START HERE</label><h2>Turn repository data into <span>clear insights.</span></h2><p>Search for a public Code2 repository above. RepoLens will collect its stars, forks, issues, languages, contributors, and recent commits.</p></div></section>}

      {data && analytics && <>
        <section className="repo-banner">
          <div className="repo-symbol"><Code2 size={21} /></div>
          <div className="repo-details"><label>CURRENT REPOSITORY</label><h2>{data.repository.full_name}</h2><p>{data.repository.description || "No description provided."}</p></div>
          <a href={data.repository.html_url} target="_blank" rel="noreferrer">View on Code2 <ExternalLink size={14} /></a>
        </section>
        <section className="metrics">
          <Metric title="Total stars" value={analytics.total_stars} note="Code2 stars" icon={Star} color="purple" />
          <Metric title="Total forks" value={analytics.total_forks} note="Repository forks" icon={GitFork} color="cyan" />
          <Metric title="Open issues" value={analytics.open_issues} note="Currently open" icon={AlertCircle} color="orange" />
          <Metric title="Contributors" value={analytics.total_contributors} note="Public contributors found" icon={Users} color="green" />
        </section>
        <section className="quick-stats">
          <div><span>Repository size</span><b>{fmt.format(analytics.repository_size || 0)} KB</b></div>
          <div><span>Contributions by listed contributors</span><b>{fmt.format(analytics.total_contributions || 0)}</b></div>
          <div><span>Recent commits fetched</span><b>{fmt.format(analytics.total_commits_displayed || data.commits.length)}</b></div>
          <div><span>Primary language</span><b>{data.repository.language || "Not specified"}</b></div>
        </section>
        <section className="charts">
          <article className="panel" id="languages">
            <Heading tag="CODE COMPOSITION" title="Language distribution" note="Based on Code2 language byte counts." />
            {languages.length ? <div className="language-layout">
              <div className="donut">
                <ResponsiveContainer width="100%" height={230}><PieChart><Pie data={languages} dataKey="bytes" nameKey="name" innerRadius={62} outerRadius={91} paddingAngle={3} stroke="none">{languages.map((item, i) => <Cell key={item.name} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip contentStyle={{ background: "#151e2e", border: "1px solid #30405a", borderRadius: 8, color: "#fff" }} formatter={v => `${fmt.format(v)} bytes`} /></PieChart></ResponsiveContainer>
                <div className="donut-center"><b>{languages.length}</b><small>LANGUAGES</small></div>
              </div>
              <div className="language-legend">{languages.slice(0, 6).map((item, i) => <div key={item.name}><div><span><i style={{ background: COLORS[i % COLORS.length] }} />{item.name}</span><b>{totalBytes ? (item.bytes / totalBytes * 100).toFixed(1) : 0}%</b></div><div className="track"><i style={{ width: `${totalBytes ? item.bytes / totalBytes * 100 : 0}%`, background: COLORS[i % COLORS.length] }} /></div></div>)}</div>
            </div> : <div className="empty-chart">No language statistics returned by Code2.</div>}
          </article>
          <article className="panel" id="contributors">
            <Heading tag="COMMUNITY" title="Top contributors" note="Contribution counts returned by Code2." />
            {data.contributors?.length ? <ResponsiveContainer width="100%" height={275}><BarChart data={data.contributors.slice(0, 8)} layout="vertical" margin={{ left: 8, right: 16, top: 5, bottom: 5 }}><CartesianGrid stroke="#29364b" horizontal={false} /><XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: "#8493aa", fontSize: 10 }} /><YAxis type="category" dataKey="username" width={85} axisLine={false} tickLine={false} tick={{ fill: "#bdc9da", fontSize: 10 }} /><Tooltip contentStyle={{ background: "#151e2e", border: "1px solid #30405a", borderRadius: 8, color: "#fff" }} /><Bar dataKey="contributions" name="Contributions" fill="#9272ed" radius={[0, 5, 5, 0]} barSize={16} /></BarChart></ResponsiveContainer> : <div className="empty-chart">No contributor statistics returned by Code2.</div>}
          </article>
        </section>
        <section className="panel commits" id="commits">
          <Heading tag="LATEST DEVELOPMENT" title="Recent commits" note="Latest commits returned by Code2 (up to 10)." right={<span className="count">{data.commits?.length || 0} RECORDS</span>} />
          {data.commits?.length ? <div className="table-wrap"><table><thead><tr><th>COMMIT MESSAGE</th><th>AUTHOR</th><th>DATE</th></tr></thead><tbody>{data.commits.map((commit, i) => <tr key={`${commit.date}-${i}`}><td>{(commit.message || "No commit message").split("\n")[0]}</td><td>{commit.author || "Unknown"}</td><td>{commit.date ? new Date(commit.date).toLocaleDateString() : "Unknown"}</td></tr>)}</tbody></table></div> : <div className="empty-chart">No recent commits were returned by Code2.</div>}
        </section>
      </>}

      <section className="panel history" id="history">
        <Heading tag="LOCAL DATABASE" title="Recent analyses" note="Previously analyzed repositories saved in your SQLite database." right={<button className="refresh" onClick={refreshHistory} title="Refresh history"><RefreshCw size={15} /></button>} />
        {history.length ? <div className="history-list">{history.map((item, i) => <div className="history-row" key={`${item.full_name}-${item.recorded_at}-${i}`}><Code2 size={17} /><div><b>{item.full_name}</b><small>{item.recorded_at ? new Date(item.recorded_at).toLocaleString() : "Date unavailable"}</small></div><span>☆ {fmt.format(item.stars)}</span><span>⑂ {fmt.format(item.forks)}</span><span>◎ {fmt.format(item.open_issues)}</span></div>)}</div> : <div className="empty-chart">Analyze a repository to build your search history.</div>}
      </section>
      <footer>© {new Date().getFullYear()} RepoLens <span>React · FastAPI · SQLite · Code2 REST API</span></footer>
    </main>
  </div>;
}
