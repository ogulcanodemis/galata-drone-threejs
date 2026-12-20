# TUR 13: Galata Kulesi Meydanı'nı gerçeğine göre kur

Proje: three.js r187, Galata Kulesi çevresinde drone uçuşu (`KURALLAR.md`, `NOTLAR.md`). Şehir
`veri/galata-osm.json` izlerinden kurulu (`src/sehir*.js`, `src/mahalle.js`, `src/yasam.js`). Uçuş bir
sokaktan başlayıp kuleye yükseliyor (`src/rota.js`, tur 11-12).

Kullanıcı: "Galata meydanı panoramik alanını incele, buna göre yapalım; birçok alanını beğenmedim."
Meydanı sokak görüntülerinden inceledim; gözlemler **`referans/MEYDAN-GOZLEM.md`** içinde. **Önce onu oku;
bu turun ölçütü o dosya.** Ekli görsel `ekran/tur12/sayfa.jpg` şimdiki durum.

Token bütçesi dar: yalnız meydan ve açılış sokağıyla ilgili kodu oku ve değiştir, bitince dur.

## Şimdiki durumun gerçeğe aykırı yanları

1. **Kule meydanda serbest durmuyor:** açılış sokağının sonunda kulenin önünde koyu bir apartman bloğu var
   ve kule binaların arkasından çıkıyor. Gerçekte kulenin çevresi açık yaya meydanı.
2. **Meydan zemini yok:** gerçek zemin büyük gri-yeşil taş plaklar ve kuleyi çevreleyen kiremit kırmızısı
   şeritler; sokaklar yelpaze dizilimli küp taş.
3. **Kule gövdesi gündüz renginde turuncu tuğla gibi:** gerçek renk gri-bej moloz taş; turuncu yalnız
   projektör ışığından gelmeli. (Bu madde için `kitaplik/galata-kulesi/` içinde yalnız dış gövde taş
   malzemesinin albedo/renk değerlerine dokunabilirsin; geometriye ve iç mekâna dokunma.)
4. **Binalar tek tip koyu kutu:** gerçekte krem/bej/gri taş cepheli, söveli, balkonlu, cumbalı 19. yüzyıl
   apartmanları; aralarında kırmızı tuğla, yeşil cumbalı ev, sade gri blok.
5. **Dükkânlar tek tip raf vitrini ve dev tabela:** gerçekte kafe (koyu tente, dışarıda masalar), büfe
   (meyve tezgâhı), hediyelikçi (askıda kumaş), pub; tabelalar küçük.
6. **Ağaç ve yeşil yok:** meydanda büyük ağaçlar, parmaklıklı bahçe, sarmaşıklı duvar.
7. **Meydana özgü nesneler yok:** kırmızı simit arabası, kırmızı nostaljik tramvay biçimli büfe, yarım küre
   babalar, çift kollu sokak lambaları, bilet gişesi ve kuyruk.

## Yapılacak

- **Meydanı aç:** OSM verisinde kule izinin çevresindeki yaya alanını (yaklaşık 8-15 m; `pedestrian` alanlar
  ve kuleye bitişik boşluk) boş bırak. Kule ile açılış sokağı arasına giren, gerçekte olmayan blokları
  kaldır ya da OSM izine sadık kalarak düzelt (izi kuleye 6 m'den yakın olan binaları denetle).
- **Zemin:** meydanda plak döşeme + kırmızı halka ve ışınsal şeritler (kule merkezli); sokaklarda yelpaze
  dizilimli küp taş, granit bordür; yaya alanı sınırında yarım küre babalar. Akşam: hafif ıslak, lamba ve
  vitrin ışıkları yansısın.
- **Meydanı çevreleyen binalar (ilk sıra, kuleden görünen cepheler) kahraman kalitesinde:** gözlem
  dosyasındaki mimari (söve, alınlık, kat silmesi, konsollu balkon, balüstrat, cumba, panjur, klima, kablo).
  Palet açık: krem, bej, açık gri, bir kırmızı tuğla, bir yeşil cumbalı. Alacakaranlıkta loş ama renkleri
  okunur; alt katlar vitrin ve lambalardan sıcak.
- **Zemin katlar:** kafe (koyu kahve/bordo tente, dışarıda oturan insanlarla masalar), büfe (meyve
  tezgâhı), hediyelikçi (askıda kumaş ve lambalar), pub (koyu ahşap cephe). Tabelalar küçük: tente yazısı,
  küçük asma tabela, vitrin yazısı. Dev kutu tabelaları ve aynı raf desenli vitrinleri kaldır. Adlar yine
  uydurma ve genel; gerçek işletme adı ya da marka yok.
- **Ağaçlar ve yeşil:** meydanda 3-5 büyük ağaç (gövde, dallanma, yaprak kümeleri; akşam alttan lamba
  ışığı alır), genç ağaçlar, demir parmaklıklı bahçe ve taş kalıntılar, bir cephede sarmaşık.
- **Meydan nesneleri:** kırmızı simit arabası (camlı, tenteli), kırmızı tramvay biçimli büfe, çift kollu
  lambalar, çöp kutusu, elektrik panosu, kule girişinde gişe ve kısa ziyaretçi kuyruğu, güvercinler.
- **Kalabalık:** meydanda ayakta kuleye bakan ve fotoğraf çeken gruplar, kafede oturanlar. Mevcut insan
  modelini kullan (insanlar ayrı bir turda değişecek; bu turda insan modeline emek harcama).
- **Açılış sokağı:** Kule Çıkmazı ölçeğinde (yaklaşık 3-4 m), gözlem dosyasındaki ayrıntılarla; sokağın
  sonunda meydan açılsın ve kule bütün gövdesiyle görünsün.
- **Rota:** `?fizik=1` zamanlaması (47,6 sn) artık **varsayılan** olsun; 32 sn'lik sıçramalı kurgu kalksın
  ya da `?kisa=1` arkasına alınsın. Açılış: sokaktan meydana çıkış, meydanda kulenin çevresinde alçaktan
  yarım tur (ağaçlar, simit arabası, kafe kadrajdan geçsin), sonra yükselip hedef kareye. Hız 22 m/sn,
  ivme 12 m/sn² sınırları ve 0,6 m açıklık korunur; `kontrol.mjs` geçmeli. İç mekân bölümü aynen.

## Kurallar

- Dokunma: `src/film.js`, `src/post.js`, `motor.js`, kule iç mekânı ve geometrisi.
- `Math.random` yok, `tohumlu()`. GLSL parçaları satır sonuyla bitsin. Bir malzemeye `onBeforeCompile`
  sarmalayıcısını iki kez ekleme (tur 12'de paylaşılan malzemede aynı varying iki kez tanımlandı, derleme
  kırıldı); `vertexColors` kapalı malzemede `color` kullanma (tur 9'da kırıldı).
- Çizim çağrısı 180, üçgen 3,5 milyon sınırı. Tarayıcı ya da sunucu açma; `node --check` ve
  `node kontrol.mjs` yeter.
- Bitince 10 satırı geçmeyen özet: madde madde ne yapıldı, ne kaldı, yeni toplam süre ve hedef karenin
  yeni T değeri, meydanı gösteren iki `?kam=` örneği.
