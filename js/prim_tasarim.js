/**
 * // PRIM TASARIM 
 */

let nodes = [];
let edges = [];
let graph = [];
let isDragging = false;
let startNode = null;
let mousePos = { x: 0, y: 0 };

let isAnalysisMode = false;
let stepIndex = -1;
let steps = [];
let totalMstWeight = 0;

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

window.clearCanvas = () => {
    nodes = []; edges = []; graph = [];
    resetAnalysis();
    draw();
};

canvas.onmousedown = (e) => {
    if (isAnalysisMode) return;
    const pos = getMousePos(e);
    const clickedNode = nodes.find(n => Math.hypot(n.x - pos.x, n.y - pos.y) < 22);
    
    if (clickedNode) {
        isDragging = true;
        startNode = clickedNode;
    } else {
        nodes.push({ id: String.fromCharCode(65 + nodes.length), x: pos.x, y: pos.y });
        draw();
    }
};

canvas.onmousemove = (e) => { if (isDragging) { mousePos = getMousePos(e); draw(); } };

canvas.onmouseup = (e) => {
    if (isDragging && startNode) {
        const pos = getMousePos(e);
        const endNode = nodes.find(n => Math.hypot(n.x - pos.x, n.y - pos.y) < 22);
        if (endNode && endNode !== startNode) {
            const weight = parseInt(prompt("Kenar Ağırlığı:", "1"));
            if (!isNaN(weight)) {
                const ex = edges.find(ed => (ed.u === startNode.id && ed.v === endNode.id) || (ed.u === endNode.id && ed.v === startNode.id));
                if (!ex) edges.push({ u: startNode.id, v: endNode.id, w: weight }); else ex.w = weight;
            }
        }
    }
    isDragging = false;
    startNode = null;
    draw();
};

function getMousePos(e) { 
    const rect = canvas.getBoundingClientRect(); 
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }; 
}

function minKey(key, mstSet) {
    var min = Infinity; var min_idx = -1;
    for (var v = 0; v < nodes.length; v++) {
        if (!mstSet[v] && key[v] < min) { min = key[v]; min_idx = v; }
    }
    return min_idx;
}

/**

 * // PRIM ALGORİTMASI - BAŞLANGIÇ

 */
function runPrimAlgorithm(startIndex) {
    const V = nodes.length;
    graph = Array.from({ length: V }, () => Array(V).fill(0));
    edges.forEach(e => {
        const u = nodes.findIndex(n => n.id === e.u);
        const v = nodes.findIndex(n => n.id === e.v);
        graph[u][v] = graph[v][u] = e.w;
    });

    let parent = []; let key = []; let mstSet = [];
    steps = []; totalMstWeight = 0;

    for (let i = 0; i < V; i++) { key[i] = Infinity; mstSet[i] = false; }
    key[startIndex] = 0; parent[startIndex] = -1;

    steps.push({ visited: [nodes[startIndex].id], edge: null, currentWeight: 0, controlInfo: "Başlangıç: " + nodes[startIndex].id });

    for (let count = 0; count < V; count++) {
        let u = minKey(key, mstSet);
        if (u === -1) break;
        mstSet[u] = true;

        if (parent[u] !== -1) {
            let w = graph[u][parent[u]];
            totalMstWeight += w;
            steps.push({
                visited: nodes.filter((n, idx) => mstSet[idx]).map(n => n.id),
                edge: { src: nodes[parent[u]].id, dest: nodes[u].id, weight: w },
                currentWeight: totalMstWeight,
                controlInfo: nodes[parent[u]].id + "-" + nodes[u].id
            });
        }

        for (let v = 0; v < V; v++) {
            if (graph[u][v] !== 0 && !mstSet[v] && graph[u][v] < key[v]) {
                parent[v] = u; key[v] = graph[u][v];
            }
        }
    }
}
/** // --- BİTİŞ --- */

window.startPrim = () => {
    if (nodes.length === 0) return alert("Düğüm yok!");
    resetAnalysis();
    let choice = prompt("Başlangıç Düğümü:", nodes[0].id);
    let sIdx = nodes.findIndex(n => n.id === (choice || "").toUpperCase());
    if (sIdx === -1) return;
    runPrimAlgorithm(sIdx);
    stepIndex = 0; isAnalysisMode = true; updateUI();
};

function resetAnalysis() { isAnalysisMode = false; stepIndex = -1; steps = []; totalMstWeight = 0; }

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const currentStep = isAnalysisMode ? steps[stepIndex] : null;
    const visitedList = currentStep ? currentStep.visited : [];

    edges.forEach(edge => {
        const n1 = nodes.find(n => n.id === edge.u);
        const n2 = nodes.find(n => n.id === edge.v);
        const inMST = isAnalysisMode && steps.slice(0, stepIndex + 1).some(s => s.edge && ((s.edge.src === n1.id && s.edge.dest === n2.id) || (s.edge.src === n2.id && s.edge.dest === n1.id)));
        ctx.beginPath(); ctx.strokeStyle = inMST ? "#22c55e" : "#e2e8f0"; ctx.lineWidth = inMST ? 5 : 2;
        ctx.moveTo(n1.x, n1.y); ctx.lineTo(n2.x, n2.y); ctx.stroke();
        ctx.fillStyle = "#1e293b"; ctx.font = "bold 13px Arial";
        ctx.fillText(edge.w, (n1.x + n2.x) / 2, (n1.y + n2.y) / 2 - 5);
    });

    if (isDragging && startNode) { ctx.beginPath(); ctx.strokeStyle = "#94a3b8"; ctx.setLineDash([5, 5]); ctx.moveTo(startNode.x, startNode.y); ctx.lineTo(mousePos.x, mousePos.y); ctx.stroke(); ctx.setLineDash([]); }

    nodes.forEach(n => {
        const isVisited = visitedList.includes(n.id);
        ctx.beginPath(); ctx.arc(n.x, n.y, 22, 0, Math.PI * 2);
        ctx.fillStyle = isVisited ? "#22c55e" : (startNode === n ? "#fde68a" : "#ef4444");
        ctx.fill(); ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.fillText(n.id, n.x, n.y + 5);
    });
}

function updateUI() {
    const tableBody = document.getElementById('edgeListBody');
    const stats = document.getElementById('final-stats');
    const current = steps[stepIndex];
    tableBody.innerHTML = steps.slice(1, stepIndex + 1).map((s, idx) => `<tr><td>${idx + 1}</td><td>${s.edge.src}-${s.edge.dest}</td><td>${s.edge.weight}</td></tr>`).join('');
    stats.innerHTML = `<div style="background: #fffdf9; padding: 20px; border-radius: 12px; border: 1px solid #fde68a; border-left: 6px solid #f59e0b; text-align:center;">
        <h3 style="color:#92400e; margin-bottom:15px; font-size:1.2rem;">Analiz Durumu</h3>
        <p style="color:#92400e; font-size:1.1rem; margin:8px 0;">Mevcut MST Ağırlığı: <b>${current.currentWeight}</b></p>
        <p style="color:#92400e; font-size:1.1rem; margin:8px 0;">Kontrol: <b style="color:#0f172a;">${current.controlInfo}</b></p>
    </div>`;
    draw();
}

window.nextStep = () => { if (isAnalysisMode && stepIndex < steps.length - 1) { stepIndex++; updateUI(); } };
window.prevStep = () => { if (isAnalysisMode && stepIndex > 0) { stepIndex--; updateUI(); } };
draw();