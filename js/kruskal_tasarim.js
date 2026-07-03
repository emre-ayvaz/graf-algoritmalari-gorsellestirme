/**
 * KRUSKAL TASARIM VE ANALİZ MOTORU
 */

let nodes = [];
let edges = [];
let mode = 'node'; 
let selectedNode = null;
let isDraggingEdge = false;
let dragX = 0; dragY = 0;

let isAnalysisMode = false;
let stepIndex = -1;
let steps = [];
let totalGraphWeight = 0; 
let mstWeight = 0;

const canvas = document.getElementById('designCanvas');
const ctx = canvas.getContext('2d');

// --- TASARIM ETKİLEŞİMLERİ ---
canvas.addEventListener('mousedown', (e) => {
    if (isAnalysisMode) return;
    const { x, y } = getMousePos(e);
    const clickedNode = nodes.find(n => Math.hypot(n.x - x, n.y - y) < 25);
    if (mode === 'node') {
        const id = String.fromCharCode(65 + nodes.length);
        nodes.push({ id, x, y });
        draw();
    } else if (mode === 'edge' && clickedNode) {
        selectedNode = clickedNode;
        isDraggingEdge = true;
        dragX = x; dragY = y;
    }
});

canvas.addEventListener('mousemove', (e) => {
    if (isAnalysisMode || !isDraggingEdge) return;
    const { x, y } = getMousePos(e);
    dragX = x; dragY = y;
    draw();
});

canvas.addEventListener('mouseup', (e) => {
    if (isAnalysisMode || !isDraggingEdge) return;
    const { x, y } = getMousePos(e);
    const targetNode = nodes.find(n => Math.hypot(n.x - x, n.y - y) < 25);
    if (targetNode && selectedNode && targetNode !== selectedNode) {
        const weight = prompt("Kenar ağırlığını girin:", "1");
        if (weight !== null) {
            edges.push({ src: selectedNode.id, dest: targetNode.id, weight: parseInt(weight) });
        }
    }
    isDraggingEdge = false; selectedNode = null; draw();
});

function getMousePos(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

//
// --- KRUSKAL ALGORİTMASI BAŞLANGIÇ 
// 
function kruskalLogic(edgesInput, nodesInput) {
    let parent = {};
    let rank = {};

    // 1. ADIM: Başlangıç (Disjoint Set)
    for (let n of nodesInput) {
        let nodeId = n.id || n;
        parent[nodeId] = nodeId;
        rank[nodeId] = 0;
    }

    // 2. ADIM: find (Path Compression)
    function find(x) {
        if (parent[x] !== x) {
            parent[x] = find(parent[x]);
        }
        return parent[x];
    }

    // 3. ADIM: union (Rank Bazlı Birleştirme)
    function union(x, y) {
        let rootX = find(x);
        let rootY = find(y);
        if (rootX === rootY) return false;
        if (rank[rootX] < rank[rootY]) {
            parent[rootX] = rootY;
        } else if (rank[rootX] > rank[rootY]) {
            parent[rootY] = rootX;
        } else {
            parent[rootY] = rootX;
            rank[rootX]++;
        }
        return true;
    }

    // 4. ADIM: Kenarları Sırala
    let sorted = [...edgesInput].sort((a, b) => a.weight - b.weight);
    let stepsArr = [];
    let currentCost = 0;

    // 5. ADIM: Ana Algoritma
    for (let edge of sorted) {
        let success = union(edge.src, edge.dest);
        if (success) currentCost += edge.weight;
        stepsArr.push({
            edge: edge,
            isCycle: !success,
            accumulatedWeight: currentCost
        });
    }
    return { stepsArr, totalCost: currentCost, sorted };
}
// 
// --- KRUSKAL ALGORİTMASI BİTİŞ ---
// 

function startKruskalAnalysis() {
    if (nodes.length < 2) return;
    const result = kruskalLogic(edges, nodes);
    steps = result.stepsArr;
    sortedEdges = result.sorted;
    mstWeight = result.totalCost;
    totalGraphWeight = edges.reduce((sum, e) => sum + e.weight, 0);
    isAnalysisMode = true;
    stepIndex = -1;
    document.getElementById('analysisControls').style.display = 'flex';
    document.getElementById('mainRunBtn').style.display = 'none';
    renderEdgeList(); nextStep();
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const isActuallyFinished = isAnalysisMode && stepIndex >= steps.length;

    edges.forEach(e => {
        const f = nodes.find(n => n.id === e.src);
        const t = nodes.find(n => n.id === e.dest);
        const inMST = isAnalysisMode && steps.slice(0, stepIndex + 1).some(s => !s.isCycle && s.edge === e);
        const isCurrent = isAnalysisMode && steps[stepIndex] && steps[stepIndex].edge === e;

        ctx.beginPath();
        if (isActuallyFinished) {
            if (inMST) { ctx.strokeStyle = "#22c55e"; ctx.lineWidth = 5; }
            else { ctx.strokeStyle = "#f1f5f9"; ctx.lineWidth = 1; }
        } else if (isCurrent) {
            ctx.strokeStyle = steps[stepIndex].isCycle ? "#ef4444" : "#22c55e";
            ctx.lineWidth = 6;
        } else if (inMST) {
            ctx.strokeStyle = "#22c55e"; ctx.lineWidth = 4;
        } else {
            ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 2;
        }
        ctx.moveTo(f.x, f.y); ctx.lineTo(t.x, t.y); ctx.stroke();
        if (!isActuallyFinished || inMST) {
            ctx.fillStyle = "#1e293b"; ctx.font = "bold 13px Arial";
            ctx.fillText(e.weight, (f.x + t.x) / 2, (f.y + t.y) / 2 - 8);
        }
    });

    if (isDraggingEdge && selectedNode) {
        ctx.beginPath(); ctx.setLineDash([5, 5]);
        ctx.strokeStyle = "#3b82f6"; ctx.lineWidth = 2;
        ctx.moveTo(selectedNode.x, selectedNode.y);
        ctx.lineTo(dragX, dragY); ctx.stroke(); ctx.setLineDash([]);
    }

    nodes.forEach(n => {
        ctx.beginPath(); ctx.arc(n.x, n.y, 22, 0, Math.PI * 2);
        ctx.fillStyle = "#1e293b"; ctx.fill();
        ctx.fillStyle = "#fff"; ctx.textAlign = "center";
        ctx.fillText(n.id, n.x, n.y + 5);
    });
}

function updateUI() {
    const isEnd = (stepIndex >= steps.length - 1);
    const stats = document.getElementById('final-stats');
    stats.style.display = 'block';

    if (isEnd) {
        const efficiency = totalGraphWeight > 0 ? (((totalGraphWeight - mstWeight) / totalGraphWeight) * 100).toFixed(1) : 0;
        stats.innerHTML = `
            <h4 style="color:#16a34a;">✓ MST Tamamlandı</h4>
            <p>Başlangıç (W): <b>${totalGraphWeight}</b> | MST (w): <b>${mstWeight}</b></p>
            <p style="color:#166534; background:#dcfce7; padding:4px 8px; border-radius:4px; display:inline-block; margin-top:5px;">Verimlilik: %${efficiency} Tasarruf</p>
        `;
    } else if (stepIndex >= 0) {
        stats.innerHTML = `<h4>Adım: ${stepIndex + 1} / ${steps.length}</h4><p>Mevcut w: ${steps[stepIndex].accumulatedWeight}</p>`;
    }

    sortedEdges.forEach((_, idx) => {
        const row = document.getElementById(`row-${idx}`);
        if (row) row.className = idx <= stepIndex ? (steps[idx].isCycle ? "rejected" : "accepted") : "";
    });
    draw();
}

window.nextStep = () => { if (stepIndex < steps.length) { stepIndex++; updateUI(); } };
window.prevStep = () => { if (stepIndex > 0) { stepIndex--; updateUI(); } };
window.setMode = (m) => {
    mode = m;
    document.getElementById('btnNode').className = m === 'node' ? 'tool-btn mode-active' : 'tool-btn';
    document.getElementById('btnEdge').className = m === 'edge' ? 'tool-btn mode-active' : 'tool-btn';
};
window.nextStep = () => { 
    // KONTROL: Eğer analiz modu aktif değilse (Analizi Başlat'a basılmamışsa)
    if (!isAnalysisMode) {
        alert("Lütfen önce 'Analizi Başlat' butonuna tıklayın!");
        return;
    }

    // Analiz başladıysa adımları ilerlet
    if (stepIndex < steps.length) { 
        stepIndex++; 
        updateUI(); 
    } 
};
window.clearCanvas = () => location.reload();
function renderEdgeList() {
    const body = document.getElementById('edgeListBody');
    body.innerHTML = sortedEdges.map((e, idx) => `
        <tr id="row-${idx}"><td style="font-weight:bold; color:#f59e0b;">${e.weight}</td><td>${e.src}</td><td>${e.dest}</td></tr>
    `).join('');
}