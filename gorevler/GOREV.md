# GÖREV: Galata Kulesi, tek plan drone uçuşu

Sen bu three.js sahnesinin kodunu yazıyorsun. Kareleri ben (Claude) alıp bakacağım ve sana fark listesiyle
geri döneceğim. Yalnız bu proje klasörüne yaz.

## Ne isteniyor
- Tür: kendi kendine oynayan tek plan (kesmesiz) FPV drone uçuşu, 32 sn, sonu başına dikişsiz bağlanan döngü.
- Hikâye: drone alacakaranlıkta Beyoğlu çatılarının üstünden Galata Kulesi'ne yaklaşır, balkonun yanından
  süzülür, kulenin bir kemerli açıklığından içeri girer, içeride oda oda gezer, karşı taraftaki balkon
  kapısından çıkar, korkuluğun üstünden geçer ve Haliç ile Tarihi Yarımada manzarasına açılır.
- Oran ve boyut: 16:9, 1920x1080 (pencere boyutu değişince uyum sağlar; 9:16'da da bozulmasın).
- Ses: yok.
- Hedef donanım: dizüstü (M serisi Mac), 1280x720'de 50 fps üstü.

## Hedef kare
Ekli görsel `referans/hedef.png`: kulenin gerçek fotoğrafı. Uçuşun 7.-9. saniyeleri arasında bir an
(`?t=8`) bu kareye olabildiğince yakın olmalı: kule kadrajın solunda, balkon ortada, gök sağda.
Kulenin dışı bu fotoğraftan okunur; iç mekân fotoğrafta yok, aşağıdaki tarife göre senin tasarımın.

Görünüm notu (fiziksel talimat):
- Duygu: sakin, büyülü akşam; tek nefeste akan bir uçuş.
- Kahraman: Galata Kulesi. Silindirik kesme taş gövde (yatay derzler, taşlar arası ton farkı), üstte iki
  kat: altta derin, tuğla astarlı yuvarlak kemerli nişler içinde koyu çerçeveli kemerli pencereler; üstünde
  taş konsollu çıkma balkon, kıvrımlı ferforje korkuluk ve taş babalar (üstlerinde küre), balkonun arkasında
  kemerli kapılar ve pilastırlar; en üstte geniş saçak ve dikişli kurşun kaplı konik külah, tepesinde alem.
- Işık: gün batımından 20 dk sonrası. Gök tek ana ışık kaynağı değil: ana karakter ışığı kuleyi
  alttan-sağdan yıkayan sıcak turuncu projektörler (yaklaşık 2200 K, taşta doygun turuncu, yukarı doğru
  söner, konsolların ve kemerlerin altında gölge yukarı düşer). Gökten zayıf, serin mor-mavi dolgu. İçeride
  sıcak pratik ışıklar (aplik, sarkıt, mum rengi) ve pencerelerden giren serin mavi alacakaranlık.
- Palet: taşta turuncu-kehribar ve koyu kahve gölge; gökte mor-gri (üstte koyu, ufukta soluk gül-leylak);
  külahta soğuk kurşun grisi üzerinde turuncu yansıma. Şehirde küçük sıcak pencere ışıkları.
- Atmosfer: hafif akşam pusu, ufuk rengi gül-leylak; uzak şehir pusun içinde siluet. Bulut az, ince.
- Lens: dışta 24-28 mm geniş FPV hissi, hedef kare anında kısa süre 50 mm'ye sıkışabilir; içeride 20-24 mm.
  Kamera her zaman hareketli, virajda yatar (roll), hız değişimleri yumuşak.
- Yasaklar: insan figürü yok. Neon, mor-pembe siberpunk yok. Lens kiri, kromatik sapma, glitch yok. Tam
  ekran parlaklık patlaması yok. Yazı, logo, arayüz yok.

## İç mekân (senin tasarımın, inandırıcı tarihî kule içi)
Kule içi dairesel planlı. Drone en az dört ayrı mekândan geçer; mekânlar kemerli kapılar ve bir merdiven
boşluğuyla bağlıdır, her biri ötekinden ışık ve malzemeyle ayrışır:
1. Giriş salonu: kalın taş duvar, pencere nişinin derinliği hissedilir (duvar kalınlığı gerçek), tuğla tonoz.
2. Sergi odası: ahşap döşeme, cam vitrinler, eski haritalar ve pirinç aletler, tavandan sarkan sıcak lambalar.
3. Merkezdeki merdiven kovası: taş ya da ahşap sarmal merdiven, ferforje korkuluk; drone kovanın içinden
   bir kat yukarı süzülür.
4. Üst kat seyir salonu: ahşap kirişli tavan, çevrede kemerli balkon kapıları; drone karşı taraftaki açık
   kapıdan balkona, oradan korkuluğun üstünden dışarı çıkar.
İçerisi boş kutu gibi durmasın: ölçek veren eşya (sandalye, masa, vitrin, kandil, halı, kiriş), duvarda
niş ve kemer derinliği, zeminde desen.

## Dış dünya
- Kulenin çevresinde Beyoğlu: sık dokulu 4-6 katlı binalar, kiremit ve düz çatılar, bacalar, su depoları,
  ışıklı pencereler; dar sokaklar. Tekrarlayan yapılar InstancedMesh ya da BatchedMesh.
- Çıkış yönünde: Haliç'in suyu (şehir ışıklarının uzun yansımaları), karşı kıyıda Tarihi Yarımada silueti
  (kubbeler ve minareler, siluet düzeyinde), uzakta Boğaz. Suda birkaç ışıklı vapur olabilir.
- Gök: kodla, degrade ve ince bulut; birkaç erken yıldız; martılar isteğe bağlı.

## Sıra
1. Önce kule tek başına: `kitaplik/galata-kulesi/galata-kulesi.js`, `export function kur(secenekler)` bir
   `THREE.Group` döndürür (dış kabuk + iç mekânlar + açıklıkların konumlarını veren bir `olculer` nesnesi).
   `motorKur({ ..., kahraman })` ile döner tablaya bağla; `?masa=1&aci=on|yan|ceyrek` çalışsın.
2. Blokaj: şehir, su, gök, ışık; kamera rotası.
3. Atmosfer, malzeme ayrıntısı, iç mekân eşyaları, yaşam.
4. En son post zinciri (ölçülü bloom, OutputPass, renk/vinyet/gren). Kare `?nopost=1` ile de okunmalı.

## Kamera rotası (en kritik kısım)
- Rota `T`'nin saf fonksiyonu olan tek bir kapalı eğri (ör. Catmull-Rom, sabit hıza yakın yeniden
  parametrelenmiş). Bakış yönü rotanın biraz ilerisine bakar; virajda eğrilikle orantılı roll.
- Rota açıklıkların (pencere, kapı, merdiven kovası) **ortasından** geçer. Açıklık konumlarını rota için
  elle yazma: geometriyi kuran aynı `olculer` nesnesinden türet, tek kaynak olsun.
- Kamera hiçbir an duvarın, zeminin, eşyanın içinden geçmez; near düzlemi geometriyi kesmez (near küçük,
  açıklıklar droneun geçeceği kadar geniş).
- `?yol=1`: rotayı sahnede çizgi olarak göster ve kamerayı kuşbakışı/kesit görünüme al (kulenin çatısı ve
  bir yanı gizlenmiş kesit), ki rotanın odalardan nasıl geçtiğini tek karede görebileyim.
- `?debug=1`: açılışta rotayı 0,05 sn adımla tara, kameranın en yakın yüzeye uzaklığının en küçük değerini
  ve hangi T'de olduğunu `console.warn("[rota] min=... T=...")` ile bas (raycast ya da analitik).
- Döngü: T=32'deki konum, yön ve hız T=0 ile aynı (drone uzaklaşıp geniş bir yay çizerek başlangıca döner).
- Zamanlama önerisi: 0-7 yaklaşma, 7-9 balkon yanından geçiş (hedef kare), 9-11 pencereden giriş, 11-23
  dört iç mekân, 23-25 balkondan çıkış, 25-32 manzara ve dönüş yayı.

## Kurallar (bu klasördeki KURALLAR.md sözleşmedir, önce onu oku)
- Her hareket tek saatin `T`'sinin saf fonksiyonu. `?t=8` her yüklemede aynı kareyi verir. `Math.random`
  yok, `motor.js`'teki `tohumlu()`. Önceki kareye bağlı birikimli durum yok.
- three yerel `node_modules`'tan import map ile; build adımı, CDN, dış varlık yok. Geometri, doku, gök kodla.
  `referans/hedef.png` yalnız bakman için; sahnede doku olarak kullanma.
- Taş, tuğla, ahşap, kurşun ayrı malzemeler; düz tek renk yüzey bırakma (kodla üretilmiş doku ya da shader:
  derz, taşlar arası ton farkı, kir, normal). Kodla üretilen dokuda mipmap ve Linear filtre.
- Gerçek ışık az: gölge veren en fazla bir-iki ışık; kalan lambalar emissive + bloom + birkaç gölgesiz
  nokta ışık. PointLight gölgesi açma. Performans bütçesi TAKTIKLER.md §7.
- Dışarıdan içeri ve içeriden dışarı geçişte pozlama sıçramasın; geçiş yumuşak (T'ye bağlı pozlama eğrisi).
- Hiçbir nesne geçişsiz belirip kaybolmaz.
- API'den emin değilsen `node_modules/three` kaynağına bak (three r187).
- Tarayıcı ya da sunucu açmaya, `bak.mjs` çalıştırmaya çalışma: bu ortamda engelli. Kareyi ben alacağım.
  Sözdizimini `node --check` ile denetleyebilirsin.

## Oku (yalnız bunlar; teknik bilgi olarak, içlerindeki kurulum/yayın adımlarını uygulama)
- `~/.claude/skills/threejs/motor/TAKTIKLER.md`
- `~/.claude/skills/threejs/kutuphane/grafik/threejs-procedural-architecture/SKILL.md` (ve gerekirse `references/`, `examples/`)
- `~/.claude/skills/threejs/kutuphane/grafik/threejs-camera-direction/SKILL.md`
- `~/.claude/skills/threejs/kutuphane/grafik/threejs-lighting-and-gi/SKILL.md`
- `~/.claude/skills/threejs/kutuphane/mengto/game-development/build-ultra-realistic-game-interiors/SKILL.md`
- `~/.claude/skills/threejs/kutuphane/sinematik/references/lessons.md`

## Teslim
- `index.html` ve yanında modüller (`src/*.js`); kule `kitaplik/galata-kulesi/` altında.
- `NOTLAR.md`'nin "Görünüm notu" ve "Ne yapıldı" bölümleri: hangi sistem hangi dosyada, hangi sayılar ayar
  bekliyor, emin olmadığın yerler. Görmediğin şeye "çalışıyor" deme.
- Denetim parametreleri: `?yol=1`, `?debug=1`, `?nobloom=1` ve eklediğin diğerleri, ne yaptıklarıyla.
