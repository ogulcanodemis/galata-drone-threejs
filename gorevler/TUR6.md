# TUR 6: çizgi film görünümünü kırmak

Kullanıcının hükmü: "Yeteri kadar gerçekçi bir yan göremedim, hâlâ çok çizgi film gibi." Tur 5 film kipini
onardı ama görünümü değiştirmedi. Bu tur ince ayar turu değil: aşağıdaki kusurların her biri karede
gözle görülür biçimde kapanmalı. Rota, süre (32 sn), tek saat, `?t=` ve `?kalite=film` sözleşmesi aynen
kalır. Teslim kare kare render edilen video; gerçek zaman şartı yok, film kipinde kare başına birkaç saniye
kabul. Önizleme kipi çalışır kalsın ama kalite kararlarını film kipine göre ver.

Ekli dört görsel "sol gerçek fotoğraf | sağ bizim film karemiz":
`ekran/kiyas5/dis.jpg` (T=8), `ic.jpg` (T=16), `maket.jpg` (T=12), `balkon.jpg` (T=24).
Tarayıcı ya da sunucu açmaya çalışma; kareleri ben alıp sana geri vereceğim.

## Neden çizgi film duruyor (teşhis)

1. Her yüzey temiz, tek ton ve kusursuz düzgün. Gerçekte hiçbir yüzey öyle değil.
2. Geometri tekrar ediyor: aynı taş bloğu, aynı kutu bina, aynı pencere ızgarası.
3. Renkler doygun ve düz (kiremit kırmızısı, kemer içi kırmızı, mavi dürbün, mor gök).
4. Işık her yere eşit yayılıyor; gerçek fotoğrafta sert düşüş, derin gölge ve patlayan sıcak alan var.
5. Çizgisel, sürülmüş bulutlar ve suda görünen kare döşeme deseni doğrudan "çizim" okunuyor.

## A. Kule dışı (`dis.jpg`)

- Taş örgü düzenli tuğla ızgarası gibi. Gerçek: farklı boyda kaba yonu ve moloz taş, sıra yükseklikleri
  değişken, bazı taşlar içeri kaçık ya da kırık köşeli, derz kalınlığı değişken, yer yer harç yaması.
  Blok başına ton, pürüz ve yükseklik farkı; yer değiştirme (displacement) ya da gerçek geometriyle
  siluet kenarında da girinti çıkıntı görünsün. Kule kenar çizgisi cetvelle çizilmiş gibi olmasın.
- Kir ve yaş: korniş altlarında aşağı akan koyu yağmur izleri, konsol altlarında is, üst sıralarda
  açık kireç lekeleri, alt sıralarda koyulaşma. Derinlik ve yukarı bakan yüzeye göre dağıt.
- Kemer içleri: doygun kırmızı değil; fotoğraftaki gibi koyu, isli tuğla, projektörle turuncuya dönüyor.
- Korniş ve balkon altı: fotoğrafta tek parça pürüzsüz bant yok; konsol taşları, yağmur oluğu, borular,
  kablo ve projektör armatürleri var. Ekle.
- Külah: kurşun levhalar tek tek; ek yerlerinde bindirme, levhalarda hafif göçük, patina ve akıntı izi.
- Balkon korkuluğu: siyah dövme demir, kıvrımlı S motifleri, üstte ince küpeşte, taş babalar ve üstlerinde
  taş küreler (`balkon.jpg` sol). Şu anki düz kahverengi çubuk kalksın. Balkon zemini ahşap kalas.
- Balkonda 6-10 insan silueti (fotoğrafta var; ölçek ve gerçeklik hissi verir). Düşük ayrıntı yeter,
  karanlıkta siluet olarak okunacaklar; rotaya 0,5 m'den yakın olmasınlar.
- Işık: projektör aşağıdan yukarı, sıcak (yaklaşık 2200 K), yüzeyde patlayan bölge ve hızlı düşüş;
  projektör görmeyen taraf neredeyse siyah-mavi. Şu an her taş eşit aydınlık. Pencerelerden görünen iç
  mekân soğuk beyaz değil, ılık ve loş olsun.

## B. Gök ve hava

- Sürülmüş çizgi bulutların hepsini kaldır. Hedef fotoğraftaki gibi neredeyse bulutsuz, ufka doğru
  sıcak, tepeye doğru gri-mavi yumuşak geçiş; mor doygunluğu belirgin düşür. Bulut istersen ufka yakın,
  ince, yumuşak kenarlı, hacim hissi olan birkaç bant.
- Şehir üstünde mesafeyle artan pus; uzak semtler göğe karışsın.

## C. Şehir (`balkon.jpg`)

- Binalar aynı kutunun kopyası, çatılar tek kırmızı, pencereler düzenli ızgarada yanıyor. Gerçek: kat
  sayısı 3-8 arası, cephe genişliği değişken, çoğu çatı gri beton teras (su deposu, klima, çanak anten,
  çamaşır teli, asansör kulesi), bir kısmı solmuş kiremit (turuncu-kahve, lekeli, doygun kırmızı değil),
  arada ağaç tepeleri, dar sokak yarıkları, cami kubbeleri küçük ve yerinde.
- Yanan pencereler: oran düşük (yaklaşık yüzde 15-25), renk sıcaklığı karışık (sıcak, nötr, soğuk
  floresan), parlaklık farklı, bazı pencerede perde. Sokak lambaları ve araç farları sokak yarıklarında.
- Karşı kıyıdaki camiler fazla büyük ve koyu tek parça. Ölçeği fotoğrafa göre küçült, pusun içine al,
  kubbe ve minarelere ışık ver.
- Su: karede görünen kare/ızgara döşeme deseni tamamen gitsin. Küçük rüzgâr dalgası, gökten yansıma,
  kıyı ve köprü ışıklarının uzayan yansımaları, vapur dümen suyu.
- Yakın 30 bina için yaptığın cephe ayrıntısını rota boyunca yakından geçilen bütün binalara yay.

## D. İç mekân (`ic.jpg`, `maket.jpg`)

- Zemin: koyu ve bloklu duruyor. Gerçek: açık meşe balıksırtı, lata boyu yaklaşık 60 cm, latalar arası
  ton farkı, mat cila, pencere ışığını ve spotları yumuşak yansıtıyor. Süpürgelik var.
- Duvar ve tonoz: düz beyaz değil. Kırık beyaz sıva, hafif dalgalı; tavandaki raylı spotların duvarda
  bıraktığı sıcak ışık havuzları ve aralarındaki gölge (fotoğraftaki tarak deseni). Nişlerin içi daha
  koyu, pencereye yakın yerde dışarının rengi. Dolaylı ışık zeminden duvara sıcak sıçrasın.
- Tavan: çelik gergi çubukları, ortada halka, siyah spot rayı ve armatürler (`maket.jpg` sol üst).
- Nişler: gerçekte nişler derin ve yerden başlıyor, pencere nişin dibinde ve nişten küçük. Bizde pencere
  duvarı kaplıyor. Oranları fotoğrafa göre düzelt.
- Dürbünler: mavi çizgi film dürbünü kalksın. Gerçek: paslanmaz çelik silindir ayak, üstünde yatay tek
  gövdeli çelik dürbün, zeminde çelik taban plakası.
- Maket: küp yığını gibi. Gerçek: açık bej, çok ince ayrıntılı topoğrafik şehir maketi; binalar çok küçük
  ve sık, su koyu parlak yüzey, üstünde şeffaf akrilik paneller (dik, aralıklı, kenarları ışık tutuyor),
  koyu antrasit gövde, yanında siyah dokunmatik ekran kürsüleri.
- Bank: açık renk ahşap, kavisli, fotoğraftaki gibi.
- Duvardaki turkuaz çizimli ekranlar çizgi film okunuyor; kaldır ya da koyu, sade bilgi ekranına çevir.
- Sarmal merdiven: antrasit çelik, dolu sac yan yüz, ince dikmeler; yüzeyde hafif yansıma.

## E. Görüntü

- Renk: doygunluğu genel olarak düşür; gölgelerde mor yerine nötr-soğuk. Fotoğraf makinesi tepkisi:
  parlak alanda yumuşak sıkışma, siyahlar gerçekten koyu.
- İnce film greni, çok hafif renk sapması, köşelerde hafif kararma kalsın; aşırıya kaçma.
- Kenar yumuşatma yeterli olsun: ince korkuluk ve derzlerde titreme olmasın (film kipinde alt kare ya da
  süper örnekleme).

## Doku kaynağı

Fotoğraf dokusu için `referans/` içindeki Pexels fotoğraflarından (`hedef.png`, `uzak.jpg`, `ara-sokak.jpg`,
`kopru-eminonu.jpg`, `kule-5.jpg`) küçük yüzey parçaları kesip döşenebilir doku ve ayrıntı haritası
türetebilirsin (ortamda python/ffmpeg/node varsa; proje içinde `doku/` altına yaz, üreten betiği de koy).
Google Street View ekran görüntüleri ve `istock-kule.jpg` yalnız bakmak için; doku kaynağı yapma.
Araç yoksa yordamsal devam et, ama çok oktavlı, ölçek karışık ve tekrar etmeyen biçimde. Ağdan indirme yok.

## Kurallar

- Shader'a eklediğin her GLSL parçası satır sonuyla bitsin (tur 4'te derleme bu yüzden kırıldı).
- Film ve önizleme pozlaması aynı kalsın; `?nopost=1` ile kare yine okunmalı.
- `Math.random` yok, `tohumlu()`. Rota açıklığı 0,5 m altına inmesin; `kontrol.mjs` geçsin.
- `NOTLAR.md`'ye bu turda ne değişti, kullanılan doku kaynakları ve bilinen kusurları yaz.
- Bitince `codex-son` özetinde: hangi maddeyi nasıl kapattın, hangisini kapatamadın ve neden.
