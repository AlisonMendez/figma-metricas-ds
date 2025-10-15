// backend/src/utils/analyzeComponents.js
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
const FIGMA_API_BASE = 'https://api.figma.com/v1';

function headers(token){
  return {'X-Figma-Token': token, 'Content-Type': 'application/json'};
}

async function getFile(token, fileKey){
  const url = `${FIGMA_API_BASE}/files/${fileKey}`;
  const res = await fetch(url, { headers: headers(token) });
  if (!res.ok){
    const t = await res.text();
    const err = new Error(`Figma GET file ${res.status}: ${t}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

async function listTeamProjects(token, teamId){
  const url = `${FIGMA_API_BASE}/teams/${teamId}/projects`;
  const res = await fetch(url, { headers: headers(token) });
  if (!res.ok){
    const text = await res.text();
    throw new Error(`teams projects ${res.status} ${text}`);
  }
  const json = await res.json();
  return json.projects || [];
}

async function listProjectFiles(token, projectId){
  const url = `${FIGMA_API_BASE}/projects/${projectId}/files`;
  const res = await fetch(url, { headers: headers(token) });
  if (!res.ok){
    const text = await res.text();
    throw new Error(`project files ${res.status} ${text}`);
  }
  const json = await res.json();
  return json.files || [];
}

// walk nodes and find INSTANCE without componentId (detached)
function walkNodes(node, path = [], collector = []){
  if (!node) return;
  const cur = path.slice();
  if (node.name) cur.push(node.name);

  if (node.type === 'INSTANCE' && !node.componentId){
    collector.push({
      id: node.id || null,
      name: node.name || '(no name)',
      path: cur.join(' / '),
      type: node.type,
      visible: node.visible,
      absoluteBoundingBox: node.absoluteBoundingBox || null
    });
  }

  if (node.children && Array.isArray(node.children)){
    node.children.forEach(ch => walkNodes(ch, cur, collector));
  }
  return collector;
}

function findDetachedInstancesFromFileJson(fileJson){
  if (!fileJson || !fileJson.document) return [];
  return walkNodes(fileJson.document, [], []);
}

async function analyzeDetachedInstances({ token, fileKey, teamId, projectId }){
  if (!token) throw new Error('token required');
  const results = [];
  const scanned = [];

  async function analyzeFileKey(fk){
    try {
      const fileJson = await getFile(token, fk);
      const detached = findDetachedInstancesFromFileJson(fileJson);
      // also get components map (componentId => metadata) if present
      const componentsMap = fileJson.components || {};
      return { fileKey: fk, fileName: fileJson.name || fk, detachedInstances: detached, componentsMap };
    } catch (err){
      return { fileKey: fk, fileName: null, error: err.message, detachedInstances: [] };
    }
  }

  if (fileKey){
    const r = await analyzeFileKey(fileKey);
    results.push(r);
    scanned.push(fileKey);
    return { scannedFilesCount: scanned.length, totalDetached: results.reduce((s,x)=>s+(x.detachedInstances||[]).length,0), results };
  }

  if (teamId){
    const projects = await listTeamProjects(token, teamId);
    const toScan = [];
    for (const p of projects){
      if (projectId && p.id !== projectId) continue;
      const files = await listProjectFiles(token, p.id);
      for (const f of files) toScan.push({ key: f.key, name: f.name, projectId: p.id, projectName: p.name });
    }
    for (const f of toScan){
      const r = await analyzeFileKey(f.key);
      results.push(Object.assign(r, { projectId: f.projectId, projectName: f.projectName }));
      scanned.push(f.key);
    }
    return { scannedFilesCount: scanned.length, totalDetached: results.reduce((s,x)=>s+(x.detachedInstances||[]).length,0), results };
  }

  throw new Error('fileKey or teamId required');
}

module.exports = { analyzeDetachedInstances };
