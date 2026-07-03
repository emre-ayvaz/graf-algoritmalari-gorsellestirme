
/**
 * BELLMAN-FORD ANALİZ 
 */


// --- 1. SABİT VERİ TANIMLARI
const nodes = [
    { id: "S", x: 400, y: 70 }, { id: "A", x: 200, y: 200 },
    { id: "B", x: 600, y: 200 }, { id: "C", x: 200, y: 400 },
    { id: "D", x: 600, y: 400 }
];

const edges = [
    { src: "A", dest: "C", weight: 3 }, { src: "B", dest: "A", weight: -5 },
    { src: "B", dest: "D", weight: 1 }, { src: "C", dest: "D", weight: 2 },
    { src: "S", dest: "A", weight: 4 }, { src: "S", dest: "B", weight: 6 }
];

let stepIndex = 0;
let allSteps = [];
const INF = 99999;

window.onload = function() {
    // Algoritmayı çalıştır ve sonuçları kaydet
    const result = runBellmanFord(edges, nodes.map(n => n.id), "S");
    allSteps = result.steps;
    
    drawStaticEdgeTable();
    updateUI();
};

// --- 2. BELLMAN-FORD ALGORİTMASI başlangıç ---
function runBellmanFord(graphEdges, nodeList, start) {
    let dist = {};
    let parent = {};
    let steps = [];

    // Başlangıç Ayarları
    for (let n of nodeList) {
        dist[n] = INF; //  INF değerini kullanır
        parent[n] = "-";
    }
    dist[start] = 0;

    // İlk adım kaydı (Tur 0)
    steps.push({
        tur: 0,
        d: { ...dist },
        p: { ...parent },
        updatedNodes: [],
        activeEdges: []
    });

    // V-1 Tur (Gevşetme İşlemi)
    for (let i = 1; i < nodeList.length; i++) {
        let updatedInThisTur = [];
        let activeInThisTur = graphEdges.map(e => `${e.src}-${e.dest}`);

        for (let edge of graphEdges) {
            let u = edge.src;
            let v = edge.dest;
            let w = edge.weight;

            if (dist[u] !== INF && dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                parent[v] = u;
                if (!updatedInThisTur.includes(v)) updatedInThisTur.push(v);
            }
        }

        // Her turu kaydet
        steps.push({
            tur: i,
            d: { ...dist },
            p: { ...parent },
            updatedNodes: updatedInThisTur,
            activeEdges: activeInThisTur
        });
    }

    // Negatif Döngü Kontrolü
    let hasNegativeCycle = false;
    for (let edge of graphEdges) {
        let u = edge.src;
        let v = edge.dest;
        let w = edge.weight;
        if (dist[u] !== INF && dist[u] + w < dist[v]) {
            hasNegativeCycle = true;
            break;
        }
    }

    return { steps, dist, parent, hasNegativeCycle };
}
//bitiş

// --- 3. GÖRSELLEŞTİRME (DİNAMİK MAVİ YOL VE OKLAR) ---
function updateUI() {
    const canvas = document.getElementById('canvas');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const s = allSteps[stepIndex];
    const isEnd = stepIndex === allSteps.length - 1;
    const startNodeId = nodes[0].id;
    const targetNodeId = nodes[nodes.length - 1].id;

    let finalPathEdges = [];
    if (isEnd) {
        let curr = targetNodeId;
        while (curr !== "-" && s.p[curr] !== "-" && s.p[curr] !== undefined) {
            finalPathEdges.push(`${s.p[curr]}-${curr}`);
            curr = s.p[curr];
            if(finalPathEdges.length > nodes.length) break; 
        }
    }

    edges.forEach(e => {
        const f = nodes.find(n => n.id === e.src);
        const t = nodes.find(n => n.id === e.dest);
        const ang = Math.atan2(t.y - f.y, t.x - f.x);
        const headlen = 10; // Ok ucu uzunluğu
        
        const edgeKey = `${e.src}-${e.dest}`;
        const isFinalPath = finalPathEdges.includes(edgeKey);
        const isScanning = (stepIndex > 0 && !isEnd); 

        ctx.beginPath();
        if (isEnd) {
            ctx.strokeStyle = isFinalPath ? "#2563eb" : "#cbd5e1";
            ctx.lineWidth = isFinalPath ? 5 : 2;
        } else {
            ctx.strokeStyle = isScanning ? "#3b82f6" : "#cbd5e1";
            ctx.lineWidth = isScanning ? 3 : 2;
        }
        
        // Başlangıç ve bitiş noktalarını düğüm kenarına çekiyoruz (25px offset)
        const startX = f.x + 25 * Math.cos(ang);
        const startY = f.y + 25 * Math.sin(ang);
        const endX = t.x - 25 * Math.cos(ang);
        const endY = t.y - 25 * Math.sin(ang);

        // Çizgiyi çiz
        ctx.moveTo(startX, startY);
        ctx.lineTo(endX, endY);
        ctx.stroke();

        // OK UCU ÇİZİMİ
        ctx.beginPath();
        ctx.fillStyle = isEnd ? (isFinalPath ? "#2563eb" : "#cbd5e1") : (isScanning ? "#3b82f6" : "#cbd5e1");
        ctx.moveTo(endX, endY);
        ctx.lineTo(endX - headlen * Math.cos(ang - Math.PI / 6), endY - headlen * Math.sin(ang - Math.PI / 6));
        ctx.lineTo(endX - headlen * Math.cos(ang + Math.PI / 6), endY - headlen * Math.sin(ang + Math.PI / 6));
        ctx.fill();
        
        ctx.fillStyle = (isEnd && isFinalPath) ? "#1e40af" : "#475569";
        ctx.font = "bold 13px Arial";
        ctx.textAlign = "center";
        ctx.fillText(e.weight, (f.x + t.x) / 2, (f.y + t.y) / 2 - 10);
    });

    nodes.forEach(n => {
        ctx.beginPath(); ctx.arc(n.x, n.y, 25, 0, Math.PI * 2);
        const isUpdated = s.updatedNodes.includes(n.id);
        ctx.fillStyle = isUpdated ? "#22c55e" : (n.id === startNodeId ? "#1e293b" : "#fff");
        ctx.fill(); ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = (isUpdated || n.id === startNodeId) ? "#fff" : "#1e293b";
        ctx.textAlign = "center"; ctx.fillText(n.id, n.x, n.y + 5);
    });

    renderTables(s);
}

// --- 4. TABLO VE ANALİZ ÇIKTILARI ---
function renderTables(step) {
    let dH = `<tr><th>Tur</th>${nodes.map(n => `<th>${n.id}</th>`).join("")}</tr>`;
    let pH = `<tr><th>Tur</th>${nodes.map(n => `<th>${n.id}</th>`).join("")}</tr>`;
    let dRows = "", pRows = "";
    
    for (let i = 0; i <= stepIndex; i++) {
        dRows += `<tr><td><b>${allSteps[i].tur}</b></td>` + nodes.map(n => `<td>${allSteps[i].d[n.id] === INF ? "∞" : allSteps[i].d[n.id]}</td>`).join("") + `</tr>`;
        pRows += `<tr><td><b>${allSteps[i].tur}</b></td>` + nodes.map(n => `<td>${allSteps[i].p[n.id]}</td>`).join("") + `</tr>`;
    }
    document.getElementById("distTable").innerHTML = dH + dRows;
    document.getElementById("parentTable").innerHTML = pH + pRows;

    const box = document.getElementById("final-stats");
    const isEnd = stepIndex === allSteps.length - 1;
    
    // Tasarım modunda son düğümü hedef, ilk düğümü başlangıç kabul ediyoruz
    const startNode = nodes[0].id;
    const targetNode = nodes[nodes.length - 1].id;

    // Rota Hesaplama (Geriye doğru iz sürer)
    let path = [];
    if (isEnd) {
        let curr = targetNode;
        while (curr !== "-" && curr !== null && curr !== undefined) {
            path.unshift(curr);
            curr = step.p[curr];
            if(path.length > nodes.length) break; // Sonsuz döngü koruması
        }
    }

    box.innerHTML = `
        <h4 style="margin-top:0; color:#1e293b;">Analiz Paneli</h4>
        <p><b>Durum:</b> Tur ${step.tur}'de toplam <b>${edges.length}</b> kenar kontrol ediliyor.</p>
        ${isEnd ? `
            <hr style="border:0; border-top:1px solid #cbd5e1; margin:10px 0;">
            <p style="color:#2563eb; font-weight:bold;">En Kısa Yol (${startNode} ➔ ${targetNode}): ${path.join(" ➔ ")}</p>
            <p style="color:#2563eb; font-weight:bold;">Toplam Maliyet: ${step.d[targetNode] === INF ? "Yol Yok" : step.d[targetNode]}</p>
        ` : `<p>Algoritma çalışıyor, mesafeler güncelleniyor...</p>`}
    `;
}

function drawStaticEdgeTable() {
    let html = `<tr><th>Edge (u, v)</th><th>Weight (w)</th></tr>`;
    edges.forEach(e => { html += `<tr><td>(${e.src}, ${e.dest})</td><td>${e.weight}</td></tr>`; });
    document.getElementById("edgeTable").innerHTML = html;
}

// --- 5. NAVİGASYON KONTROLLERİ ---
window.nextStep = () => { if (stepIndex < allSteps.length - 1) { stepIndex++; updateUI(); } };
window.prevStep = () => { if (stepIndex > 0) { stepIndex--; updateUI(); } };
window.resetAnalysis = () => { stepIndex = 0; updateUI(); };