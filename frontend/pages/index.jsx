import { useState } from 'react';

export default function Home(){
  const [token, setToken] = useState('');
  const [fileKey, setFileKey] = useState('');
  const [teamId, setTeamId] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);

  async function analyze(){
    setLoading(true);
    try {
      const resp = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/api/figma/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, fileKey, teamId })
      });
      const json = await resp.json();
      if (json.error) { alert(json.error); setResults([]); return; }
      setResults(json.results || []);
    } catch (err) {
      alert('Error: ' + (err.message || err));
    } finally {
      setLoading(false);
    }
  }

  function downloadCSV(){
    const rows = [];
    results.forEach(r=>{
      (r.detachedInstances||[]).forEach(inst=>{
        rows.push([r.fileKey, r.fileName || r.fileKey, inst.id || '', inst.name || '', inst.path || ''].map(v=>`"\${String(v).replace(/"/g,'""')}"`).join(','));
      });
    });
    if (rows.length === 0) { alert('No data'); return; }
    const csv = ['fileKey,fileName,instanceId,name,path', ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'detached-instances.csv'; a.click(); URL.revokeObjectURL(url);
  }

  return (
    <div style={{ padding: 24, fontFamily: 'Inter, Arial, sans-serif' }}>
      <h1>figma-metricas-ds</h1>
      <div style={{ background: '#fff', padding: 16, borderRadius: 8, maxWidth: 900 }}>
        <h3>Figma Access</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <div>
            <label>Personal Access Token</label><br/>
            <input value={token} onChange={e=>setToken(e.target.value)} style={{ width: '100%' }} placeholder="FIGMA_TOKEN" />
          </div>
          <div>
            <label>File Key (optional)</label><br/>
            <input value={fileKey} onChange={e=>setFileKey(e.target.value)} style={{ width: '100%' }} placeholder="file key" />
          </div>
          <div>
            <label>Team ID (optional)</label><br/>
            <input value={teamId} onChange={e=>setTeamId(e.target.value)} style={{ width: '100%' }} placeholder="team id" />
          </div>
        </div>
        <div style={{ marginTop: 12 }}>
          <button onClick={analyze} disabled={loading}>{loading ? 'Analyzing...' : 'Analyze'}</button>
          <button onClick={downloadCSV} style={{ marginLeft: 8 }}>Download CSV</button>
        </div>
      </div>

      <div style={{ marginTop: 20 }}>
        <h3>Results</h3>
        {results.length === 0 ? <div>No results yet</div> : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 420px', gap: 12 }}>
            <div style={{ background: '#fff', padding: 12, borderRadius: 8 }}>
              <h4>Files</h4>
              <table>
                <thead><tr><th>File</th><th>Key</th><th>Detached</th></tr></thead>
                <tbody>
                  {results.map((r,i)=>(
                    <tr key={r.fileKey+i}><td>{r.fileName}</td><td style={{ fontFamily:'monospace' }}>{r.fileKey}</td><td>{(r.detachedInstances||[]).length}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ background:'#fff', padding:12, borderRadius:8 }}>
              <h4>Detached instances</h4>
              <div style={{ maxHeight: 520, overflow: 'auto' }}>
                <table>
                  <thead><tr><th>File</th><th>ID</th><th>Name</th><th>Path</th></tr></thead>
                  <tbody>
                    {results.flatMap(r => (r.detachedInstances||[]).map((inst,i)=>({fileName:r.fileName||r.fileKey, fileKey:r.fileKey, inst}))).map((row,idx)=>(
                      <tr key={idx}><td>{row.fileName}</td><td style={{ fontFamily:'monospace' }}>{row.inst.id}</td><td>{row.inst.name}</td><td>{row.inst.path}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
