# TUR 4: gerçekçilik. Sözleşme değişti.

Kullanıcı tur 3'ü izledi: "Yeterince gerçekçi bir yan göremedim, hâlâ çok çizgi film gibi." Haklı. Kadraj,
plan, rota ve palet doğru; ama yüzeyler düz boyalı kutu, ışık tek sıçramasız, kenarlar jilet gibi, lens yok.
Bunun büyük kısmı benim ilk görev tarifimden geldi (60 fps bütçesi, "ölçülü post", küçük kod). O sınırları
kaldırıyorum.

Ekli yan yana kıyaslar (solda gerçek fotoğraf, sağda bizim tur 3 karemiz):
`ekran/kiyas3/ic.jpg`, `ekran/kiyas3/dis.jpg`, `ekran/kiyas3/hedef.jpg`, `ekran/kiyas3/cikis.jpg`.
Her birinde "sağdaki neden fotoğraf gibi durmuyor" sorusunu kendin de cevapla; aşağıdaki liste alt sınır.

## Yeni sözleşme
- **Teslim bir video.** Kare kare, çevrimdışı render edilecek; gerçek zamanlı akıcılık artık şart değil.
- İki kalite kipi olsun:
  - varsayılan (önizleme): şimdiki gibi hafif, 30 fps üstü yeter.
  - `?kalite=film`: sınırsız. Kare başına birkaç saniye sürebilir. Bütün ağır şeyler burada açılır.
- `?kalite=film&t=<sn>`: o anın karesini tam kalitede üretir. Birikimli işler (alt kare ortalaması, AO,
  ilerlemeli gölge) bitince `window.__motor.hazir = true` olsun; o ana kadar `false` kalsın (kare aracım
  `hazir`'ı bekliyor, 15 sn sınırı var: film karesi 10 sn'yi geçmesin).
- Tek saat kuralı aynen geçerli, hatta daha da önemli: her kare yalnız T'den türer.
- Dış varlık yine yok; bütün doku haritaları kodla üretilir (aşağıda). three r187, `node_modules/three`
  içindeki her şey serbest (GTAOPass, SSRPass, BokehPass, Sky, Water, PMREM, LightProbe, CSM ...).
- Bu tur büyük. Kodun birkaç katına çıkması beklenir (şu an toplam 75 KB; sinematik örnek tek sahnede
  ~500 KB). Acele etme; her sistemi `node --check` ve sayısal kontrolle doğrula.

## Gerçekçiliği getiren kaldıraçlar (hepsi isteniyor)
1. **Malzeme = PBR harita takımı.** Her malzeme için kodla üretilmiş albedo + normal + pürüzlülük (+ AO)
   haritaları, film kipinde 2K-4K, mipmap ve anizotropi açık. Düz renk yüzey kalmasın.
   - Kesme kireçtaşı: sıra sıra bloklar, her blokta ton/pürüz farkı, kırık köşe, derz çukuru (normalde
     gerçek derinlik), yağmur akıntısı, is, yosun lekesi, alt kotlarda kir. Silüette de okunmalı: kulenin üst
     iki katında taş sıraları ve kemer taşları gerçek geometri/displacement olsun, kenarlar pahlı.
   - İç sıva: düz beyaz değil; mala izi dalgalanması, köşelerde hafif kir, süpürgelik üstü sürtünme izi,
     nişlerde yumuşak yuvarlatılmış kenar.
   - Parke: tahta tahta farklı ton ve damar, vernik parlaklığı (pencere ışığı zeminde uzun yansıma yapmalı),
     derzler, hafif aşınma yolları.
   - Kurşun külah: dikiş bindirmeleri gerçek kabartma, oksit lekeleri, akıntı izleri, metalik ama mat.
   - Cam: gerçek yansıma (gök ve iç mekân), hafif kir; maket camında spot yansımaları.
   - Siyah çelik merdiven: toz boya yarı mat, kenarlarda ışık çizgisi; paslanmaz dürbün: fırçalı metal.
2. **Kenar ve ayrıntı yoğunluğu.** Hiçbir kutu jilet kenarlı kalmasın (pah). Ön plandaki binalar gerçek
   bina olsun: girintili pencere + kasa + denizlik, panjur, Fransız balkon ve ferforje, kat silmeleri,
   konsollu saçak, cumba, yağmur borusu, klima dış ünitesi, çanak anten, su deposu, baca, çatı penceresi,
   gerçek profilli kiremit sıraları, mahya; sokakta lamba direği, kablo, araba, ağaç, tabela ışığı.
   Uzak şehir: on binlerce yapı ufka kadar (instancing + mesafe seviyeleri), yamaçlı arazi (Beyoğlu sırtı
   Haliç'e iner), sokak ağı ışık çizgileri olarak okunur.
3. **Işık taşınımı (en büyük eksik).**
   - İç mekân: tek sıçramalı dolaylı ışık şart. Spotların zemine vurup beyaz duvara sıcak geri sekmesi,
     nişlerin içinin serin ve koyu kalması, tavan kirişlerinin altında yumuşak gölge. Yöntem senin:
     ışık haritası/ köşe (vertex) pişirme, ışık sondası ızgarası, ya da film kipinde çok örnekli
     yumuşak gölge + GTAO. Eşyanın altında gerçek temas gölgesi.
   - Spotlar duvarda `ic.jpg` solundaki gibi kemerli sıcak ışık havuzları bıraksın; armatürün kendisi
     parlak küçük kaynak (HDR > 1), çevresi kamaşma.
   - Dış: projektörler geniş alan kaynağı gibi yumuşak, mesafeyle sönümlü; taşın çıkıntıları yukarı doğru
     uzun gölge atsın; saçak altı sekme ışığıyla dolsun. Gökten mor-mavi yarı küre dolgu + GTAO.
   - Şehir: pencere ışıkları çeşitli (renk sıcaklığı, perde, yarı açık, karanlık), sokak lambaları
     sokağı ve cepheleri gerçekten aydınlatsın, pusun içinde şehir ışığı kubbesi.
4. **Hacimli hava.** Projektör ışınları pusta görünsün (kulenin çevresinde sıcak hale ve ışın konileri),
   uzak katmanlar hava perspektifiyle soluklaşsın, Haliç üstünde ince sis bandı.
5. **Lens ve film (film kipinde tam zincir).** HDR yarı kayan hedefler; GTAO; gerçek alan derinliği
   (içeride yakın geçişlerde belirgin, dışta hafif); **hareket bulanıklığı: T etrafında 180° perdeye
   yayılmış 8-16 alt karenin ortalaması** (belirlenimci olduğu için birebir doğru; FPV hissinin yarısı
   bu); ölçülü bloom + halation; hafif fıçı distorsiyonu; AgX ya da filmik ton eşleme; iç-dış geçişte
   pozlama uyumu; ince gren. FPV kamera: hafif gövde titreşimi ve yatış zaten var, koru.
6. **Su.** Şehir ve köprü ışıklarının suda gerçek, uzamış yansımaları (düzlemsel yansıma ya da SSR),
   mikro dalga normalleri, vapur izi köpüğü.
7. **Gök.** Fiziksel alacakaranlık degradesi, alttan pembe ışık alan ince sirrus, birkaç yıldız; gök aynı
   zamanda ortam yansıması (PMREM) kaynağı olsun ki cam, kurşun ve parke onu yansıtsın.
8. **Yaşam.** Sokaklarda far/stop ışıklarıyla akan arabalar, martılar, vapur ışıkları, birkaç pencerede
   titreyen TV mavisi. İnsan figürü yine yok.

## Oku (teknik bilgi olarak; sayıları başlangıç değeri say)
- `~/.claude/skills/threejs/kutuphane/sinematik/references/post-chain.md`
- `~/.claude/skills/threejs/kutuphane/sinematik/references/hero-materials.md`
- `~/.claude/skills/threejs/kutuphane/sinematik/ornek/last-harbor/src/post.js` (kaldırılacak modül)
- `~/.claude/skills/threejs/kutuphane/grafik/threejs-procedural-materials/SKILL.md` (+ `references/`, `examples/`)
- `~/.claude/skills/threejs/kutuphane/grafik/threejs-lighting-and-gi/SKILL.md`
- `~/.claude/skills/threejs/kutuphane/grafik/threejs-screen-space-ambient-occlusion/SKILL.md`
- `~/.claude/skills/threejs/kutuphane/grafik/threejs-image-pipeline/SKILL.md`
- `~/.claude/skills/threejs/kutuphane/mengto/3d/3d-kasumidera-ultra-realism/SKILL.md`
- `~/.claude/skills/threejs/kutuphane/mengto/game-development/build-ultra-realistic-game-interiors/SKILL.md`
- `~/.claude/skills/threejs/kutuphane/mengto/procedural-film/light-photorealistic-threejs-sets/SKILL.md`

## Dokunma
- Kulenin oranları, iç mekân planı ve eşya yerleşimi, rota geometrisi ve zamanlaması, döngü, köprülerin
  ve Süleymaniye'nin yeri, genel alacakaranlık paleti, denetim kipleri (`?yol`, `?debug`, `?masa`, `?nopost`).

## Teslim
- Aynı yapı; yeni modüller serbest. `NOTLAR.md` tur tablosuna satır + film kipinin kare süresi tahmini,
  hangi geçişin kaç örnek kullandığı, hangi sayıların ayar beklediği.
- Tarayıcı/sunucu açma; kareleri ben alacağım (`?kalite=film&t=...`).
