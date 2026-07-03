# Graf Algoritmaları Görselleştirme Platformu

Bu proje; **Dijkstra, Bellman-Ford, Kruskal ve Prim** algoritmalarının çalışma mantığını görsel, etkileşimli ve adım adım göstermek amacıyla geliştirilmiş web tabanlı bir eğitim uygulamasıdır.

Uygulama, hazır örnek graflar üzerinden algoritmaları inceleme imkânının yanında kullanıcıların kendi düğüm ve ağırlıklı kenarlarını oluşturarak özel graflar tasarlamasına da olanak sağlar.

Algoritma çalışırken seçilen düğümler, değerlendirilen kenarlar, mesafe güncellemeleri, minimum yayılım ağacı seçimleri ve toplam maliyetler grafikler ve tablolar üzerinden takip edilebilir.

## Ekran Görüntüleri

### Ana Sayfa

Ana sayfa üzerinden Dijkstra, Bellman-Ford, Kruskal ve Prim algoritmalarına erişilebilir.

![Ana sayfa](./gorseller/ana-sayfa.png)

### Adım Adım Algoritma Analizi

Hazır örnek graflar üzerinde düğüm seçimleri, kenar güncellemeleri, mesafe değerleri ve önceki düğüm bilgileri adım adım görüntülenebilir.

![Algoritma analizi](./gorseller/algoritma-analizi.png)

### Kendi Grafını Tasarlama Modu

Kullanıcı çalışma alanına düğümler ekleyebilir, düğümler arasında ağırlıklı kenarlar oluşturabilir ve hazırladığı graf üzerinde algoritma analizini çalıştırabilir.

![Graf tasarım modu](./gorseller/graf-tasarim-modu.png)

## Desteklenen Algoritmalar

### Dijkstra Algoritması

Dijkstra algoritması, ağırlıkları negatif olmayan bir grafta seçilen başlangıç düğümünden diğer düğümlere olan en kısa yolları hesaplamak için kullanılır.

Algoritma her adımda, henüz ziyaret edilmemiş düğümler arasından başlangıç noktasına olan geçici mesafesi en küçük düğümü seçer. Daha sonra bu düğümün komşularına giden yolları kontrol ederek daha kısa bir yol bulunması durumunda mesafe ve önceki düğüm bilgilerini günceller.

Uygulamada:

- İşlenen düğüm görsel olarak vurgulanır.
- Bir sonraki seçilecek düğüm farklı renkle gösterilir.
- Her düğümün güncel mesafesi tabloda tutulur.
- En kısa yolun geçtiği önceki düğümler gösterilir.
- Analiz sonunda bulunan en kısa yol graf üzerinde vurgulanır.
- İleri, geri ve sıfırlama kontrolleriyle analiz adımları incelenebilir.
- Kullanıcı yönlü ve ağırlıklı kendi grafını oluşturabilir.

> Dijkstra algoritması negatif ağırlıklı kenarların bulunduğu graflar için uygun değildir.

### Bellman-Ford Algoritması

Bellman-Ford algoritması, bir başlangıç düğümünden diğer düğümlere olan en kısa yolları hesaplar. Dijkstra algoritmasından farklı olarak negatif ağırlıklı kenarların bulunduğu graflarda da çalışabilir.

Algoritma, graftaki bütün kenarlar üzerinde `V - 1` tur gevşetme işlemi gerçekleştirir. Her kenar kontrol edildiğinde daha kısa bir yol bulunursa hedef düğümün mesafesi ve önceki düğümü güncellenir.

Uygulamada:

- Başlangıç düğümü ve diğer düğümlerin ilk değerleri gösterilir.
- Her turda bütün kenarlar kontrol edilir.
- Mesafesi değişen düğümler renklerle vurgulanır.
- Mesafe ve önceki düğüm tabloları tur bazında güncellenir.
- Negatif ağırlıklı kenarlar kullanılabilir.
- Analiz sonunda en kısa yol graf üzerinde gösterilir.
- Kullanıcı yönlü ve ağırlıklı kendi grafını tasarlayabilir.

Bellman-Ford algoritmasının önemli özelliklerinden biri, erişilebilir bir negatif ağırlıklı döngünün bulunup bulunmadığını kontrol edebilmesidir.

> Negatif ağırlıklı bir döngü varsa yol maliyeti sürekli azaltılabildiği için geçerli bir en kısa yol sonucu üretilemez.

### Kruskal Algoritması

Kruskal algoritması, bağlı ve ağırlıklı bir graftaki bütün düğümleri en düşük toplam kenar maliyetiyle birbirine bağlayan **Minimum Spanning Tree — MST** yapısını oluşturur.

Minimum Spanning Tree:

- Grafın bütün düğümlerini birbirine bağlar.
- Her düğüme ulaşılmasını sağlar.
- Hiçbir cycle, yani döngü içermez.
- `V` düğümlü bağlı bir grafta `V - 1` kenardan oluşur.
- Toplam kenar ağırlığı mümkün olan en küçük değerdedir.

Kruskal algoritması önce bütün kenarları ağırlıklarına göre küçükten büyüğe sıralar. Daha sonra kenarları sırayla değerlendirir ve yalnızca döngü oluşturmayan kenarları MST yapısına ekler.

Döngü kontrolü için aşağıdaki yapılar kullanılır:

- Disjoint Set
- Union-Find
- Path Compression
- Rank tabanlı birleştirme

Uygulamada:

- Kenarlar ağırlıklarına göre sıralanır.
- O anda değerlendirilen kenar vurgulanır.
- MST'ye eklenen kenarlar yeşil renkle gösterilir.
- Döngü oluşturduğu için reddedilen kenarlar kırmızı renkle gösterilir.
- Biriken MST maliyeti her adımda güncellenir.
- Grafın toplam kenar maliyeti ile MST maliyeti karşılaştırılabilir.
- Kullanıcı yönsüz ve ağırlıklı kendi grafını oluşturabilir.

### Prim Algoritması

Prim algoritması da bir Minimum Spanning Tree oluşturur. Ancak Kruskal algoritmasından farklı olarak bütün kenarları genel olarak sıralamak yerine seçilen bir başlangıç düğümünden hareket ederek ağacı adım adım büyütür.

Algoritma her adımda:

1. MST'ye dahil edilmiş düğümleri belirler.
2. Dahil edilen düğümlerden henüz dahil edilmemiş düğümlere giden kenarları inceler.
3. Uygun kenarlar arasından maliyeti en düşük olanı seçer.
4. Seçilen kenarı ve yeni düğümü MST yapısına ekler.
5. Bütün düğümler ağaca dahil edilene kadar işlemi tekrarlar.

Uygulamada:

- Başlangıç düğümü kullanıcı tarafından seçilebilir.
- MST'ye dahil edilen düğümler farklı renkle gösterilir.
- Seçilen minimum maliyetli kenarlar adım adım vurgulanır.
- Kenar listesi ve biriken MST maliyeti güncellenir.
- Analiz ileri ve geri kontrolleriyle takip edilebilir.
- Kullanıcı yönsüz ve ağırlıklı kendi grafını tasarlayabilir.

## Kruskal ve Prim Arasındaki Farklar

| Kruskal | Prim |
|---|---|
| Kenar odaklı çalışır. | Düğüm odaklı çalışır. |
| Bütün kenarları ağırlığa göre sıralar. | Mevcut ağaçtan çıkan en düşük maliyetli kenarı seçer. |
| Başlangıç düğümüne ihtiyaç duymaz. | Bir başlangıç düğümünden ilerler. |
| Döngü kontrolü için Union-Find kullanır. | Ziyaret edilen ve edilmeyen düğüm kümelerini kullanır. |
| Uygun kenarları bağımsız olarak değerlendirir. | Tek bir bağlı ağacı adım adım büyütür. |
| Bağlantısız grafta minimum spanning forest oluşturabilir. | MST için grafın bağlı olması gerekir. |

## Dijkstra ve Bellman-Ford Arasındaki Farklar

| Dijkstra | Bellman-Ford |
|---|---|
| Açgözlü seçim yapar. | Bütün kenarları tekrar tekrar gevşetir. |
| Negatif kenarları desteklemez. | Negatif ağırlıklı kenarları destekler. |
| Genellikle daha hızlıdır. | Daha fazla işlem gerçekleştirir. |
| Seçilen düğümün mesafesini kesinleştirir. | Mesafeler farklı turlarda tekrar güncellenebilir. |
| Negatif döngü kontrolü yapmaz. | Negatif döngü tespiti yapabilir. |

## Temel Özellikler

- Dört farklı graf algoritmasını tek platformda inceleme
- Hazır örnek graflar üzerinde algoritma çalıştırma
- Her algoritma için ayrı graf tasarım ekranı
- Çalışma alanına dinamik düğüm ekleme
- Düğümler arasında sürükleyerek kenar oluşturma
- Kenar ağırlıklarını kullanıcıdan alma
- Yönlü ve yönsüz graf desteği
- Algoritmaları ileri ve geri kontrolleriyle adım adım çalıştırma
- Seçilen düğüm ve kenarları renklerle vurgulama
- Geçici sürükleme çizgileriyle etkileşimli kenar oluşturma
- En kısa yol sonuçlarını görsel olarak gösterme
- Minimum Spanning Tree kenarlarını vurgulama
- Cycle oluşturan kenarları belirleme
- Mesafe, ebeveyn, kenar ve maliyet tabloları oluşturma
- Toplam graf ağırlığı ve MST maliyetini hesaplama
- Algoritmaların çalışma mantığını açıklayan bilgi bölümleri
- Analiz sonuçlarını anlık olarak arayüzde güncelleme

## Graf Tasarım Modu

Her algoritmanın hazır örnek ekranının yanında bir **Kendi Grafını Tasarla** bölümü bulunmaktadır.

Graf tasarım modunda kullanıcı:

1. Düğüm ekleme modunu seçer.
2. Canvas üzerinde istediği konuma tıklayarak düğümler oluşturur.
3. Kenar ekleme modunu seçer.
4. Bir düğümden diğerine sürükleyerek bağlantı kurar.
5. Açılan giriş alanından kenar ağırlığını belirler.
6. Graf tasarımı tamamlandığında analizi başlatır.
7. İleri ve geri butonlarıyla algoritmanın adımlarını inceler.

Algoritmaya bağlı olarak oluşturulan kenarlar yönlü veya yönsüz biçimde değerlendirilir.

## Görselleştirme Yapısı

Uygulamanın graf çizimleri HTML Canvas API kullanılarak gerçekleştirilmektedir.

Analiz sırasında:

- Düğümlerin renkleri işlem durumuna göre değişir.
- Aktif veya seçilen kenarlar kalınlaştırılır.
- En kısa yol kenarları mavi renkle vurgulanır.
- MST'ye eklenen kenarlar yeşil renkle gösterilir.
- Döngü oluşturan kenarlar kırmızı renkle belirtilir.
- Henüz değerlendirilmemiş kenarlar daha açık renkte tutulur.
- Düğüm ve kenar durumları her adımda yeniden çizilir.
- Tablolar algoritmanın mevcut adımına göre dinamik olarak güncellenir.

## Algoritma Karmaşıklıkları

| Algoritma | Amaç | Zaman Karmaşıklığı |
|---|---|---|
| Dijkstra | Tek kaynaklı en kısa yol | `O(V²)` |
| Bellman-Ford | Negatif kenarlı tek kaynaklı en kısa yol | `O(V × E)` |
| Kruskal | Minimum Spanning Tree | `O(E log E)` |
| Prim | Minimum Spanning Tree | `O(V²)` |

> Karmaşıklıklar projede kullanılan temel matris, dizi ve kenar sıralama uygulamalarına göre verilmiştir.

## Kullanılan Teknolojiler

- HTML5
- CSS3
- JavaScript
- HTML Canvas API

Proje herhangi bir backend teknolojisi veya veritabanı kullanmadan tamamen web tarayıcısı üzerinde çalışmaktadır.

## Proje Yapısı

```text
graf-algoritmalari-gorsellestirme/
├── css/
│   └── style.css
├── js/
│   ├── dijkstra.js
│   ├── dijkstra_editor.js
│   ├── bellman_ford.js
│   ├── bellman_ford_tasarim.js
│   ├── kruskal.js
│   ├── kruskal_tasarim.js
│   ├── prim.js
│   └── prim_tasarim.js
├── gorseller/
│   ├── ana-sayfa.png
│   ├── algoritma-analizi.png
│   └── graf-tasarim-modu.png
├── index.html
├── dijkstra.html
├── dijkstra_tasarim.html
├── bellman_ford.html
├── bellman_ford_tasarim.html
├── kruskal.html
├── kruskal_tasarim.html
├── prim.html
├── prim_tasarim.html
├── menu_logo_mobil.png
├── tittle.png
└── README.md
```

## Çalıştırma

Proje herhangi bir kurulum veya ek bağımlılık gerektirmez.

1. Proje dosyalarını bilgisayarınıza indirin.
2. Proje klasörünü açın.
3. `index.html` dosyasını bir web tarayıcısında çalıştırın.
4. Ana sayfadan incelemek istediğiniz algoritmayı seçin.
5. İleri ve geri butonlarıyla hazır örnek grafın adımlarını takip edin.
6. Kendi grafınızı oluşturmak için `Kendi Grafını Tasarla` butonuna tıklayın.
7. Düğümleri ve ağırlıklı kenarları oluşturun.
8. Analizi başlatarak sonucu inceleyin.

## Kullanım Alanları

Bu platform aşağıdaki amaçlarla kullanılabilir:

- Graf algoritmalarını öğrenme
- En kısa yol algoritmalarını karşılaştırma
- Minimum Spanning Tree mantığını inceleme
- Algoritmaların adım adım çalışma sürecini takip etme
- Düğüm, kenar, mesafe ve maliyet ilişkilerini görsel olarak anlama
- Ders, proje ve algoritma eğitimi çalışmalarını destekleme

## Sınırlamalar

- Uygulama eğitim ve görselleştirme amacıyla geliştirilmiştir.
- Çok büyük graflar için performans optimizasyonu yapılmamıştır.
- Graf verileri tarayıcı belleğinde tutulmaktadır.
- Sayfa yenilendiğinde kullanıcı tarafından tasarlanan graf silinir.
- Dijkstra algoritmasında negatif ağırlıklı kenarlar kullanılmamalıdır.
- MST analizi için grafın bağlı olması gerekir.
- Uygulama kalıcı veri saklama veya kullanıcı hesabı özelliği içermez.

## Yazılım Geliştirme

**Emre Ayvaz**  
HTML, CSS ve JavaScript