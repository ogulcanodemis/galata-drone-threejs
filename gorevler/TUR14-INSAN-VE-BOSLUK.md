# TUR 14: gerçekçi insanlar ve boş arsalar

Proje: three.js r187, Galata Kulesi çevresinde drone uçuşu (`KURALLAR.md`, `NOTLAR.md`). Token bütçesi dar:
yalnız aşağıdaki iki konuyla ilgili kodu oku ve değiştir, bitince dur. Tarayıcı ya da sunucu açma.

Ekli görseller: `varlik/insan-test.jpg` (yeni insan modelleri, three.js'te doğrulanmış) ve kullanıcının ekran
görüntüsü yerine geçen açıklama aşağıda.

## A. İnsanları gerçek modellerle değiştir

Kullanıcı: "İnsanlar çok kötü olmuş, insanları gerçekçi yapalım."

- `varlik/insan/` altında 12 iskeletli insan modeli var. **Önce `varlik/insan/OKU.md`'yi oku**: ölçek, yön,
  animasyon adları ve belirleyici zaman kuralı orada; hepsi three.js'te doğrulandı.
- Kodla üretilen bütün insan figürlerini (sokak, meydan, kafe, kule balkonu, uzak sokaklar) kaldır.
- Yerlerine bu modelleri koy:
  - **Açılış sokağı ve meydan (kamera yakın):** yürüyenler (kaldırım/sokak ekseninde, iki yöne, farklı hız ve faz),
    ayakta kuleye bakanlar ve telefonla fotoğraf çekenler (`cell_phone_textmessage`, `idle_look_around_01`),
    ikili-üçlü sohbet grupları (`gestic_talk_relaxed_01`, birbirine dönük), kafe masalarında oturanlar
    (sandalyeyle hizalı), simit arabası ve tramvay büfesi yanında duranlar, gişe kuyruğu.
  - **Kule balkonu:** korkuluk boyunca ayakta 6-8 kişi (manzaraya dönük). **İç salonda** 3-4 ziyaretçi
    (makete ve pencereye bakan), rotaya 0,8 m'den yakın olmasınlar.
  - Toplam yakın insan 60-90. Uzak sokaklardaki yüzlerce yaya için tam model kullanma: en çok 40 tanesini
    rota boyunca görünen sokaklara koy, gerisini kaldır (yukarıdan zaten görünmüyorlar).
- Çeşitlilik: 12 modeli dengeli dağıt, yan yana aynı model gelmesin; hafif boy farkı (0,94-1,06 ölçek).
- Performans: `SkeletonUtils.clone`; kameraya 60 m'den uzak olanların `mixer` güncellemesini atla
  (dondurulmuş poz), 150 m'den uzak olanları gizle. Yükleme bitmeden sahne "hazır" sinyali vermesin.
- Işık: insanlar sahne ışığını alsın (vitrin önünde sıcak, arada loş), yere temas gölgesi; malzemelerin
  `envMapIntensity` ve pozlaması çevreyle uyumlu olsun (parlamasınlar, kapkara da kalmasınlar).
- Çarpışma: insan konumları rota hattından en az 0,8 m; `kontrol.mjs`'e insan konumlarını da ekle.
- `NOTLAR.md`'ye kaynak satırı: "İnsan modelleri: Microsoft Rocketbox, MIT".

## B. Boş arsalar

Kullanıcı ekran görüntüsü gönderdi: balkondan çıkıştan sonraki bölümde, binaların arasında sokak lambalarıyla
aydınlanmış **koca bir boş arsa** var; gerçekte orası bina dolu.

- Neden 1 (kesin): `src/mahalle.js` yaklaşık 110-113. satırlar, rota hattının altındaki binaları alçaltıyor ve
  `h<3` olanı siliyor. Uçuş artık şehrin üstünden alçalarak döndüğü için bir ada dolusu bina silindi.
  **Bu kuralı kaldır:** bina silmek ve alçaltmak yok (tek istisna kule meydanı ve tur 13'te bilerek açılan
  alan). Çakışma varsa **rotayı yükselt ya da yana kaydır** (`src/rota.js`), binalar gerçek yüksekliğinde kalsın.
  Hız 22 m/sn, ivme 12 m/sn², açıklık 0,6 m sınırları korunur.
- Neden 2 (denetle): `veri/galata-osm.json`'da bina izi olmayan, ama yol, meydan, park ya da su da olmayan büyük
  boşluklar. Rotadan görülen bölgede 300 m²'den büyük böyle boşlukları bul ve komşu binalara benzeyen
  dolgu binalarıyla kapat (sokak hattına paralel, bitişik nizam, komşu yüksekliklerine yakın).
- Çıplak zemin kalmasın: bina olmayan her yer yol, kaldırım, meydan döşemesi, avlu ya da yeşil olsun.
- Özetinde sayı ver: kuraldan kurtulan (artık silinmeyen) bina sayısı, eklenen dolgu bina sayısı.

## Kurallar

- Dokunma: `src/film.js`, `src/post.js`, `motor.js`, kule iç mekân geometrisi.
- `Math.random` yok, `tohumlu()`. GLSL parçaları satır sonuyla bitsin; paylaşılan malzemeye `onBeforeCompile`
  sarmalayıcısını iki kez ekleme; `vertexColors` kapalı malzemede `color` kullanma.
- `node --check` ve `node kontrol.mjs` geçsin.
- Bitince 10 satırı geçmeyen özet: A ve B'de ne yapıldı, sayılar, ne kaldı, yeni toplam süre ve hedef karenin T'si.
