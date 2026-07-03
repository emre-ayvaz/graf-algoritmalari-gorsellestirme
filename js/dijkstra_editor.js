/**

 * Dijkstra Tasarım 
 */

let nodes = []; let edges = []; let mode = 'node'; let isAnalyzing = false;
let stepIndex = 0; let allSteps = []; 
let dragStartNode = null; let mousePos = { x: 0, y: 0 };

window.onload = function() {
    const canvas = document.getElementById('canvas');
    if(!canvas) return;
    const ctx = canvas.getContext('2d');

    // MOUSE ETKİLEŞİMLERİ
    canvas.onmousedown = function(e) {
        if (isAnalyzing) return;
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        let clickedNode = nodes.find(n => Math.hypot(n.x - x, n.y - y) < 30);
        if (mode === 'node') {
            if (!clickedNode) {
                const id = String.fromCharCode(65 + nodes.length);
                nodes.push({ x, y, id });
            }
        } else if (mode === 'edge') {
            if (clickedNode) dragStartNode = clickedNode;
        }
        updateUI();
    };

    canvas.onmousemove = function(e) {
        const rect = canvas.getBoundingClientRect();
        mousePos.x = e.clientX - rect.left;
        mousePos.y = e.clientY - rect.top;
        if (dragStartNode) updateUI();
    };

    canvas.onmouseup = function(e) {
        if (dragStartNode && mode === 'edge') {
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            let targetNode = nodes.find(n => Math.hypot(n.x - x, n.y - y) < 30);
            if (targetNode && targetNode.id !== dragStartNode.id) {
                const weight = prompt(`${dragStartNode.id} -> ${targetNode.id} Mesafesi:`, "5");
                if (weight) edges.push({ from: dragStartNode.id, to: targetNode.id, weight: parseInt(weight) });
            }
        }
        dragStartNode = null;
        updateUI();
    };
    updateUI();
};

// BUTON KONTROLLERİ
window.setMode = function(newMode) {
    mode = newMode; dragStartNode = null;
    document.getElementById('btnNode').className = (mode === 'node' ? 'mode-active' : '');
    document.getElementById('btnEdge').className = (mode === 'edge' ? 'mode-active' : '');
    updateUI();
};

window.clearCanvas = function() {
    nodes=[]; edges=[]; allSteps=[]; isAnalyzing=false; stepIndex=0; dragStartNode=null;
    document.getElementById('stepBtn').style.display="none";
    document.getElementById('prevBtn').style.display="none";
    document.getElementById('resetBtn').style.display="none";
    document.getElementById('final-stats').style.display="none";
    document.getElementById('table').innerHTML = "";
    updateUI();
};

window.resetAnalysis = function() { stepIndex = 0; updateUI(); };

window.startAnalysis = function() {
    if (nodes.length < 2) return alert("Analiz için en az 2 düğüm ekleyin!");
    
    // Matris hazırlama (Hocanın istediği graph[N][N] yapısı)
    const N = nodes.length;
    const INF = 99999;
    let graph = Array.from({ length: N }, () => Array(N).fill(INF));
    
    edges.forEach(e => {
        let uIdx = nodes.findIndex(n => n.id === e.from);
        let vIdx = nodes.findIndex(n => n.id === e.to);
        graph[uIdx][vIdx] = e.weight;
    });

    allSteps = dijkstra(graph, 0); 
    isAnalyzing = true; stepIndex = 0;
    document.getElementById('stepBtn').style.display = "inline-block";
    document.getElementById('prevBtn').style.display = "inline-block";
    document.getElementById('resetBtn').style.display = "inline-block";
    updateUI();
};

//DIJKSTRA ALGORITMASI                         

/*
  Bu fonksiyon, bir komşuluk matrisi (adjacency matrix) kullanarak başlangıç 
  düğümünden tüm diğer düğümlere olan en kısa mesafeleri hesaplar.
 */

const INF = 99999; // Sonsuzluk değeri (Ulaşılamayan düğümler için)

/*
  Ziyaret edilmemiş düğümler arasından en küçük mesafeye sahip olanın 
  indeksini bulan yardımcı fonksiyon.
 */
function minDistance(dist, visited, N) {
    let min = INF;
    let min_index = -1;

    for (let i = 0; i < N; i++) {
        // Eğer düğüm henüz işlenmemişse ve mevcut mesafe minimumdan küçükse
        if (visited[i] === 0 && dist[i] < min) {
            min = dist[i];
            min_index = i;
        }
    }
    return min_index;
}

/*
  Ana Dijkstra motoru: Verilen graf ve kaynak düğüm (src) üzerinden 
  adım adım en kısa yol analizi yapar.
 */
function dijkstra(graph, src) {
    const N = nodes.length; // Toplam düğüm sayısı (N)
    
    // Sabit boyutlu diziler (Akademik C standartlarına uygun)
    let dist = new Array(N);    // Başlangıca olan en kısa mesafeleri tutar
    let visited = new Array(N); // Düğümlerin işlenme durumunu tutar (0 veya 1)
    let parent = new Array(N);  // Yolun rotasını (ebeveyn düğümü) tutar

    // 1. ADIM: BAŞLANGIÇ DEĞERLERİNİN ATANMASI (INITIALIZATION)
    for (let i = 0; i < N; i++) {
        dist[i] = INF;      // Tüm mesafeleri sonsuz yap
        visited[i] = 0;     // Tüm düğümleri işlenmemiş (0) işaretle
        parent[i] = -1;     // Rota henüz bilinmiyor (-1)
    }

    // Kaynak düğümün (A) kendine olan mesafesi her zaman 0'dır
    dist[src] = 0;

    let steps = []; // UI (Tablo ve Çizim) için her adımın fotoğrafını çeker

    // Başlangıç durumunu kaydet (Adım 0)
    steps.push(formatStep(dist, visited, parent, "-", src));

    // 2. ADIM: ANA DÖNGÜ (Düğümleri Tek Tek İşle)
    for (let count = 0; count < N - 1; count++) {

        // İşlenmemiş düğümler içinden mesafesi en küçük olanı seç (Greedy Seçim)
        let u = minDistance(dist, visited, N);
        
        // Eğer seçilecek düğüm kalmadıysa (erişim yoksa) döngüyü bitir
        if (u === -1) break;

        // Seçilen 'u' düğümünü ziyaret edildi (işlendi) olarak işaretle
        visited[u] = 1;

        // 3. ADIM: YOL İYİLEŞTİRME (RELAXATION)
        for (let v = 0; v < N; v++) {
            // Eğer v işlenmemişse, u ile v arasında bir yol varsa 
            // ve u üzerinden gitmek v'ye olan mevcut yoldan daha kısaysa:
            if (visited[v] === 0 &&
                graph[u][v] !== INF &&
                dist[u] + graph[u][v] < dist[v]) {

                // Mesafeyi ve ebeveyni (rotayı) güncelle
                dist[v] = dist[u] + graph[u][v];
                parent[v] = u;
            }
        }
        
        // Görselleştirme için: Bir sonraki seçilecek olan düğümü belirle
        let nextU = minDistance(dist, visited, N);
        
        // Mevcut durumu "steps" dizisine paketleyerek kaydet
        steps.push(formatStep(dist, visited, parent, nodes[u].id, nextU));
    }

    // Tabloyu ve grafı beslemek için tüm adımları geri döndür
    return steps;
}
//bitiş

// UI İçin Veri Paketleme
function formatStep(dist, visited, parent, islenen, nextIdx) {
    let dObj = {}, pObj = {}, vObj = {};
    nodes.forEach((node, i) => {
        dObj[node.id] = dist[i];
        pObj[node.id] = parent[i] === -1 ? null : nodes[parent[i]].id;
        vObj[node.id] = visited[i] === 1;
    });
    return { islenen, secilecek: nextIdx !== -1 ? nodes[nextIdx].id : null, d: dObj, p: pObj, v: vObj };
}

// --- GÖRSELLEŞTİRME VE ÇİZİM ---

function getPath(target, lastStep) {
    let p = []; let c = target;
    while(c) { p.unshift(c); c = lastStep.p[c]; }
    return p[0] === nodes[0].id ? p : [];
}

function updateUI() {
    const canvas = document.getElementById('canvas');
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const s = allSteps[stepIndex] || { d: {}, v: {}, p: {}, secilecek: null };
    const isEnd = (isAnalyzing && stepIndex === allSteps.length - 1);
    const lastNodeId = nodes.length > 0 ? nodes[nodes.length - 1].id : null;
    const finalPath = (isEnd && lastNodeId) ? getPath(lastNodeId, s) : [];

    // --- 1. SÜRÜKLEME ANİMASYONU ---
    if (dragStartNode) {
        ctx.save();
        ctx.beginPath();
        ctx.setLineDash([5, 5]);
        ctx.moveTo(dragStartNode.x, dragStartNode.y);
        ctx.lineTo(mousePos.x, mousePos.y);
        ctx.strokeStyle = "rgba(37, 99, 235, 0.6)";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
    }

    // --- 2. KENARLARI (OKLARI) ÇİZ ---
    edges.forEach(e => {
        const f = nodes.find(n => n.id === e.from);
        const t = nodes.find(n => n.id === e.to);
        
        const hasReverse = edges.some(re => re.from === e.to && re.to === e.from);
        const ang = Math.atan2(t.y - f.y, t.x - f.x);
        
        const curve = hasReverse ? 30 : 0; 
        const cpX = (f.x + t.x) / 2 + Math.cos(ang + Math.PI / 2) * curve;
        const cpY = (f.y + t.y) / 2 + Math.sin(ang + Math.PI / 2) * curve;

        const inPath = isEnd && finalPath.includes(e.from) && finalPath.includes(e.to) && 
                       finalPath.indexOf(e.to) === finalPath.indexOf(e.from) + 1;

        ctx.beginPath();
        ctx.strokeStyle = inPath ? "#2563eb" : "#cbd5e1";
        ctx.lineWidth = inPath ? 6 : 2;

        // --- OK UCU AÇISI HESABI (KRİTİK NOKTA) ---
        // Kavis varsa, açı Kontrol Noktasından Hedefe doğrudur.
        const finalArrowAng = hasReverse ? Math.atan2(t.y - cpY, t.x - cpX) : ang;
        
        // Başlangıç ve Bitiş Koordinatları (Düğüm çeperinden başla/bit)
        const startX = f.x + 25 * Math.cos(hasReverse ? Math.atan2(cpY - f.y, cpX - f.x) : ang);
        const startY = f.y + 25 * Math.sin(hasReverse ? Math.atan2(cpY - f.y, cpX - f.x) : ang);
        const endX = t.x - 25 * Math.cos(finalArrowAng);
        const endY = t.y - 25 * Math.sin(finalArrowAng);

        ctx.moveTo(startX, startY);
        if (hasReverse) {
            ctx.quadraticCurveTo(cpX, cpY, endX, endY);
        } else {
            ctx.lineTo(endX, endY);
        }
        ctx.stroke();

        // --- OK BAŞI ÇİZİMİ ---
        ctx.save();
        ctx.translate(endX, endY);
        ctx.rotate(finalArrowAng);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-12, -6);
        ctx.lineTo(-12, 6);
        ctx.closePath();
        ctx.fillStyle = inPath ? "#2563eb" : "#94a3b8";
        ctx.fill();
        ctx.restore();

        // Ağırlığı Yazdır
        ctx.fillStyle = inPath ? "#1e4ed8" : "#1e293b";
        ctx.font = inPath ? "bold 14px Arial" : "12px Arial";
        const textX = hasReverse ? cpX : (f.x + t.x) / 2;
        const textY = hasReverse ? cpY : (f.y + t.y) / 2 - 10;
        ctx.fillText(e.weight, textX, textY);
    });

    // --- 3. DÜĞÜMLERİ ÇİZ ---
    nodes.forEach(n => {
        const isV = s.v[n.id]; const isNext = s.secilecek === n.id; const onP = isEnd && finalPath.includes(n.id);
        ctx.beginPath(); ctx.arc(n.x, n.y, 25, 0, Math.PI * 2);
        ctx.fillStyle = isNext ? "#2563eb" : (onP ? "#dbeafe" : (isV ? "#22c55e" : "#fff"));
        ctx.fill(); ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = (isNext || isV) ? "#fff" : "#1e293b";
        ctx.font = "bold 14px Arial"; ctx.textAlign = "center"; ctx.fillText(n.id, n.x, n.y + 5);
    });

    // --- 4. ANALİZ SONUÇLARI ---
    if (isAnalyzing) {
        drawTable();
        const stats = document.getElementById("final-stats");
        if (isEnd && lastNodeId) {
            stats.style.display = "block";
            const cost = s.d[lastNodeId];
            stats.innerHTML = `<b>Sonuç:</b> ${nodes[0].id} → ${lastNodeId} En Kısa Yolu: <b>${finalPath.join(" → ")}</b> | Toplam Maliyet = <b>${cost === INF ? "Yol Yok" : cost}</b>`;
        } else stats.style.display = "none";
    }
}
function drawTable() {
    const t = document.getElementById("table");
    let h = `<thead><tr><th>İşlenen</th>${nodes.map(n => `<th>${n.id}</th>`).join("")}</tr></thead><tbody>`;
    for (let i = 0; i <= stepIndex; i++) {
        const s = allSteps[i]; h += `<tr><td><b>${s.islenen}</b></td>`;
        nodes.forEach(n => {
            const val = s.d[n.id];
            h += `<td class="${n.id === s.secilecek && i === stepIndex ? 'min-highlight' : ''}">${val === INF ? "∞" : val + "(" + (s.p[n.id] || "-") + ")"}</td>`;
        });
        h += "</tr>";
    }
    t.innerHTML = h;
}

window.nextStep = function() { if (stepIndex < allSteps.length - 1) { stepIndex++; updateUI(); } };
window.prevStep = function() { if (stepIndex > 0) { stepIndex--; updateUI(); } };