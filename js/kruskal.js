/**
 * KRUSKAL ALGORİTMASI - ANALİZ
 * 
 */

// --- 1. GRAF VERİLERİ (DÜĞÜMLER VE KENARLAR) ---
const nodes = [
    { id: "A", x: 120, y: 120 }, { id: "B", x: 370, y: 70 },
    { id: "C", x: 620, y: 120 }, { id: "D", x: 170, y: 380 },
    { id: "E", x: 570, y: 380 }, { id: "F", x: 370, y: 250 }
];

const edges = [
    { src: "A", dest: "B", weight: 4 }, { src: "A", dest: "D", weight: 2 },
    { src: "B", dest: "C", weight: 3 }, { src: "B", dest: "F", weight: 5 },
    { src: "C", dest: "F", weight: 2 }, { src: "C", dest: "E", weight: 8 },
    { src: "D", dest: "F", weight: 1 }, { src: "D", dest: "E", weight: 7 },
    { src: "F", dest: "E", weight: 6 }
];

// Global Değişkenler
let sortedEdges = [];
let steps = [];
let stepIndex = -1;
let totalGraphWeight = 0; 
let mstWeight = 0;

// Sayfa yüklendiğinde varsayılan grafı ekrana çiz
window.onload = () => {
    drawStaticGraph();
};

/**
 * İlk açılışta grafın ham halini canvasa çizen fonksiyon
 */
function drawStaticGraph() {
    const canvas = document.getElementById('canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Kenarları çiz (Gri renkli başlangıç hali)
    edges.forEach(e => {
        const f = nodes.find(n => n.id === e.src);
        const t = nodes.find(n => n.id === e.dest);
        ctx.beginPath();
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 2;
        ctx.moveTo(f.x, f.y);
        ctx.lineTo(t.x, t.y);
        ctx.stroke();
        
        ctx.fillStyle = "#64748b";
        ctx.fillText(e.weight, (f.x + t.x) / 2, (f.y + t.y) / 2 - 5);
    });
    
    // Düğümleri çiz
    nodes.forEach(n => {
        ctx.beginPath(); ctx.arc(n.x, n.y, 22, 0, Math.PI * 2);
        ctx.fillStyle = "#1e293b"; ctx.fill();
        ctx.fillStyle = "#fff"; ctx.textAlign = "center";
        ctx.fillText(n.id, n.x, n.y + 5);
    });
}

// 
// --- BAŞLANGIÇ  KRUSKAL ALGORİTMA 
// 
function kruskalLogic(edgesInput, nodesInput) {
    let parent = {};
    let rank = {};

    // başlangıç (disjoint set) - Her düğüm kendi kümesinin temsilcisidir
    for (let n of nodesInput) {
        parent[n.id] = n.id;
        rank[n.id] = 0;
    }

    // find (kök bulma) - Path Compression (Yol Sıkıştırma) özelliği ile
    function find(x) {
        if (parent[x] !== x) {
            parent[x] = find(parent[x]); // path compression
        }
        return parent[x];
    }

    // union (birleştirme) - Rank (Derinlik) bazlı birleştirme
    function union(x, y) {
        let rootX = find(x);
        let rootY = find(y);

        if (rootX === rootY) return false; // Aynı köktelerse döngü oluşur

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

    // kenarları sırala (Küçükten büyüğe)
    let sorted = [...edgesInput].sort((a, b) => a.weight - b.weight);

    let stepsArr = [];
    let currentCost = 0;

    // ana algoritma döngüsü
    for (let edge of sorted) {
        let success = union(edge.src, edge.dest); // Birleştirme denemesi
        if (success) {
            currentCost += edge.weight; // MST'ye eklendiyse maliyeti topla
        }
        
        // Adım bilgilerini görselleştirme için kaydet
        stepsArr.push({
            edge: edge,
            isCycle: !success,
            accumulatedWeight: currentCost
        });
    }

    return { stepsArr, totalCost: currentCost, sorted };
}
// 
//  Bitiş: KRUSKAL ALGORİTMA  
 

/**
 * Analizi başlatan tetikleyici fonksiyon
 */
function startKruskal() {
    // Mantıksal hesabı yap
    const result = kruskalLogic(edges, nodes);
    
    // Sonuçları global değişkenlere aktar
    steps = result.stepsArr;
    sortedEdges = result.sorted;
    mstWeight = result.totalCost;
    totalGraphWeight = edges.reduce((sum, e) => sum + e.weight, 0);
    
    stepIndex = -1;
    document.getElementById('analysisControls').style.display = 'flex';
    renderEdgeList(); // Sağ listeyi doldur
    nextStep(); // İlk adıma git
}

/**
 * İleri butonu kontrolü
 */
function nextStep() {
    if (stepIndex < steps.length - 1) {
        stepIndex++;
        updateUI();
    }
}

/**
 * Geri butonu kontrolü
 */
function prevStep() {
    if (stepIndex > 0) {
        stepIndex--;
        updateUI();
    }
}

/**
 * Canvas ve İstatistikleri her adımda güncelleyen ana görselleştirme motoru
 */
function updateUI() {
    const canvas = document.getElementById('canvas');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const isEnd = (stepIndex === steps.length - 1);
    const currentStepObj = steps[stepIndex];

    // KENARLARI ÇİZME
    edges.forEach(e => {
        const f = nodes.find(n => n.id === e.src);
        const t = nodes.find(n => n.id === e.dest);
        
        // O ana kadar MST'ye dahil edilmiş mi?
        const inMST = steps.slice(0, stepIndex + 1).some(s => !s.isCycle && s.edge === e);
        const isCurrent = currentStepObj.edge === e;

        ctx.beginPath();
        if (isEnd) {
            // Bittiğinde: Sadece MST yolu yeşil, diğerleri soluk
            if (inMST) { ctx.strokeStyle = "#22c55e"; ctx.lineWidth = 5; }
            else { ctx.strokeStyle = "#f1f5f9"; ctx.lineWidth = 1; }
        } else if (isCurrent) {
            // Analiz anında: Döngü ise kırmızı, değilse yeşil
            ctx.strokeStyle = currentStepObj.isCycle ? "#ef4444" : "#22c55e";
            ctx.lineWidth = 6;
        } else if (inMST) {
            // Eski MST kenarları sabit yeşil
            ctx.strokeStyle = "#22c55e"; ctx.lineWidth = 4;
        } else {
            // Henüz işlenmemiş kenarlar gri
            ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 2;
        }
        
        ctx.moveTo(f.x, f.y);
        ctx.lineTo(t.x, t.y);
        ctx.stroke();

        // Ağırlık metinlerini çiz
        if (!isEnd || inMST) {
            ctx.fillStyle = (isEnd && inMST) ? "#16a34a" : "#1e293b";
            ctx.font = "bold 13px Arial";
            ctx.fillText(e.weight, (f.x + t.x) / 2, (f.y + t.y) / 2 - 10);
        }
    });

    // DÜĞÜMLERİ ÇİZME
    nodes.forEach(n => {
        ctx.beginPath(); ctx.arc(n.x, n.y, 22, 0, Math.PI * 2);
        ctx.fillStyle = "#1e293b"; ctx.fill();
        ctx.fillStyle = "#fff"; ctx.textAlign = "center";
        ctx.fillText(n.id, n.x, n.y + 5);
    });

    // İSTATİSTİK PANELİ GÜNCELLEME
    const stats = document.getElementById('final-stats');
    stats.style.display = 'block';
    
    if (isEnd) {
        const efficiency = (((totalGraphWeight - mstWeight) / totalGraphWeight) * 100).toFixed(1);
        stats.innerHTML = `
            <h4 style="color:#16a34a;">✓ MST Tamamlandı</h4>
            <p>Başlangıç Toplam (W): <b>${totalGraphWeight}</b></p>
            <p>MST Ağırlığı (w): <b>${mstWeight}</b></p>
            <p style="color:#166534; background:#dcfce7; padding:5px; border-radius:4px; display:inline-block; margin-top:5px;">
                Verimlilik: %${efficiency} Tasarruf
            </p>
        `;
    } else {
        stats.innerHTML = `
            <h4 style="color:#b45309;">Analiz Durumu</h4>
            <p>Mevcut MST Ağırlığı: <b>${currentStepObj.accumulatedWeight}</b></p>
            <p>Kontrol: <b>${currentStepObj.edge.src}-${currentStepObj.edge.dest}</b></p>
        `;
    }

    // SAĞ TABLO VURGULAMA
    sortedEdges.forEach((_, idx) => {
        const row = document.getElementById(`row-${idx}`);
        if (row) {
            row.className = "";
            if (idx <= stepIndex) row.className = steps[idx].isCycle ? "rejected" : "accepted";
        }
    });
}

/**
 * Sağ taraftaki sıralı kenar listesini oluşturan fonksiyon
 */
function renderEdgeList() {
    const body = document.getElementById('edgeListBody');
    body.innerHTML = sortedEdges.map((e, idx) => `
        <tr id="row-${idx}">
            <td style="font-weight:bold; color:#f59e0b;">${e.weight}</td>
            <td>${e.src}</td>
            <td>${e.dest}</td>
        </tr>
    `).join('');
}