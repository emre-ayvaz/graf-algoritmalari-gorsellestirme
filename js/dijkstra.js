    // --- DİJKSTRA  ---

    //  DİJKSTRA ALGORİTMASI BAŞLANGIÇ

    /**
     * Dijkstra algoritması, bir başlangıç düğümünden diğer tüm düğümlere 
     * olan en kısa yolu bulmak için kullanılır.
     */
    function runDijkstra(graph, start) {
        let dist = {};     // Her düğümün başlangıca olan maliyetini tutar (Mesafe tablosu)
        let visited = {};  // Hangi düğümlerin en kısa yolunun kesinleştiğini tutar
        let parent = {};   // Yolu geri takip edebilmek için her düğümün "öncülünü" tutar
        
        // 1. ADIM: Başlangıç Hazırlığı (Initialization)
        for (let node in graph) { 
            dist[node] = Infinity; // Başlangıçta tüm mesafeler sonsuz
            visited[node] = false; // Hiçbir düğüm ziyaret edilmedi
            parent[node] = null;   // Öncül düğümler boş
        }

        // 2. ADIM: Başlangıç düğümünün kendine olan mesafesi 0'dır.
        dist[start] = 0;

        let steps = []; // Görselleştirme için her adımdaki verileri bu dizide saklayacağız
        
        // İlk durumu kaydet (İşlenen yok, seçilecek olan başlangıç düğümü)
        steps.push({ islenen: "-", secilecek: start, d: {...dist}, p: {...parent}, v: {...visited} });

        // 3. ADIM: Ana Döngü (Ziyaret edilecek düğüm kalmayana kadar)
        while (true) {
            let u = null; 
            let min = Infinity;

            // Henüz ziyaret edilmemiş ve mesafesi en küçük olan düğümü seç (Açgözlü seçim)
            for (let node in graph) { 
                if (!visited[node] && dist[node] < min) { 
                    min = dist[node]; 
                    u = node; 
                } 
            }

            // Eğer seçilecek düğüm kalmadıysa veya ulaşılamazsa döngüden çık
            if (u === null) break;

            // Seçilen düğümü "ziyaret edildi" olarak işaretle (En kısa yolu kesinleşti)
            visited[u] = true;

            // 4. ADIM: Güncelleme 
            // Seçilen 'u' düğümünün komşularına bak ve mesafeleri güncelle
            for (let v in graph[u]) {
                // Başlangıç -> U -> V yolu, mevcut Başlangıç -> V yolundan daha mı kısa?
                let alt = dist[u] + graph[u][v];
                if (alt < dist[v]) { 
                    dist[v] = alt;    // Daha kısa yol bulundu, mesafeyi güncelle
                    parent[v] = u;    // V düğümüne artık U üzerinden geliyoruz
                }
            }

            // Bir sonraki adımda seçilecek en küçük mesafeli düğümü belirle (Görselleştirme için)
            let nextU = null; 
            let nextMin = Infinity;
            for (let node in graph) { 
                if (!visited[node] && dist[node] < nextMin) { 
                    nextMin = dist[node]; 
                    nextU = node; 
                } 
            }

            // Bu adımın sonucunu tabloya ve çizime aktarmak üzere kaydet
            steps.push({ islenen: u, secilecek: nextU, d: {...dist}, p: {...parent}, v: {...visited} });
        }

        return steps; // Tüm adımları döndür
    }

    // --- DİJKSTRA ALGORİTMASI BİTİŞ ---
    
    const myGraph = {
        A: {B: 4, C: 2}, B: {C: 3, D: 5}, C: {B: 3, D: 8, E: 10},
        D: {F: 2, E: 2}, E: {F: 3}, F: {}, G: {D: 1, F: 5}
    };
    const pos = { A:[70,190], B:[230,90], C:[230,290], D:[420,90], E:[420,290], F:[620,190], G:[750,90] };
    const allSteps = runDijkstra(myGraph, "A");
    let stepIndex = 0;
    const canvas = document.getElementById("canvas");

    function draw() {
        const ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, 850, 380);
        const s = allSteps[stepIndex];
        const isEnd = (stepIndex === allSteps.length - 1);
        const path = isEnd ? getPath("F") : [];

        for(let u in myGraph) {
            for(let v in myGraph[u]) {
                const [x1,y1]=pos[u], [x2,y2]=pos[v], ang = Math.atan2(y2-y1, x2-x1);
                const inPath = isEnd && path.includes(u) && path.includes(v) && path.indexOf(v) === path.indexOf(u)+1;
                ctx.beginPath();
                ctx.moveTo(x1+25*Math.cos(ang), y1+25*Math.sin(ang));
                ctx.lineTo(x2-25*Math.cos(ang), y2-25*Math.sin(ang));
                ctx.strokeStyle = inPath ? "#2563eb" : "#cbd5e1";
                ctx.lineWidth = inPath ? 6 : 2;
                ctx.stroke();
                const ex = x2-25*Math.cos(ang), ey = y2-25*Math.sin(ang);
                ctx.beginPath(); ctx.moveTo(ex,ey);
                ctx.lineTo(ex-12*Math.cos(ang-0.4),ey-12*Math.sin(ang-0.4));
                ctx.lineTo(ex-12*Math.cos(ang+0.4),ey-12*Math.sin(ang+0.4));
                ctx.fillStyle = inPath ? "#2563eb" : "#94a3b8"; ctx.fill();
                ctx.fillStyle = inPath ? "#1e4ed8" : "#64748b";
                ctx.font = "bold 13px Arial";
                ctx.fillText(myGraph[u][v], (x1+x2)/2, (y1+y2)/2 - 10);
            }
        }
        for(let n in pos) {
            const [x,y] = pos[n], isNext = s.secilecek === n, isV = s.v[n], onP = isEnd && path.includes(n);
            ctx.beginPath(); ctx.arc(x,y,25,0,Math.PI*2);
            ctx.fillStyle = isNext ? "#2563eb" : (onP ? "#dbeafe" : (isV ? "#22c55e" : "#fff"));
            ctx.fill(); ctx.strokeStyle = "#1e293b"; ctx.stroke();
            ctx.fillStyle = (isNext||isV) ? "#fff" : "#1e293b";
            ctx.font="bold 15px Arial"; ctx.textAlign="center"; ctx.fillText(n, x, y+5);
        }
    }

    function drawTable() {
        const t = document.getElementById("table");
        let h = `<thead><tr><th>İşlenen</th>${Object.keys(pos).map(n => `<th>${n}</th>`).join("")}</tr></thead><tbody>`;
        for (let i = 0; i <= stepIndex; i++) {
            const s = allSteps[i]; h += `<tr><td><b>${s.islenen}</b></td>`;
            for(let n in pos) {
                const val = s.d[n], p = s.p[n], isM = (n === s.secilecek);
                let displayVal = (val === Infinity) ? "∞" : `<b>${val}</b>(${p||"-"})`;
                h += `<td class="${isM?'min-highlight':''}">${displayVal}</td>`;
            }
            h += `</tr>`;
        }
        t.innerHTML = h + `</tbody>`;
    }

    function getPath(target) {
        let p = []; let c = target; const last = allSteps[allSteps.length-1];
        while(c) { p.unshift(c); c = last.p[c]; }
        return p[0]==="A" ? p : [];
    }

    function update() {
        draw(); 
        drawTable();
        const stats = document.getElementById("final-stats");
        if (stepIndex === allSteps.length - 1) {
            stats.style.display = "block";
            // "Sonuç" yazısı ve veriler <b> etiketi ile kalınlaştırıldı
            stats.innerHTML = `<b>Sonuç:</b> A → F En Kısa Yolu: <b>${getPath("F").join(" → ")}</b> | Toplam Maliyet = <b>${allSteps[stepIndex].d["F"]}</b>`;
        } else {
            stats.style.display = "none";
        }
    }

    function nextStep() { if(stepIndex < allSteps.length-1) { stepIndex++; update(); } }
    function prevStep() { if(stepIndex > 0) { stepIndex--; update(); } }
    function reset() { stepIndex = 0; update(); }

    update();