# Galata Kulesi

## Görünüm notu

- Sakin bir akşam uçuşu. Çatıların ardından yükselen kuleye yaklaş, balkon hizasında yavaşlayıp taşın dokusunu göster.
- Ana konu kesme taş silindir, derin tuğla kemerler, taş konsollu balkon, ferforje kıvrımlar ve dikişli kurşun külah. Sekizinci saniyede kule solda, korkuluk ortada, sağda açık gök.
- Projektör sağdan ve aşağıdan taş yüzeyi turuncuya boyar. Saçak ve kemer gölgeleri yukarı uzanır. Gökyüzünden zayıf soğuk dolgu, içeride ray spotlarından sıcak beyaz ışık ve nişlerden mor-mavi dolgu.
- Açık bej kireçtaşı, ince derzler, sağ altta kehribar ışık, kurşun grisi çatı, mor gri gök ve gül kurusu ufuk.
- İnce bulut çizgileri, uzak kıyıda katmanlı pus ve su üzerinde uzun ışık izleri.
- Dışarıda 24–28 mm, balkon yakınında 50 mm, odalarda 20–24 mm eşdeğerinde görüş. Eğrilerde hafif yatış.
- İnsan, yazı, logo, arayüz, neon, lens kiri, renk ayrışması ve ışık patlaması yok.

## Ne istendi

32 saniyelik kesintisiz, sessiz bir döngü. 1920×1080, 1280×720 ve dikey kadraj. Tur 4'te varsayılan önizleme ile çevrimdışı video karelerinin üretimi ayrıldı. Referanslar yalnızca karşılaştırmada kullanılıyor.

## Ne yapıldı

- `index.html` yerel Three.js r187 modüllerini yükler. `src/sahne.js` kuleyi, dünyayı ve kamerayı mevcut `motor.js` saatine bağlar. Piksel oranı tavanı 1. Ses, kullanıcı arayüzü ve etkileşim yok.
- `kitaplik/galata-kulesi/galata-kulesi.js` içindeki `kur(secenekler)`, bir `THREE.Group` döndürür. Açıklıklar hem `grup.olculer` hem `grup.userData.olculer` üzerinden okunur. Birimler metre. Giriş katı y=0, balkon y=6,12. Giriş +Z, çıkış −Z yönünde. Kabuk yarıçapı 8,55 m, iç yüz 5,60 m, alt pencerenin iç nişi 1,71 m. Kule ölçüleri fotoğrafa göre tasarlandı.
- Aynı klasörde `atolye.js` sabit parçaları malzemeye göre indeksli tamponlarda birleştirir. `ic.js` iki sıvalı salon, 34 basamaklı çelik merdiven, eğri camla çevrili İstanbul maketi, kavisli banklar, dürbünler, bilgi kürsüleri, kirişler ve ray spotlarını kurar. `malzeme.js` tohumlu renk ve normal dokuları, derz, aşınma, balıksırtı parke, tel ağ, kurşun ve yerel ışık katkılarını üretir.
- `src/rota.js` periyodik kübik Hermite eğrisi, ileriden bakış, viraj yatışı, görüş açısı ve pozlamayı hesaplar. Pencere ortası 10,75 sn, maket çevresinde yarım tur 11,65–14,77 sn, maket merkezi 15,91 sn, merdiven boşluğundan üst kata geçiş 19,65 sn, karşı kapı ortası 23,43 sn, korkuluk üstü 24,23 sn. Kamera yakın düzlemi 3,5 cm.
- `src/sehir.js` binaları, çatı eklerini, uzak tepeleri ve cami kümelerini InstancedMesh ile çizer. Galata ve Haliç metro köprüleri tek tamponda. Kıyı çizgisi ve yapılar uçuşa göre düzenlendi. Coğrafi konumlar yaklaşık. `src/ufuk.js` gökyüzü, pus ve Haliç'teki dalga ve ışık izlerini, `src/vapur.js` ışıklı vapurun kapalı rotasını kurar.
- Önizlemede `src/isik.js` 2048² sabit gölge haritası kullanan ana projektör, üç gölgesiz projektör, yarımküre dolgusu ve beş gölgesiz nokta ışığını ayarlar. `src/post.js` sırasıyla RenderPass, UnrealBloomPass, OutputPass, renk dengesi, vinyet ve gren uygular.
- Filmde `src/film.js` perde, mercek, HDR birikimi, hava ve son renk işlemlerini yönetir. `src/optik.js` ortam yansımalarını, düzlemsel aynaları ve GTAO'yu kurar. Kule kitaplığında `kaplama.js` haritaları üretir, `tas.js` üst katları taş taş örer, `sekme.js` iki katın zemininden dönen ışığı hesaplar. `src/mahalle.js` yakın konutlar ve yamaçları, `src/yasam.js` trafiği ve martıları kurar.
- `src/denetim.js` kesit ve kamera–üçgen uzaklığı taramasını içerir. `node kontrol.mjs` bağımlılık kurmadan Node ortamında geometri, rota, kamera, post zincirinin kurulumu ve kesit ayarlarını denetler. WebGL bağlamı açmaz.

## Denetim parametreleri

| Adres eki | Etki |
|---|---|
| `?t=8` | Hedef kadrajı dondurur. Diğer saniyeler ve ondalık değerler de geçerli. |
| `?kalite=film&t=8` | Tam kalitede tek kare. Yakalama için `window.__motor.hazir === true` koşulunu bekle. |
| `?kalite=film&t=12.04&fps=25` | Perde süresini çıktı hızına bağlar. Varsayılan 25 kare/sn, desteklenen aralık 12–120. Zamanı `t` belirler. |
| `?kalite=film` | Film zinciri canlı saatle çalışır. Bu kipte oynatma hızı donanıma bağlıdır. |
| `?demo=1` | Normal oynatım da otomatik. 32 saniyede başa sarar. |
| `?masa=1` | Kuleyi nötr ışıklı döner tablaya alır. |
| `?masa=1&aci=on` | Sabit açı. `yan`, `arka`, `ust`, `ceyrek` de kullanılabilir. `&yakin=1` balkon seviyesini hedefler. |
| `?yol=1` | Külahı ve kulenin bir yanını gizler. Yukarıdan eğik kesitte tüm rota ince çizgiyle, iç geçiş daha kalın çizgiyle gösterilir. |
| `?debug=1` | Başlangıçta rota taramasını çalıştırır. İlk çizimde ve oynarken iki saniyede bir `[çizim]` satırına çağrı ve üçgen sayısını, kipi, `nopost`, T, çözünürlük, `ortalama`, `p1`, `p50`, `p99` değerlerini yazar. |
| `?t=8&nobloom=1` | Yalnız bloom geçişini atlar. |
| `?t=8&nopost=1` | Görüntü işleme zincirini atlar. Her iki kip de doğrudan sahneyi ACES ile çizer. Film malzemeleri ve düzlemsel yansımalar korunur. |

Döner tabla ve kesit, `kalite` seçiminden bağımsız olarak tanı amaçlı hafif sahneyi kullanır.

## Turlar

İlk üç satır Tur 1 geliştirme kontrolleri. Tur 4'te `ekran/kiyas3/` altındaki dört karşılaştırma incelendi. Tur 5'te kullanıcının Tur 4 kayıtları incelendi.

| Tur | Denetim | Bulgu ve değişiklik |
|---|---|---|
| 1 | Kule ve rota üçgenleri | 14,09 sn yakınında vitrin camıyla kesişme bulundu. Vitrinleri dış duvara taşıyıp yönlerini ve sarkıt yerini değiştirdim. |
| 2 | 0,01 sn aralıkla kamera ve 8 sn izdüşümü | Sergi dönüşünü daha geniş bir zaman aralığından hesapladım. Bakış ağırlığının döngü sınırında sıfırlanmasını giderdim. Saçağı kadrajda aşağı almak için yakın plan bakışını yükselttim. |
| 3 | Tüm dünya, iki en boy oranı ve kesit | Döşeme merkezindeki sıfır alanlı üçgenleri ayıkladım, uzak tepeleri sadeleştirdim. Kesit çizgisini mesafe taramasından sonra ekledim. |
| Tur 2 | `ekran/tur1/sayfa.jpg`, T=8, iç mekân ve balkon fotoğrafları | Karanlık külah, kaba kırmızı taş, kapalı merdiven ve eski vitrinler görüldü. İki katı açık müze planına, rotayı maket ve yan merdivene uyarladım. Külahı daralttım, kuşağı ve balkonu profilledim. Sırtları alçalttım, iki köprü ve bitişik apartmanlar ekledim. T=8'de 1550 ve 430 şiddetli projektörler, T=13'te cam opaklığı 0,14 ve T=24,23'te babaya doğru 0,88 m yanal kayma karede ayar bekliyor. |
| Tur 3 | `ekran/tur2/sayfa.jpg`, T=1, 4, 8, 10, 12, 16, 18 ve dış cephe ile müze fotoğrafları | Sağdaki sıcak ışığı dört projektörle yaydım. Taşa 32 cm sıralar, ince derzler, akıntılar ve kemerlere kilit taşı ekledim. Yaklaşmada öne çıkan 28 binayı cephe, çatı ve sokak ışıklarıyla ayrıntılandırdım. T=12'de pembe görünen yüzey nişin yan sıvasıydı. İçeride projektör katkısını kestim, sıcak spot izleri, serin nişler ve parke üzerinde temas gölgeleri ekledim. Makette 15–23 mm tabanlı binaları kabartma araziye oturttum, koyu su ve kıyı çizgisini işledim. T=18'de bakış sol altta basamakları, sağda maketi kapsıyor. Uçuş yolu ve eşya yerleşimi korundu. |
| Tur 4 | `ic.jpg`, `dis.jpg`, `hedef.jpg`, `cikis.jpg` ve sayısal kontroller | İçeride parke ve vitrin ışığı yeterince yansıtmıyordu. Yaklaşmada çatı ve cepheler tekrarlanıyor, parlak taşta derinlik kayboluyor, çıkışta ışık izleri kıyıdan bağımsız görünüyordu. Film kipinde fiziksel malzeme haritaları, pahlı sıralar, tek sıçrama, iki alan ışığı, GTAO, iki yansıma düzlemi ve 8 alt kare ekledim. 40 yakın apartmanı ayrıntılandırdım. Alacakaranlık göğünü, sis bandını, trafiği, martıları ve vapur izini yeniden işledim. |
| Tur 5 | `ekran/tur4-teshis.jpg`, T=1, 8 ve 12 PNG’leri, `referans/hedef.png` ve sayısal kontroller | T=8 ve 12’de film, post kapalıyken de fazla aydınlıktı. İki kipte pozlamayı, ACES ton eşlemesini, renk dengesini ve vinyeti ortaklaştırdım. Ek ışığı sınırladım. Perde süresini ekrandaki harekete bağladım. Taş derzlerini ve ilk saniyedeki yakın cepheleri derinleştirdim. GLSL satır sonları için denetim ekledim. |

### Tur 5 parlaklık karşılaştırması

Aşağıdaki ölçümler **Tur 4** için verilen 1280×720 PNG’lerinden alındı. Ölçüm her sRGB pikseli için 0,2126 R + 0,7152 G + 0,0722 B değerini en yakın tam sayıya yuvarlar. Alfa hesaba katılmaz. Ortalama ve yüzdelikler 0–255 aralığındadır.

| T | Kip | Ortalama | p1 | p50 | p99 |
|---|---|---:|---:|---:|---:|
| 8 | Önizleme | 64,82 | 0 | 66 | 171 |
| 8 | Film | 93,28 | 8 | 98 | 158 |
| 8 | Film, post kapalı | 93,58 | 4 | 99 | 155 |
| 12 | Önizleme | 67,61 | 1 | 60 | 195 |
| 12 | Film | 113,31 | 17 | 123 | 188 |
| 12 | Film, post kapalı | 112,81 | 20 | 125 | 192 |

Tur 5’te `?debug=1&t=8` ve `?debug=1&kalite=film&t=8` aynı hesabı son görüntü tamponuna uygular. T=12 için her iki adreste de `t=12` kullanılır. Hedef, aynı çözünürlük ve post ayarında her değerin önizlemeye göre ±%8 içinde kalmasıdır. Önizlemede sıfır olan bir değer filmde de sıfır olmalı. Tarayıcı açılmadığı için yeni karelerin değerleri henüz ölçülmedi.

## Film karesinin üretimi

- Mevcut `galata-drone-tur3.mp4` 1920×1080 ve 25 kare/sn. Aynı hızda 32 saniye için 800 kare gerekir. Zamanlar `t=i/25`, 0 ≤ i < 800. Son kare 31,96 sn. Döngünün ilk karesi sona yeniden eklenmez.
- Perdenin üst sınırı 180° ve 25 kare/sn için 20 ms. Odak noktasının, uzak fonun ve köşelerin izdüşümleri hızlı hareket ettiğinde süre kısalır. 9 eşit zaman diliminin ortası örneklenir. Beşinci örnek tam T anıdır. T=8’de dokuz örnek de aynı anda alınır, gölge diski ve piksel içi örnekleme devam eder. Sınırı aşan alt kareler 32 sn üzerinden sarılır. Kamera, TV, su, vapur, araçlar ve kuşlar aynı saati kullanır. Önceki kareden renk veya pozlama geçmişi taşınmaz.
- Sabit film karesinde `motor.js` ilk çizimden önce `hazir=false` tutar. Son renk geçişinden sonra 1 pikselin eşzamanlı geri okunması beklenir. Ardından `hazir=true` olur ve aynı kare yeniden çizilmez. Boyut değişince yeniden hesaplanır. `window.__motor.kareMs` çizim başlangıcından okumaya kadar, `hazirMs` sayfa zaman başlangıcından hazır olana kadar geçen milisaniyeyi verir.
- **Süre tahmini** M serisi Mac'te donanım hızlandırmalı 1920×1080 için hazır sahnede yaklaşık 0,5–3 sn/kare, ilk sayfa açılışında doku üretimi ve shader derlemesiyle birlikte yaklaşık 2–8 sn. Bu bir planlama tahmini. Tarayıcıda ölçülmedi. 10 sn hedefi, yakalayıcının 15 sn sınırı ve önizlemede 30 FPS üzeri doğrulanmadı. Yazılım tabanlı GL, özellikle 2K dokuların ilk üretiminde çok daha yavaş olabilir.

| İşlem | Örnekleme ve kapsam |
|---|---|
| Malzeme | 11 takım, her biri 2048². Tek çizimde doğrusal albedo ve AO, pürüz, normal XY içeren iki RGBA8 harita. Mipmap ve 8× anizotropi. Işık kaynakları ve ekranlar ayrı. |
| Dolaylı ışık | Alt katta 24, üstte 32 armatür. 46 cm aralıklı parke parçalarından bir Lambert sıçraması, kat başına 22×22×11 sonda. PBR yüzeylerde sonda, sekme ve yansımanın toplam katkısı doğrudan aydınlatmanın en çok %25’i. Ortak gök dolgusu doğrudan aydınlatmaya dahil. Işık yayan malzemelerin emisyonu bu sınırı yükseltmez. |
| Çevre | Gökyüzü ile alt salon için açılışta iki ayrı PMREM, her biri 6 adet 256² yüz. Camda bakış açısına bağlı yansıma ve yakın armatürlerin konum düzeltmesi. |
| Su ve parke | Kare merkezinde her görünür düzlem için bir yansıtılmış kamera, genişlik ve yüksekliğin %68'i. Haliç’te bozulmuş ana örneğe 11 uzaklık örneği eklenir ve yansıma katkısı dalga renginin ışıklılığının %25’i ile sınırlanır. Parkede 7 örnek kullanılır. |
| Projektörler | 4 koni. Öndeki ikisi her alt karede diskin farklı bir noktasından PCF gölge üretir. Haritalar 2048² ve 1536². |
| GTAO | Her alt karede yarı çözünürlükte normal ve derinlik. Three r187 GTAOShader ile 5 yön × 6 adım × 2 taraf. 5×5 çift taraflı filtre ve 4 komşudan derinlik ağırlıklı büyütme. Gök dolgusunu ve dolaylı ışığı yalnızca azaltır. Parkede ayrıca 512² temas haritası kullanılır. |
| Hava | Yarı çözünürlükte görüş ışını boyunca 24 adım, 4 koni. İlk yüzeyde durur. Uzakta üstel pus, su üzerinde alçak sis. |
| Mercek ve perde | 9 alt kare, 3×3 piksel altı örnek. Her noktanın T anına göre kayması merkezde 1,98 px, köşede 5,88 px yarıçapında sönümlenir. Doğrusal RGBA16F toplamı pikselin kabul edilen örnek ağırlığına bölünür. 1,5 m’den yakın yüzeylerde en fazla 12 ek derinlik örneği. |
| Film | Parlaklık ayırmada 4 örnek, 5 mip düzeyinde 4'er örnekle bloom ve sıcak halation. Yakın planda hafif fıçı distorsiyonu, tek ACES dönüşümü, sRGB, ortak renk dengesi, vinyet ve 3 ölçekli gren. |

### Filmde kare üzerinde ayar bekleyenler

- T=1 ve 4'te çatı yüzeylerinin parlaklığı, 40 lambanın cephelerdeki etkisi ve ufuk yoğunluğu. Yamaçların biçimi ve sokak ağı yaklaşık.
- T=8 ve 10’da ana ışık 1730, yan ışık 1340, gölge diskinin yarıçapı 32 cm, yarımküre dolgusu 0,44. Hacimsel ışık katsayısı 0,000028. Üst katlarda 9 mm derz, koyu harç ve kırık pahlar var. Taşın albedo haritası −0,48 mip sapmasıyla örnekleniyor. Derzlerin uzakta titreşip titreşmediği görüntüde kontrol edilmeli.
- T=12–20’de iki kipte de pozlama 1,24. Gök ve salon sondalarının şiddetleri 0,032 ve 0,052. Kiriş altı, nişlerin serinliği ve camdaki spotlar kontrol edilmeli. Tek sıçrama parkeyle sınırlı. Üst katta cam yansıması da alt salon sondasını kullanıyor.
- T=23–26'da yakın korkuluk ve uzak kıyı arasındaki odak geçişi, en çok 2,8 px mercek yarıçapı, 0,19 bloom ve 0,024 halation kontrol edilmeli. Düzlemsel yansıma kare merkezinde bir kez hesaplandığından hızlı harekette alt kare konumundan küçük farklar olabilir.

## Ölçüm

- `node --check`, `node kontrol.mjs` ve `node kontrol-film.mjs` geçti. Önizlemede 571.168, filmde 5.408.422 üçgen var. Sayılar görünürlük elemesinden önceki toplamlar. Filmde örneklenen 21.878 konut bulunuyor.
- Film denetimi Three.js ile GLSL kaynaklarını oluşturur, gerçek çizim çağrılarını taklit ederek zamanları, işlem sırasını, yansıtılmış kamerayı, odağı, iki kadrajı ve hazır sinyalini sınar. Ayrıca yerel Apple OpenGL 4.1 yazılım derleyicisinde HDR ve `nopost` yolları için masaüstü GLSL’e uyarlanan 79 program derlenip bağlandı. GLSL ön işlemci yönergelerinin satır başında olduğu kontrol edildi.
- T=1’de 16:9 kadraja giren en yakın 30 binanın dört cephesinde 3.432 söve örneğinin konumu kontrol edildi. Duvardan cama 21 cm girinti var. Üst katlara balkon, denizlik, klima ve konsollu saçak eklendi. Çatılara anten, teraslara havalandırma yerleştirildi. Komşu yapıların kapattığı detaylar olabilir.
- 25 kare/sn için 1280×720, 1920×1080 ve 720×1280’de 800’er kare tarandı. İki kipin pozlama farkı sıfır. T=8’de odak noktasının zaman içindeki hareketi 0 px. Yatay kadrajda T=12 ve T=16–20 arasında yarım saniye arayla ölçülen odak izleri 2,17–3,45 px. Derinliğe göre kabul edilen kamera hareketinin sayısal üst sınırı merkezde 3,96 px ve kenarda 11,76 px. Bunlar izdüşüm hesapları. Hareketli nesnelerin kendi hızını ve mercek etkisini içermez.
- 0,05 sn adımda en kısa mesafe 0,6036 m (T=16,500). 0,005 sn adımda 0,6032 m (T=16,510), paslanmaz çelik parça. Alt ve üst salonun iç duvarları arasında 12,02 sn, maketin çevresinde 180°. Ölçüm kamera merkezinden üçgen yüzeyine yapılır. Hareketli vapur tarama anındaki konumundadır ve uçuşun çok altında kalır.
- 16:9 ve 9:16 için T=0 ve T=32 kamera matrisleri, görüş açısı ve pozlama eşit. Sınırın iki yanında hız farkı 0,001 m/sn altında. Farklı zamanlardan tekrar T=8'e dönüldüğünde kamera durumu eşit. Balkonun sağ kenarı soldan ölçüldüğünde 16:9 kadrajda %65,59 ve 9:16 kadrajda %89,49 konumunda.
- Tur 1 için `ekran-tur1.json` Chrome 1280×720, `ok: true`, FPS alanı boş. `TUR2.md` önceki turda 60 FPS ve 45 çizim çağrısı bildiriyor. `TUR3.md` Tur 2 için 60 FPS ve 48 çizim çağrısı bildiriyor. Tur 3 için tarayıcı, sunucu ve `bak.mjs` açılmadı. FPS ve gerçek çizim sayısı ölçülmedi.
- T=18'de 1280×720 kadrajında saydam yüzeyleri atlayan ışınlar (320, 700) noktasında merdivenin yatay basamağına, (1060, 360) noktasında makete ulaştı. T=18,25'te merkez ışını da makete ulaştı.

- Son tarayıcı raporu `ekran-tur4.json` içinde. Chrome, 1280×720, `ok: true`, FPS ve donanım bilgisi boş. Tur 5 için tarayıcı, sunucu ve `bak.mjs` açılmadı. Yeni kare ve video üretilmedi.

## Önizlemede ayar bekleyen noktalar

- `?t=8` için 50 mm eşdeğeri, 37,5 m merkez uzaklığı, yatay kayma 5,1–5,95 m, ek bakış yüksekliği 3,03 m. Referans dikey. 16:9 uyarlamasında sağda daha geniş bir gök alanı bırakıldı.
- Ana spot şiddeti 1730, yarı açısı 0,615 radyan, dolgu 0,44. Yan spot 1340, gövde spotları 2240 ve 2010. Özellikle sağdaki turuncu taşın doygunluğu, külah yansıması, saçak altı ve sol tarafta kalan derzler kontrol edilmeli.
- İçeride pozlama 0,97'den 1,24'e çıkar. 12–16 sn arasında maketin camı ve parke deseni, 17–21 sn arasında çelik merdiven ve ray spotlarının parlaklığı, 23–25 sn arasında korkuluk ve ufuk geçişi görülmeli.
- Pus yoğunluğu 0,00103. 25–28 sn arasında kıyı ayrımı ve su ışıkları, 30–2 sn arasında çatıların akışı değerlendirilmeli. Bloom gücü 0,24, yarıçapı 0,32, eşiği 1,03. Performans düşükse ilk karşılaştırma `?nobloom=1` ve `?nopost=1` ile yapılabilir. Composer hedefi 4 örnekli MSAA kullanır.

## Dış varlıklar ve doğrulanamayanlar

Dış varlık, kurulum veya ağ isteği eklenmedi. Kullanıcının sağladığı Pexels, iStock ve Google Haritalar referansları yalnızca karşılaştırma için kullanıldı. İç mekân ve şehir maketi fotoğraflardan yaklaşık ölçülerle tasarlandı. Ses üretilmedi ve dinlenmedi. WebGL shader derlemesi, piksel düzeyinde tekrar üretilebilirlik, hareket, tam ekran flaş, cam sıralaması ve görsel benzerlik tarayıcıda doğrulanmadı.

Bina izleri © OpenStreetMap katkıcıları, ODbL

İnsan modelleri: Microsoft Rocketbox, MIT
