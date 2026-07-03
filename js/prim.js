/**
 * // PRIM ALGORİTMASI 
 */

// 1. VERİ SETİ 
let nodes = [
    { id: "A", x: 100, y: 150 }, { id: "B", x: 400, y: 50 },
    { id: "C", x: 700, y: 150 }, { id: "D", x: 200, y: 400 },
    { id: "E", x: 600, y: 400 }, { id: "F", x: 400, y: 250 }
];

var graph = [
    [0, 4, 0, 2, 0, 0], [4, 0, 3, 0, 0, 5], [0, 3, 0, 0, 8, 2],
    [2, 0, 0, 0, 7, 1], [0, 0, 8, 7, 0, 6], [0, 5, 2, 1, 6, 0]
];

let isAnalysisMode = false;
let stepIndex = -1;
let steps = []; 
let totalGraphWeight = 38; 
let totalMstWeight = 0;

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

// SIFIRLAMA
function resetAnalysis() {
    isAnalysisMode = false;
    stepIndex = -1; 
    steps = [];
    totalMstWeight = 0;
    document.getElementById('edgeListBody').innerHTML = '<tr><td colspan="3" style="text-align:center; padding:20px; color:#94a3b8;">Analiz bekleniyor...</td></tr>';
    document.getElementById('final-stats').innerHTML = `
        <div style="background: #fffdf9; padding: 20px; border-radius: 12px; border: 1px solid #fde68a; border-left: 6px solid #f59e0b; text-align:center;">
            <h3 style="color:#92400e; margin:0; font-size:1.2rem;">Analiz Durumu</h3>
            <p style="color:#94a3b8; font-style:italic; margin-top:10px;">Analiz henüz başlatılmadı.</p>
        </div>`;
    draw(); 
}

// MİN KEY BULUCU
function minKey(key, mstSet) {
    var V = graph.length;
    var min = Infinity;
    var min_index = -1;
    for (var v = 0; v < V; v++) {
        if (!mstSet[v] && key[v] < min) {
            min = key[v];
            min_index = v;
        }
    }
    return min_index;
}





  // ----------PRIM ALGORİTMASI  BAŞLANGIÇ

function runPrimAlgorithm(startIndex) {
    var V = graph.length; // Dinamik düğüm sayısı
    var parent = [];      
    var key = [];         
    var mstSet = [];      
    
    steps = [];           // Görselleştirme adımlarını sıfırla
    totalMstWeight = 0;   

    // // 1. BAŞLATMA
    for (var i = 0; i < V; i++) {
        key[i] = Infinity; 
        mstSet[i] = false; 
    }

    key[startIndex] = 0;
    parent[startIndex] = -1;

    // // İLK ADIM: Başlangıç düğümünün seçilmesi (Adım 0)
    steps.push({
        visited: [nodes[startIndex].id],
        edge: null,
        currentWeight: 0,
        controlInfo: "Başlangıç: " + nodes[startIndex].id
    });

    // // 2. ANA DÖNGÜ: MST için tam olarak V-1 kenar seçilmelidir
    // // u seçimi V kez yapılır, ancak kenar ekleme işlemi (parent[u] != -1) V-1 kez gerçekleşir.
    for (var count = 0; count < V; count++) {

        // Gidilmeyenler içinden en küçük maliyetli düğümü bul
        var u = minKey(key, mstSet);
        
        if (u === -1) break; // Seçilecek düğüm kalmadıysa çık

        mstSet[u] = true; // Seçilen düğümü Gidilen (Yeşil) yap

        // Eğer bu başlangıç düğümü değilse (yani bir kenar varsa), listeye ekle
        // Bu blok toplamda V-1 kez çalışacaktır.
        if (parent[u] !== -1) {
            let weight = graph[u][parent[u]];
            totalMstWeight += weight;
            
            steps.push({
                visited: nodes.filter((n, idx) => mstSet[idx]).map(n => n.id),
                edge: { src: nodes[parent[u]].id, dest: nodes[u].id, weight: weight },
                currentWeight: totalMstWeight,
                controlInfo: nodes[parent[u]].id + "-" + nodes[u].id
            });
        }

        // // 3. GÜNCELLEME (RELAXATION)
        for (var v = 0; v < V; v++) {
            // Bağlantı var mı, hedef gidilmemiş mi ve yeni yol daha mı ucuz?
            if (graph[u][v] !== 0 && !mstSet[v] && graph[u][v] < key[v]) {
                parent[v] = u;
                key[v] = graph[u][v];
            }
        }
    }
}

// --------PRIM ALGORİTMASI  BİTİŞ






// BAŞLAT BUTONU FONKSİYONU
window.startPrim = () => {
    resetAnalysis(); 
    let choice = prompt("Başlangıç düğümü (A-F):", "A");
    if (!choice) return;

    let sIdx = choice.toUpperCase().charCodeAt(0) - 65;
    if (sIdx < 0 || sIdx >= graph.length) return alert("Hatalı!");

    runPrimAlgorithm(sIdx);
    stepIndex = 0; 
    isAnalysisMode = true;
    updateUI(); 
};

// ÇİZİM
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const currentStep = isAnalysisMode ? steps[stepIndex] : null;
    const visitedList = currentStep ? currentStep.visited : [];

    for (let i = 0; i < graph.length; i++) {
        for (let j = i + 1; j < graph.length; j++) {
            if (graph[i][j] !== 0) {
                const n1 = nodes[i]; const n2 = nodes[j];
                const inMST = isAnalysisMode && steps.slice(0, stepIndex + 1).some(s => 
                    s.edge && ((s.edge.src === n1.id && s.edge.dest === n2.id) || (s.edge.src === n2.id && s.edge.dest === n1.id))
                );
                ctx.beginPath();
                ctx.strokeStyle = inMST ? "#22c55e" : "#e2e8f0";
                ctx.lineWidth = inMST ? 5 : 2;
                ctx.moveTo(n1.x, n1.y); ctx.lineTo(n2.x, n2.y); ctx.stroke();
                ctx.fillStyle = "#1e293b"; ctx.fillText(graph[i][j], (n1.x + n2.x) / 2, (n1.y + n2.y) / 2 - 8);
            }
        }
    }
    nodes.forEach(n => {
        const isVisited = visitedList.includes(n.id);
        ctx.beginPath(); ctx.arc(n.x, n.y, 22, 0, Math.PI * 2);
        ctx.fillStyle = isVisited ? "#22c55e" : "#ef4444"; 
        ctx.fill(); ctx.fillStyle = "#fff"; ctx.fillText(n.id, n.x, n.y + 5);
    });
}

function updateUI() {
    const tableBody = document.getElementById('edgeListBody');
    const stats = document.getElementById('final-stats');
    const current = steps[stepIndex];
    if (!current) return;

    tableBody.innerHTML = steps.slice(1, stepIndex + 1).map((s, idx) => `
        <tr><td>${idx + 1}</td><td>${s.edge.src}-${s.edge.dest}</td><td>${s.edge.weight}</td></tr>
    `).join('');

    stats.innerHTML = `
        <div style="background: #fffdf9; padding: 20px; border-radius: 12px; border: 1px solid #fde68a; border-left: 6px solid #f59e0b; text-align:center;">
            <h3 style="color:#92400e; margin-bottom:15px; font-size:1.2rem;">Analiz Durumu</h3>
            <p style="color:#92400e; font-size:1.1rem; margin:8px 0;">Mevcut MST Ağırlığı: <b>${current.currentWeight}</b></p>
            <p style="color:#92400e; font-size:1.1rem; margin:8px 0;">Kontrol: <b style="color:#0f172a;">${current.controlInfo}</b></p>
        </div>`;
    draw();
}

window.nextStep = () => { if (isAnalysisMode && stepIndex < steps.length - 1) { stepIndex++; updateUI(); } };
window.prevStep = () => { if (isAnalysisMode && stepIndex > 0) { stepIndex--; updateUI(); } };

draw();