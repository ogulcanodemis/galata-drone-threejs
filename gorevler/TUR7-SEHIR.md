# TUR 7: yalnız şehir

Proje: three.js r187, Galata Kulesi çevresinde 32 sn'lik drone uçuşu. Sözleşme `KURALLAR.md`, durum
`NOTLAR.md`. Bu turda **yalnız şehir** düzeltilecek. Token bütçesi dar: geniş keşif yapma, yalnız
aşağıdaki dosyaları oku ve değiştir, bitince dur.

- Dokunabileceğin dosyalar: `src/sehir.js`, `src/mahalle.js`, `src/ufuk.js`, `src/yasam.js`, gerekirse yeni
  `src/sehir-*.js`. Gök bulutları ve su hangi dosyadaysa yalnız o bölüm.
- Dokunma: `kitaplik/galata-kulesi/` (kule, iç mekân, balkon), `src/rota.js`, `src/film.js`, `src/post.js`,
  `motor.js`, `index.html`. Dışa açık fonksiyon imzalarını değiştirme.
- Tarayıcı ya da sunucu açma, `npm` çalıştırma. Kareleri ben alırım. Yalnız `node --check` ile sözdizimi.

Ekli görsel `ekran/kiyas6-sehir.jpg`: üst sıra bizim kareler (T=1, T=24, T=28), alt sıra gerçek fotoğraflar
(balkondan Haliç, kule, balkondan Beyoğlu).

## Kusurlar (önem sırasıyla)

1. **Binalar aynı kutunun kopyası.** Hepsi benzer yükseklikte, düzgün dikdörtgen, dizili. Gerçek Beyoğlu:
   bitişik nizam, sıkışık, düzensiz parseller; kat sayısı 3-8 arası karışık; cephe genişliği 5-20 m;
   sokaklar dar ve eğri, ızgara değil; arazi kuleye doğru yükseliyor, kıyıya doğru iniyor.
2. **Çatılar tek tip doygun kırmızı kırma çatı.** Gerçekte çoğunluk düz gri/bej beton teras; üstünde su
   deposu, klima dış ünitesi, çanak anten, baca, asansör kulesi, çekme kat, korkuluk duvarı. Kiremit
   çatılar azınlık (yaklaşık üçte bir), solmuş turuncu-kahve, lekeli, binadan binaya ton farklı. Arada
   metal sac ve gri membran çatılar.
3. **Cepheler tek ton ve düz.** Gerçek: kirli beyaz, bej, gri, soluk sarı, soluk pembe karışık; cumba,
   balkon, saçak, kat silmesi; yağmur izi ve kir; zemin katta dükkân ışığı ve tente.
4. **Pencere ışıkları düzenli ızgarada ve çok.** Yanma oranı yüzde 15-25; sıcak, nötr ve soğuk floresan
   karışık; parlaklık farklı; bazı binalar tamamen karanlık. Sokak yarıklarında sokak lambası ışığı ve
   araç farı. Uzak semtlerde nokta ışık serpintisi.
5. **Karşı kıyı (tarihî yarımada):** camiler fazla büyük, koyu ve tek parça. Ölçeği küçült (fotoğrafta
   ufuk çizgisinde küçük kubbe ve ince minareler), pusun içine al, kubbe ve minarelere hafif ışık ver.
   Karşı kıyının binaları da aynı kutu; aynı çeşitliliği düşük ayrıntıyla uygula.
6. **Su:** yüzeyde kare/ızgara döşeme çizgileri görünüyor; tamamen kaldır. Küçük rüzgâr dalgası, gök
   yansıması, kıyı ve köprü ışıklarının uzayan yansımaları.
7. **Gök:** sürülmüş çizgi bulutların hepsini kaldır; mor doygunluğunu düşür. Ufka doğru sıcak, tepeye
   doğru gri-mavi yumuşak geçiş; istersen ufka yakın birkaç yumuşak kenarlı ince bant.
8. **Hava:** mesafeyle artan pus; uzak semtler ve tepeler göğe karışsın, tepeler koyu karton gibi durmasın.
9. Ağaç tepeleri: binalar arasında seyrek koyu yeşil kümeler (avlu, mezarlık, cami bahçesi).

## Kurallar

- `Math.random` yok, `tohumlu()`. Her şey `T`'nin saf fonksiyonu.
- Rota üstündeki ve yakınındaki binaların yerini rotaya girecek biçimde değiştirme (açıklık en az 0,5 m).
- Shader'a eklediğin her GLSL parçası satır sonuyla bitsin.
- Performans: örneklemeli çizim (instancing) kullan; teslim kare kare render, ama çizim çağrısı ve
  üçgen sayısı makul kalsın (şu an yaklaşık 500 bin üçgen; 2 milyona kadar kabul).
- Bitince 10 satırı geçmeyen özet: hangi maddeyi nasıl kapattın, hangisi kaldı.
