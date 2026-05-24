// RecommendationEngine-AI — Full Recommendation System
// ============================================================

let users = [];
let items = [];
let ratings = {}; // {userId: {itemId: rating}}
let similarityMatrix = {};

// ---- Initialization ----
document.addEventListener('DOMContentLoaded', () => {
  renderManageLists();
  renderMatrix();
  updateUserSelect();
});

// ---- Data Management ----
function addUser() {
  const name = document.getElementById('newUserName').value.trim();
  if (!name) return;
  if (users.find(u => u.name === name)) { alert('User already exists'); return; }
  const id = 'u_' + Date.now();
  users.push({ id, name });
  document.getElementById('newUserName').value = '';
  renderManageLists();
  renderMatrix();
  updateUserSelect();
}

function removeUser(id) {
  users = users.filter(u => u.id !== id);
  delete ratings[id];
  renderManageLists();
  renderMatrix();
  updateUserSelect();
}

function addItem() {
  const name = document.getElementById('newItemName').value.trim();
  if (!name) return;
  if (items.find(i => i.name === name)) { alert('Item already exists'); return; }
  const id = 'i_' + Date.now();
  const category = document.getElementById('newItemCategory').value;
  items.push({ id, name, category, attributes: generateAttributes(category) });
  document.getElementById('newItemName').value = '';
  renderManageLists();
  renderMatrix();
}

function removeItem(id) {
  items = items.filter(i => i.id !== id);
  Object.values(ratings).forEach(ur => { delete ur[id]; });
  renderManageLists();
  renderMatrix();
}

function generateAttributes(category) {
  const attrs = {
    movie: { genre: ['action','comedy','drama','scifi','horror','romance'][Math.floor(Math.random()*6)], year: 2020+Math.floor(Math.random()*6), rating: ['G','PG','PG-13','R'][Math.floor(Math.random()*4)] },
    book: { genre: ['fiction','non-fiction','mystery','fantasy','sci-fi','biography'][Math.floor(Math.random()*6)], pages: Math.floor(Math.random()*400+100), format: ['hardcover','paperback','ebook'][Math.floor(Math.random()*3)] },
    music: { genre: ['rock','pop','jazz','classical','hip-hop','electronic'][Math.floor(Math.random()*6)], year: 2018+Math.floor(Math.random()*8), bpm: Math.floor(Math.random()*100+80) },
    product: { type: ['electronics','clothing','home','sports','beauty','food'][Math.floor(Math.random()*6)], price: Math.floor(Math.random()*200+10), inStock: Math.random() > 0.2 },
    restaurant: { cuisine: ['italian','chinese','mexican','japanese','indian','thai'][Math.floor(Math.random()*6)], priceRange: ['$$','$$$','$$$$'][Math.floor(Math.random()*3)], delivery: Math.random() > 0.3 }
  };
  return attrs[category] || {};
}

function renderManageLists() {
  const userList = document.getElementById('userList');
  userList.innerHTML = users.map(u => `
    <div class="manage-item">
      <span class="item-name">👤 ${esc(u.name)}</span>
      <span class="item-meta">${Object.keys(ratings[u.id] || {}).length} ratings</span>
      <button class="del-btn" onclick="removeUser('${u.id}')" title="Remove">✕</button>
    </div>
  `).join('') || '<p class="placeholder" style="padding:20px">No users yet.</p>';

  const itemList = document.getElementById('itemList');
  itemList.innerHTML = items.map(i => `
    <div class="manage-item">
      <span class="item-name">📦 ${esc(i.name)}</span>
      <span class="item-meta">${i.category}</span>
      <button class="del-btn" onclick="removeItem('${i.id}')" title="Remove">✕</button>
    </div>
  `).join('') || '<p class="placeholder" style="padding:20px">No items yet.</p>';
}

function updateUserSelect() {
  const sel = document.getElementById('recUser');
  sel.innerHTML = users.map(u => `<option value="${u.id}">${esc(u.name)}</option>`).join('');
}

// ---- Rating Matrix ----
function renderMatrix() {
  const head = document.getElementById('matrixHead');
  const body = document.getElementById('matrixBody');
  if (users.length === 0 || items.length === 0) {
    head.innerHTML = '';
    body.innerHTML = '<tr><td colspan="100" class="placeholder" style="padding:40px">Add users and items in the Manage tab first.</td></tr>';
    return;
  }
  head.innerHTML = '<tr><th>User</th>' + items.map(i => `<th title="${i.category}">${esc(i.name)}</th>`).join('') + '</tr>';
  body.innerHTML = users.map(u => {
    const cells = items.map(item => {
      const rating = (ratings[u.id] || {})[item.id] || 0;
      const classes = rating > 0 ? `rating-cell rated r${rating}` : 'rating-cell';
      const stars = rating > 0 ? '★'.repeat(rating) + '☆'.repeat(5 - rating) : '☆☆☆☆☆';
      return `<td><span class="${classes}" onclick="rate('${u.id}','${item.id}')" title="Click to cycle rating">${rating > 0 ? rating + '/5' : '-'}</span></td>`;
    }).join('');
    return `<tr><td>${esc(u.name)}</td>${cells}</tr>`;
  }).join('');
}

function rate(userId, itemId) {
  if (!ratings[userId]) ratings[userId] = {};
  const current = ratings[userId][itemId] || 0;
  ratings[userId][itemId] = current >= 5 ? 0 : current + 1;
  renderMatrix();
}

// ---- Similarity Calculation ----
function computeSimilarity() {
  if (users.length < 2) { alert('Need at least 2 users'); return; }
  const method = document.getElementById('simMethod').value;
  similarityMatrix = {};

  for (let i = 0; i < users.length; i++) {
    for (let j = 0; j < users.length; j++) {
      if (i === j) { similarityMatrix[users[i].id + '_' + users[j].id] = 1; continue; }
      const sim = calculateSimilarity(users[i].id, users[j].id, method);
      similarityMatrix[users[i].id + '_' + users[j].id] = sim;
    }
  }

  renderSimilarity(method);
}

function calculateSimilarity(userId1, userId2, method) {
  const r1 = ratings[userId1] || {};
  const r2 = ratings[userId2] || {};

  // Common items
  const common = Object.keys(r1).filter(k => r2[k] !== undefined);
  if (common.length === 0) return 0;

  if (method === 'cosine') {
    let dot = 0, mag1 = 0, mag2 = 0;
    common.forEach(itemId => {
      dot += r1[itemId] * r2[itemId];
      mag1 += r1[itemId] ** 2;
      mag2 += r2[itemId] ** 2;
    });
    if (mag1 === 0 || mag2 === 0) return 0;
    return dot / (Math.sqrt(mag1) * Math.sqrt(mag2));
  }

  if (method === 'pearson') {
    if (common.length < 2) return 0;
    const mean1 = common.reduce((s, k) => s + r1[k], 0) / common.length;
    const mean2 = common.reduce((s, k) => s + r2[k], 0) / common.length;
    let num = 0, den1 = 0, den2 = 0;
    common.forEach(itemId => {
      const d1 = r1[itemId] - mean1;
      const d2 = r2[itemId] - mean2;
      num += d1 * d2;
      den1 += d1 ** 2;
      den2 += d2 ** 2;
    });
    if (den1 === 0 || den2 === 0) return 0;
    return num / (Math.sqrt(den1) * Math.sqrt(den2));
  }

  if (method === 'euclidean') {
    let sum = 0;
    common.forEach(itemId => { sum += (r1[itemId] - r2[itemId]) ** 2; });
    return 1 / (1 + Math.sqrt(sum));
  }

  return 0;
}

function renderSimilarity(method) {
  const container = document.getElementById('simResults');
  if (users.length < 2) {
    container.innerHTML = '<p class="placeholder">Need at least 2 users.</p>';
    return;
  }
  let html = `<table class="sim-table"><thead><tr><th>${method === 'euclidean' ? 'Distance' : 'Similarity'} — ${method}</th>`;
  users.forEach(u => { html += `<th>${esc(u.name)}</th>`; });
  html += '</tr></thead><tbody>';
  users.forEach(u1 => {
    html += `<tr><td>${esc(u1.name)}</td>`;
    users.forEach(u2 => {
      const sim = similarityMatrix[u1.id + '_' + u2.id] || 0;
      const color = u1.id === u2.id ? '#64748b' : sim > 0.7 ? '#4ade80' : sim > 0.3 ? '#fbbf24' : '#f87171';
      html += `<td><span class="sim-val" style="background:${color}22;color:${color}">${sim.toFixed(3)}</span></td>`;
    });
    html += '</tr>';
  });
  html += '</tbody></table>';

  // Top similar pairs
  const pairs = [];
  for (let i = 0; i < users.length; i++) {
    for (let j = i + 1; j < users.length; j++) {
      const sim = similarityMatrix[users[i].id + '_' + users[j].id] || 0;
      pairs.push({ u1: users[i].name, u2: users[j].name, sim });
    }
  }
  pairs.sort((a, b) => b.sim - a.sim);
  html += '<div style="margin-top:20px"><h3 style="font-size:14px;margin-bottom:10px">🏆 Most Similar Pairs</h3>';
  pairs.slice(0, 5).forEach((p, i) => {
    html += `<div class="rec-card"><span class="rec-rank">#${i+1}</span>
      <div class="rec-info"><div class="rec-name">${esc(p.u1)} ↔ ${esc(p.u2)}</div></div>
      <div class="rec-score"><div class="rec-score-val">${p.sim.toFixed(3)}</div><div class="rec-score-label">similarity</div></div></div>`;
  });
  html += '</div>';

  container.innerHTML = html;
}

// ---- Recommendations ----
function generateRecommendations() {
  const userId = document.getElementById('recUser').value;
  const method = document.getElementById('recMethod').value;
  const topN = parseInt(document.getElementById('recTopN').value) || 5;
  if (!userId || users.length === 0) { alert('Select a user'); return; }
  const container = document.getElementById('recResults');

  if (method === 'collaborative') {
    const recs = collaborativeFiltering(userId, topN);
    renderRecResults(container, recs, 'Collaborative Filtering');
  } else if (method === 'content') {
    const recs = contentBasedFiltering(userId, topN);
    renderRecResults(container, recs, 'Content-Based');
  } else {
    const collab = collaborativeFiltering(userId, topN * 2);
    const content = contentBasedFiltering(userId, topN * 2);
    // Merge: average scores for common items
    const merged = {};
    collab.forEach(r => { merged[r.itemId] = { ...r, score: r.score * 0.6 }; });
    content.forEach(r => {
      if (merged[r.itemId]) merged[r.itemId].score += r.score * 0.4;
      else merged[r.itemId] = { ...r, score: r.score * 0.4 };
    });
    const recs = Object.values(merged).sort((a, b) => b.score - a.score).slice(0, topN);
    renderRecResults(container, recs, 'Hybrid');
  }
}

function collaborativeFiltering(userId, topN) {
  const userRatings = ratings[userId] || {};
  const unrated = items.filter(i => userRatings[i.id] === undefined);
  if (unrated.length === 0) return [];

  // Compute similarity with all other users
  const sims = users
    .filter(u => u.id !== userId)
    .map(u => ({ userId: u.id, sim: calculateSimilarity(userId, u.id, 'cosine') }))
    .filter(s => s.sim > 0)
    .sort((a, b) => b.sim - a.sim)
    .slice(0, 10); // Top 10 similar users

  if (sims.length === 0) return [];

  const recs = unrated.map(item => {
    let weightedSum = 0, simSum = 0;
    sims.forEach(({ userId: otherId, sim }) => {
      const otherRating = (ratings[otherId] || {})[item.id];
      if (otherRating) {
        weightedSum += sim * otherRating;
        simSum += Math.abs(sim);
      }
    });
    const score = simSum > 0 ? weightedSum / simSum : 0;
    return { itemId: item.id, name: item.name, category: item.category, score };
  }).filter(r => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topN);

  return recs;
}

function contentBasedFiltering(userId, topN) {
  const userRatings = ratings[userId] || {};
  const unrated = items.filter(i => userRatings[i.id] === undefined);
  if (unrated.length === 0) return [];

  // Build user preference profile from rated items
  const ratedItems = items.filter(i => userRatings[i.id] !== undefined);
  if (ratedItems.length === 0) return [];

  const prefProfile = {};
  ratedItems.forEach(item => {
    const rating = userRatings[item.id];
    const weight = rating / 5;
    Object.entries(item.attributes).forEach(([key, value]) => {
      if (!prefProfile[key]) prefProfile[key] = {};
      if (typeof value === 'number') {
        if (!prefProfile[key].avg) prefProfile[key] = { avg: 0, weight: 0, type: 'number' };
        prefProfile[key].avg += value * weight;
        prefProfile[key].weight += weight;
      } else {
        if (!prefProfile[key].counts) prefProfile[key] = { counts: {}, type: 'category' };
        prefProfile[key].counts[value] = (prefProfile[key].counts[value] || 0) + weight;
      }
    });
  });

  // Score unrated items based on preference profile
  const recs = unrated.map(item => {
    let score = 0;
    let factors = 0;
    Object.entries(item.attributes).forEach(([key, value]) => {
      const pref = prefProfile[key];
      if (!pref) return;
      if (pref.type === 'number' && pref.weight > 0) {
        const avg = pref.avg / pref.weight;
        const normalized = 1 - Math.min(Math.abs(value - avg) / avg, 1);
        score += normalized * 5;
        factors++;
      } else if (pref.type === 'category' && pref.counts) {
        const total = Object.values(pref.counts).reduce((a, b) => a + b, 0);
        const matchScore = (pref.counts[value] || 0) / total;
        score += matchScore * 5;
        factors++;
      }
    });
    return { itemId: item.id, name: item.name, category: item.category, score: factors > 0 ? score / factors : 0 };
  }).sort((a, b) => b.score - a.score).slice(0, topN);

  return recs;
}

function renderRecResults(container, recs, methodName) {
  if (recs.length === 0) {
    container.innerHTML = '<p class="placeholder">No recommendations available. Rate some items first!</p>';
    return;
  }
  const maxScore = recs[0].score;
  let html = `<div style="margin-bottom:14px;color:#94a3b8;font-size:13px">📋 ${methodName} — Top ${recs.length} recommendations</div>`;
  recs.forEach((rec, i) => {
    const pct = maxScore > 0 ? (rec.score / maxScore * 100).toFixed(0) : 0;
    html += `<div class="rec-card">
      <span class="rec-rank">#${i + 1}</span>
      <div class="rec-info">
        <div class="rec-name">${esc(rec.name)}</div>
        <div class="rec-meta">${rec.category}</div>
      </div>
      <div class="rec-score">
        <div class="rec-score-val">${rec.score.toFixed(3)}</div>
        <div class="rec-score-label">score (${pct}%)</div>
      </div>
    </div>`;
  });
  container.innerHTML = html;
}

// ---- Tab Switching ----
function switchTab(name, btn) {
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.getElementById('tab-' + name).classList.add('active');
  btn.classList.add('active');
}

// ---- Load Sample Data ----
function loadSampleData() {
  users = [
    { id: 'u1', name: 'Alice' },
    { id: 'u2', name: 'Bob' },
    { id: 'u3', name: 'Charlie' },
    { id: 'u4', name: 'Diana' },
    { id: 'u5', name: 'Eve' }
  ];
  items = [
    { id: 'i1', name: 'Inception', category: 'movie', attributes: { genre: 'scifi', year: 2010, rating: 'PG-13' } },
    { id: 'i2', name: 'The Matrix', category: 'movie', attributes: { genre: 'scifi', year: 1999, rating: 'R' } },
    { id: 'i3', name: 'Titanic', category: 'movie', attributes: { genre: 'romance', year: 1997, rating: 'PG-13' } },
    { id: 'i4', name: 'Interstellar', category: 'movie', attributes: { genre: 'scifi', year: 2014, rating: 'PG-13' } },
    { id: 'i5', name: 'Dune', category: 'movie', attributes: { genre: 'scifi', year: 2021, rating: 'PG-13' } },
    { id: 'i6', name: 'Pride & Prejudice', category: 'book', attributes: { genre: 'fiction', pages: 432, format: 'paperback' } },
    { id: 'i7', name: 'Dune Book', category: 'book', attributes: { genre: 'sci-fi', pages: 688, format: 'hardcover' } },
    { id: 'i8', name: 'Thriller', category: 'music', attributes: { genre: 'pop', year: 1982, bpm: 118 } },
  ];
  ratings = {
    u1: { i1: 5, i2: 4, i3: 2, i4: 5, i8: 3 },
    u2: { i1: 4, i2: 5, i3: 1, i5: 3, i7: 4 },
    u3: { i1: 3, i3: 5, i6: 5, i7: 3, i8: 4 },
    u4: { i2: 2, i4: 5, i5: 5, i6: 3, i8: 1 },
    u5: { i1: 4, i2: 4, i3: 3, i6: 4, i8: 5 }
  };
  renderManageLists();
  renderMatrix();
  updateUserSelect();
  document.getElementById('simResults').innerHTML = '<p class="placeholder">Configure and click "Compute" to see similarity matrix.</p>';
  document.getElementById('recResults').innerHTML = '<p class="placeholder">Select a user and generate recommendations.</p>';
}

function clearAll() {
  users = []; items = []; ratings = {}; similarityMatrix = {};
  renderManageLists();
  renderMatrix();
  updateUserSelect();
  document.getElementById('simResults').innerHTML = '<p class="placeholder">Configure and click "Compute" to see similarity matrix.</p>';
  document.getElementById('recResults').innerHTML = '<p class="placeholder">Select a user and generate recommendations.</p>';
}

// ---- Export ----
function exportRecommendations() {
  const userId = document.getElementById('recUser').value;
  if (!userId) { alert('Generate recommendations first'); return; }
  const method = document.getElementById('recMethod').value;
  const topN = parseInt(document.getElementById('recTopN').value) || 5;
  let recs;
  if (method === 'collaborative') recs = collaborativeFiltering(userId, topN);
  else if (method === 'content') recs = contentBasedFiltering(userId, topN);
  else { recs = [...collaborativeFiltering(userId, topN*2), ...contentBasedFiltering(userId, topN*2)].slice(0, topN); }

  const user = users.find(u => u.id === userId);
  const lines = ['Rank,Item,Category,Score,Method'];
  recs.forEach((r, i) => {
    lines.push(`${i+1},"${r.name}","${r.category}",${r.score.toFixed(4)},"${method}"`);
  });
  const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `recommendations_${user ? user.name : 'export'}_${new Date().toISOString().slice(0,10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function esc(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
