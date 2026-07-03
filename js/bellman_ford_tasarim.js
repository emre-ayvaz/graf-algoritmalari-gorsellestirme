let nodes = [];
let edges = [];
let mode = 'node'; 
let selectedNode = null;
let stepIndex = 0;
let allSteps = [];
const INF = 99999;
let isAnalysisMode = false;

// Sürükleme Animasyonu Değişkenleri
let isDraggingEdge = false;
let dragX = 0;
let dragY = 0;

const canvas = document.getElementById('designCanvas');
const ctx = canvas.getContext('2d');

// --- 1. ETKİLEŞİM VE SÜRÜKLEME ANIMASYONU ---
canvas.addEventListener('mousedown', (e) => {
    if (isAnalysisMode) return;
    const { x, y } = getMousePos(e);
    const clickedNode = nodes.find(n => Math.hypot(n.x - x, n.y - y) < 25);

    if (mode === 'node') {
        const id = nodes.length === 0 ? "S" : String.fromCharCode(65 + nodes.length - 1);
        nodes.push({ id, x, y });
        updateEdgeTable();
        draw();
    } else if (mode === 'edge' && clickedNode) {
        // Sürüklemeyi Başlat
        selectedNode = clickedNode;
        isDraggingEdge = true;
        dragX = x;
        dragY = y;
    }
});

canvas.addEventListener('mousemove', (e) => {
    if (isAnalysisMode || !isDraggingEdge) return;
    const { x, y } = getMousePos(e);
    dragX = x;
    dragY = y;
    draw(); // Her harekette geçici çizgiyi çiz
});

canvas.addEventListener('mouseup', (e) => {
    if (isAnalysisMode || !isDraggingEdge) return;
    const { x, y } = getMousePos(e);
    const clickedNode = nodes.find(n => Math.hypot(n.x - x, n.y - y) < 25);

    // Sürükleme bittiğinde bağlantıyı kur
    if (clickedNode && selectedNode && selectedNode !== clickedNode) {
        const weight = prompt("Kenar ağırlığını girin:", "1");
        if (weight !== null) {
            edges.push({ src: selectedNode.id, dest: clickedNode.id, weight: parseInt(weight) });
            updateEdgeTable();
        }
    }

    // Sıfırla
    isDraggingEdge = false;
    selectedNode = null;
    draw(); // Geçici çizgiyi silmek için tekrar çiz
});

function getMousePos(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

// --- 2. ÇİZİM MOTORU (Animasyonlu) ---
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const isEnd = isAnalysisMode && allSteps.length > 0 && stepIndex === allSteps.length - 1;
    const currentStep = isAnalysisMode ? allSteps[stepIndex] : null;

    // En Kısa Yol (Mavi Hat) Hesaplama
    let finalPathEdges = [];
    if (isEnd) {
        const targetNodeId = nodes[nodes.length - 1].id;
        let curr = targetNodeId;
        while (curr !== "-" && currentStep.p[curr] !== "-" && currentStep.p[curr] !== undefined) {
            finalPathEdges.push(`${currentStep.p[curr]}-${curr}`);
            curr = currentStep.p[curr];
            if(finalPathEdges.length > nodes.length) break;
        }
    }

    // VAR OLAN KENARLARI ÇİZ
    edges.forEach(e => {
        const f = nodes.find(n => n.id === e.src);
        const t = nodes.find(n => n.id === e.dest);
        const ang = Math.atan2(t.y - f.y, t.x - f.x);
        const isBlue = finalPathEdges.includes(`${e.src}-${e.dest}`);

        ctx.beginPath();
        ctx.setLineDash([]); // Düz çizgi
        ctx.strokeStyle = isBlue ? "#2563eb" : "#cbd5e1";
        ctx.lineWidth = isBlue ? 5 : 2;
        
        ctx.moveTo(f.x + 25 * Math.cos(ang), f.y + 25 * Math.sin(ang));
        ctx.lineTo(t.x - 25 * Math.cos(ang), t.y - 25 * Math.sin(ang));
        ctx.stroke();

        // OK UCU
        ctx.beginPath();
        ctx.fillStyle = isBlue ? "#2563eb" : "#cbd5e1";
        const headlen = 10;
        const endX = t.x - 25 * Math.cos(ang);
        const endY = t.y - 25 * Math.sin(ang);
        ctx.moveTo(endX, endY);
        ctx.lineTo(endX - headlen * Math.cos(ang - Math.PI / 6), endY - headlen * Math.sin(ang - Math.PI / 6));
        ctx.lineTo(endX - headlen * Math.cos(ang + Math.PI / 6), endY - headlen * Math.sin(ang + Math.PI / 6));
        ctx.fill();

        // AĞIRLIK
        ctx.fillStyle = isBlue ? "#1e40af" : "#475569";
        ctx.font = "bold 13px Arial";
        ctx.textAlign = "center";
        ctx.fillText(e.weight, (f.x + t.x) / 2, (f.y + t.y) / 2 - 10);
    });

    // GEÇİCİ SÜRÜKLEME ÇİZGİSİ (Animasyon)
    if (isDraggingEdge && selectedNode) {
        ctx.beginPath();
        ctx.setLineDash([5, 5]); // Kesik çizgi
        ctx.strokeStyle = "#3b82f6"; // Açık mavi
        ctx.lineWidth = 2;
        ctx.moveTo(selectedNode.x, selectedNode.y);
        ctx.lineTo(dragX, dragY);
        ctx.stroke();
        ctx.setLineDash([]); // Tekrar düz çizgiye dön
    }

    // DÜĞÜMLER
    nodes.forEach(n => {
        ctx.beginPath();
        ctx.arc(n.x, n.y, 25, 0, Math.PI * 2);
        
        const isUpdated = currentStep && currentStep.updatedNodes.includes(n.id);
        const isStart = n.id === "S";
        
        if (isUpdated) ctx.fillStyle = "#22c55e"; // Yeşil (Güncellenen)
        else if (isStart) ctx.fillStyle = "#1e293b"; // Lacivert (Başlangıç)
        else ctx.fillStyle = (mode === 'edge' && selectedNode === n) ? "#f59e0b" : "#fff"; // Normal/Seçili

        ctx.fill();
        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 2;
        ctx.stroke();
        
        ctx.fillStyle = (isUpdated || isStart) ? "#fff" : "#1e293b";
        ctx.font = "bold 14px Arial";
        ctx.textAlign = "center";
        ctx.fillText(n.id, n.x, n.y + 5);
    });
}

// --- 3. BELLMAN-FORD ALGORİTMASI VE UI
function startInPlaceAnalysis() {
    if (nodes.length < 2) { alert("En az 2 düğüm gerekli!"); return; }
    isAnalysisMode = true;
    document.getElementById('analysisControls').style.display = 'flex';
    document.getElementById('mainRunBtn').style.display = 'none';
    
    // Bellman-Ford
    const nodeList = nodes.map(n => n.id);
    let dist = {}; let parent = {}; let steps = [];
    nodeList.forEach(n => { dist[n] = INF; parent[n] = "-"; });
    dist["S"] = 0;

    // Tur 0
    steps.push({ tur: 0, d: { ...dist }, p: { ...parent }, updatedNodes: [] });

    // V-1 Tur Hesaplama
    for (let i = 1; i < nodeList.length; i++) {
        let updatedInThisTur = [];
        let nextDist = { ...dist };
        let nextParent = { ...parent };

        for (let edge of edges) {
            if (dist[edge.src] !== INF && dist[edge.src] + edge.weight < nextDist[edge.dest]) {
                nextDist[edge.dest] = dist[edge.src] + edge.weight;
                nextParent[edge.dest] = edge.src;
                if (!updatedInThisTur.includes(edge.dest)) updatedInThisTur.push(edge.dest);
            }
        }
        dist = { ...nextDist };
        parent = { ...nextParent };
        steps.push({ tur: i, d: { ...dist }, p: { ...parent }, updatedNodes: updatedInThisTur });
    }
    
    allSteps = steps;
    stepIndex = 0;
    updateUI();
}

function updateUI() {
    const step = allSteps[stepIndex];
    const isEnd = stepIndex === allSteps.length - 1;
    const startNode = nodes[0].id;
    const targetNode = nodes[nodes.length - 1].id;

    // Tablo Başlıkları
    const header = `<tr><th>Tur</th>${nodes.map(n => `<th>${n.id}</th>`).join('')}</tr>`;
    document.getElementById('distHeader').innerHTML = header;
    document.getElementById('parentHeader').innerHTML = header;

    // Kümülatif Tablo
    let dRows = "", pRows = "";
    for (let i = 0; i <= stepIndex; i++) {
        const s = allSteps[i];
        dRows += `<tr><td><b>${s.tur}</b></td>` + nodes.map(n => `<td>${s.d[n.id] === INF ? "∞" : s.d[n.id]}</td>`).join("") + `</tr>`;
        pRows += `<tr><td><b>${s.tur}</b></td>` + nodes.map(n => `<td>${s.p[n.id]}</td>`).join("") + `</tr>`;
    }
    document.getElementById('distBody').innerHTML = dRows;
    document.getElementById('parentBody').innerHTML = pRows;

    // Analiz Paneli Metni (İstediğin İfade)
    const helpText = document.getElementById('helpText');
    let path = [];
    if (isEnd) {
        let curr = targetNode;
        while (curr !== "-" && curr !== undefined) {
            path.unshift(curr);
            curr = step.p[curr];
            if(path.length > nodes.length) break;
        }
    }

    helpText.innerHTML = `
        <h4 style="margin:0 0 10px 0; color:var(--neu-dark); border-bottom:1px solid var(--border); padding-bottom:5px;">Analiz Paneli</h4>
        <p><b>Durum:</b> Tur <b>${step.tur}</b> kapsamında toplam <b>${edges.length}</b> kenar kontrol ediliyor ve gerekli durumda mesafeler güncelleniyor.</p>
        ${isEnd ? `
            <div style="margin-top:10px; padding:12px; background:#eff6ff; border-radius:8px; border:1px solid #bfdbfe;">
                <p style="color:#2563eb; font-weight:bold; margin-bottom:5px;">✓ En Kısa Yol (${startNode} ➔ ${targetNode}): ${path.join(" ➔ ")}</p>
                <p style="color:#2563eb; font-weight:bold;">✓ Toplam Maliyet: ${step.d[targetNode] === INF ? "Yol Yok" : step.d[targetNode]}</p>
            </div>
        ` : `
            <p style="font-size:0.9rem; color:#64748b; margin-top:10px;"><i>Algoritma iterasyonları devam ediyor. Yeşil yanan düğümler bu turda güncellenmiş demektir.</i></p>
        `}
    `;
    draw();
}

// Buton Fonksiyonları
window.nextStep = () => { if (stepIndex < allSteps.length - 1) { stepIndex++; updateUI(); } };
window.prevStep = () => { if (stepIndex > 0) { stepIndex--; updateUI(); } };
window.setMode = (m) => {
    mode = m;
    document.getElementById('btnNode').className = m === 'node' ? 'tool-btn mode-active' : 'tool-btn';
    document.getElementById('btnEdge').className = m === 'edge' ? 'tool-btn mode-active' : 'tool-btn';
};
window.updateEdgeTable = () => {
    const tbody = document.getElementById('edgeTableBody');
    tbody.innerHTML = edges.map(e => `<tr><td>(${e.src}, ${e.dest})</td><td>${e.weight}</td></tr>`).join('') || '<tr><td colspan="2">Veri yok</td></tr>';
};
window.clearCanvas = () => location.reload(); // En temiz temizleme