# TUR 9: sokak zemini, alacakaranlık ışığı, cephe dokusu

Proje: three.js r187, Galata Kulesi çevresinde 32 sn'lik drone uçuşu (`KURALLAR.md`, `NOTLAR.md`).
Tur 8'de yakın şehir `veri/galata-osm.json` izlerinden kuruldu (`src/sehir.js`, `src/sehir-parseller.js`
ve ilgili dosyalar). Yerleşim doğru; görünüm hâlâ sahte. Bu turda üç şey düzelecek. Token bütçesi dar:
yalnız şehir dosyalarını oku, geniş keşif yapma, bitince dur.

Ekli görseller: `ekran/tur8/sayfa.jpg` şimdiki durum (T=1, T=4, T=24, T=28);
`referans/ara-sokak.jpg` gerçek Galata sokağı; `referans/balkon-2-galata-koprusu.png` yukarıdan gerçek görünüm
(yalnız bakmak için).

## 1. Sokak zemini (kullanıcı: "kaldırımlar, yollar yok?")

Şu an `sokakKur` yolları tek renk düz şerit olarak, ışıktan etkilenmeyen `MeshBasicMaterial` ile çiziyor;
kaldırım hiç yok.

- **Kaldırım:** araç yollarının (`primary`, `secondary`, `tertiary`, `residential`, `unclassified`,
  `living_street`...) iki yanında bordürle yükseltilmiş kaldırım (yükseklik 0,12-0,15 m; ana caddede
  2-3 m, sokakta 0,8-1,5 m geniş). Bordür taşı açık gri, kaldırım karo/andezit plak dokulu.
- **Yaya sokakları** (`pedestrian`, `footway`, `steps`): Galata'nın parke/arnavut kaldırımı taş döşemesi,
  kaldırımsız, bina dibine kadar. `steps` gerçekten basamaklı olsun.
- **Araç yolu:** ana caddede asfalt (yamalı, hafif ıslak parlaklıkta), orta ve kenar şerit çizgileri,
  kavşaklarda yaya geçidi çizgileri, rögar kapakları; dar sokaklarda parke taşı ya da aşınmış asfalt.
- **Bina ile yol arası boşluk:** yol şeridi ile bina izi arasında çıplak arazi kalmasın; kaldırım ya da
  taş döşemeyle bina dibine kadar doldur (arazi yüzeyine şehir zemini dokusu da olur).
- **Malzeme ışık alsın:** `MeshStandardMaterial` ya da mevcut cephe shader'ındaki sokak lambası
  katkısıyla; lamba altında zeminde sıcak ışık havuzu, araç farının önünde yol aydınlansın.
- Kavşaklarda şeritlerin üst üste binip titremesini (z-fighting) önle: kot farkı ya da `polygonOffset`.
- Sokak mobilyası, örneklemeli: lamba direkleri daha düzenli aralıkla (25-35 m), park etmiş araçlar
  kaldırım kenarına paralel, yer yer çöp konteyneri, baba (bollard), ağaç.

## 2. Alacakaranlık ışığı

Şehir gündüz gibi aydınlık, kule ise gece projektörüyle yanıyor; tutarsız. Sahnenin saati: gün batımından
15-20 dakika sonra.

- Bina cepheleri ve çatılar yalnız loş gök ışığı alsın (serin, düşük); doğrudan güneş yok. Cephe
  parlaklığını belirgin düşür: T=1 ve T=28'de binalar orta-koyu, pencere ve lamba ışıkları onlardan açıkça
  parlak okunmalı. Kule projektörü karedeki en parlak sıcak alan olarak kalsın.
- Sokak yarıkları sıcak sodyum ışığıyla dolsun; cephe dipleri lambadan sıcak ışık alsın, yukarı doğru sönsün.
- Pencereler: yanma oranı yüzde 20-30'a çıkabilir (alacakaranlık), sıcak/nötr/soğuk karışık, parlaklık
  farklı; dükkân vitrinleri zemin katta sıcak ve parlak.
- Film ve önizleme pozlaması birbirini tutsun; `src/film.js` ve `src/post.js`'e dokunma, ışığı sahnede düzelt.

## 3. Cepheler ve çatılar

- Sarı/krem boyalı düz kutu görünümü kalksın. Doygunluğu düşür; palet kirli beyaz, gri sıva, bej, soluk
  hardal, soluk kiremit, çıplak beton, yer yer koyu taş (Galata'nın eski hanları).
- Gerçek doku: `referans/ara-sokak.jpg` ve `referans/kopru-eminonu.jpg` (Pexels) içinden sıva, taş duvar,
  pencere ve kepenk parçaları kesip döşenebilir doku/atlas türet (`doku/` altına, üreten betikle;
  ortamda `python3` + PIL ya da `ffmpeg`/`sips` var mı diye bir kez bak). Olmazsa yordamsal, ama çok
  ölçekli: büyük leke, orta akıntı, ince pürüz.
- Pencere deseni her binada aynı ızgara olmasın: bina başına kat yüksekliği, pencere aralığı, pencere
  biçimi (dik dikdörtgen, kemerli, geniş) değişsin; pervaz ve denizlik gölge atsın; bazı pencerede
  kepenk/perde/klima. Cumba ve demir balkonlar rota yakınındaki binalarda gerçek geometri.
- Sağır yan duvarlar penceresiz, lekeli.
- Çatılar: büyük boş gri düzlemler kalmasın. Teraslarda parapet, su deposu, klima, anten, çekme kat,
  güneş paneli, çatı kaplaması derzleri ve su birikintisi lekesi; yoğunluğu artır. Kiremit çatılar solmuş
  ve lekeli, tek ton parlak kırmızı değil.

## Kurallar

- Dokunma: `kitaplik/galata-kulesi/`, `src/rota.js`, `src/film.js`, `src/post.js`, `motor.js`, `index.html`.
- `Math.random` yok, `tohumlu()`. GLSL parçaları satır sonuyla bitsin.
- Çizim çağrısı 150'yi, üçgen 3,5 milyonu geçmesin (şu an yaklaşık 2,8 milyon). Örnekleme ve birleştirme kullan.
- Tarayıcı ya da sunucu açma, `npm` çalıştırma. `node --check` ve `node kontrol.mjs` yeter.
- Bitince 10 satırı geçmeyen özet: üç maddede ne yapıldı, ne kaldı.
