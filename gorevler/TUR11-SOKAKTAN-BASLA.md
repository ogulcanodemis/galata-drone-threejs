# TUR 11: uçuş sokağın içinden başlasın

Tur 10'un devamı; aynı kurallar (tarayıcı açma; `tohumlu()`; GLSL parçaları satır sonuyla bitsin;
`kitaplik/galata-kulesi/`, `src/film.js`, `src/post.js`, `motor.js`'e dokunma). Token bütçesi dar.

**Bu turda `src/rota.js` değişebilir**, ama yalnız aşağıda tarif edilen bölümleri.

## Sorun

Kullanıcı: "Çok gerçekçi değil, sokaklar yaşayan bir şehir gibi durmuyor." Sebep: drone hep çatıların
üstünden uçuyor; tur 10'da eklenen dükkân, tabela, yaya ve araçlar bu yükseklikten görünmüyor.

## 1. Rota: sokaktan yüksel

Ekli `referans/ara-sokak.jpg`: Galata'da dar bir yokuş sokak, iki yanında eski binalar, sokağın sonunda
kule yükseliyor. Uçuşun açılışı bu kare olsun.

- **T=0 → yaklaşık 6:** drone, `veri/galata-osm.json` içindeki kuleye çıkan gerçek bir yaya sokağında
  (kuleye 120-200 m uzaktan başlayan, kuleye doğru uzanan, mümkünse yokuş yukarı bir `pedestrian` ya da
  dar `residential` hattı seç) yerden 2,5-4 m yükseklikte, sokak eksenini izleyerek ilerler. Kule sokağın
  sonunda kadrajda. Hız yürüyüşten hızlı ama acele değil (6-9 m/sn), hafif FPV yalpası.
- **Yaklaşık 6 → 8:** sokak bitiminde/meydana gelince yükselir ve mevcut **T=8 hedef karesine aynen**
  bağlanır (T=8'deki kamera konumu ve bakışı değişmez; referans kıyasımız o kare).
- **T=8 → yaklaşık 26:** mevcut rota aynen (pencereden giriş, salon, merdiven, balkondan çıkış).
- **Yaklaşık 26 → 32:** balkondan çıktıktan sonra Haliç'e doğru süzülür, sonra aynı sokağın başına
  alçalarak döner; T=32 konumu, bakışı ve hızı T=0 ile aynı (kesmesiz döngü).
- Konum ve bakışta sıçrama yok (C1 sürekli); açıklık: binalara, lambalara, tabelalara, tentelere, ampul
  dizilerine ve yayalara en az 0,6 m. `kontrol.mjs`'i yeni rota için güncelle ve geçir. Sokak yeterince
  geniş değilse rota üstündeki engelleri (asma tabela, ampul dizisi) drone hattından yukarı/yana al.

## 2. Rota boyunca sokak: tam ayrıntı

Kamera artık 3 m'den geçiyor; bu sokak ve çıktığı meydan "kahraman" kalitesinde olmalı:

- Zemin: arnavut kaldırımı (taş taş okunan, ıslak parlaklıkta, ortada su oluğu), bordür, rögar, basamak.
- Cepheler: sokak boyunca her bina ayrı; girintili gerçek pencere ve kapı geometrisi, pervaz, kepenk,
  cumba, demir balkon, saksı, klima, kablo demetleri, yağmur borusu, sıva dökükleri, alt katta kir.
- Dükkânlar: ışıklı vitrin (içinde raf/ürün silueti), tente, kapı, kepenk; vitrinin ışığı taşa vursun.
  Tabelalar okunur (tur 10'daki genel adlar; gerçek marka yok).
- Yaşam: kafe masalarında oturan ve sokakta yürüyen insanlar (bu sokakta düşük ayrıntılı ama insan
  orantılı gövde, baş, kol, bacak; yürüyüşte bacak salınımı), kedi (İstanbul), skuter, kasa, saksı.
- Işık: cepheye asılı fenerler, sokak üstünde ampul dizileri (rota hattının üstünde), vitrinlerden sıcak
  ışık, gökten serin dolgu. Sokağın sonunda projektörle aydınlanmış kule.
- Uzak sokaklar tur 10'daki sade haliyle kalabilir.

## 3. Hatalar

- T=1 civarında kameranın hemen önünde kaba, beyaz, büyük bir minare vardı; minareleri yalnız gerçek cami
  izlerine, ölçekli (gövde çapı 1,5-2,5 m, şerefe, kurşun külah) koy, rota yakınına gelen olmasın.
- T=24 ve T=26'da gökte asılı küçük, üst üste dizili bir nesne var (kadrajın üst ortası); bul ve kaldır
  (büyük olasılıkla kotu yanlış bir trafik lambası ya da tabela).

## 4. Denetim kamerası

Sokağı benim denetleyebilmem için URL seçeneği ekle: `?kam=x,y,z,hx,hy,hz` verilince rota yerine kamera
`(x,y,z)` konumuna konur ve `(hx,hy,hz)` noktasına bakar (zaman `?t=` ile yine dondurulabilir). Ayrıca
özetinde sokak başlangıcının ve ortasının dünya koordinatlarını ver ki bu seçenekle bakabileyim.

Bitince 10 satırı geçmeyen özet: seçilen sokak, yeni rota zamanları, en dar açıklık, `?kam` örnekleri,
ne kaldı.
