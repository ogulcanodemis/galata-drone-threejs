# TUR 12: açılış sokağının yüzeyleri ve hatalar

Tur 11'in devamı; aynı kurallar (tarayıcı açma; `tohumlu()`; GLSL parçaları satır sonuyla bitsin;
`src/film.js`, `src/post.js`, `motor.js`'e dokunma). Token bütçesi dar: yalnız aşağıdaki maddeler.

Ekli `ekran/tur11/sayfa.jpg`: tur 11 kareleri (T=0,5 · 2 · 4 · 6 · 8 · 29). `referans/ara-sokak.jpg`: hedef.

Kurgu tuttu (dar yokuş sokak, sonunda kule, tabelalar, insanlar, ampuller). Tutmayan: **yüzeyler düz
boyalı, çizgi film gibi.** Bu tur yalnız yüzey ve hata turu; yeni nesne türü ekleme.

## 1. Cepheler (en büyük kusur)

Şu an: düz turuncu boya + düz gri pervaz. Fotoğrafta: yaşlı sıva ve kesme taş, her bina farklı.

- Turuncu tek rengi kaldır. Sokak boyunca bina bina değişen palet: kirli krem, gri sıva, soluk aşı boyası,
  soluk hardal, çıplak kesme taş (Galata'nın 19. yüzyıl apartmanları), bir iki tuğla cephe. Doygunluk düşük.
- Gerçek doku: `referans/ara-sokak.jpg` ve `referans/kopru-eminonu.jpg` içinden sıva, taş, ahşap kapı,
  kepenk parçaları kes (tur 9'da kurduğun `doku/` hattı); albedo + ondan türetilmiş yükseklik/normal ve
  pürüz haritası. Yakın planda çözünürlük yetmeli (metre başına en az 256 piksel; ayrıntı haritasıyla karıştır).
- Yaş ve kir: pencere altlarından akan koyu izler, saçak altı is, zemin kotunda sıçrama kiri ve rutubet,
  dökülmüş sıva altından görünen tuğla, çatlaklar, eski afiş/etiket izleri, yağmur borusu pası.
- Mimari kabartı: kat silmeleri, pencere söveleri ve kilit taşları, konsollu balkonlar, pilastrlar;
  bunlar ışıkta gölge atsın (şu an düz şerit gibi).
- Işık cepheye düşsün: vitrin ve fenerlerden yukarı doğru sönen sıcak ışık, üst katlarda serin gök dolgusu,
  girintilerde ortam kararması. Cepheler şu an kendiliğinden parlıyor gibi; düz emissive/unlit hissi gitsin.
- Camlar: karanlık pencerelerde gök ve karşı cephe yansıması; ışıklı pencerelerde perde ve iç derinlik hissi.

## 2. Zemin

- Arnavut kaldırımı gerçek kabartıyla: tek tek granit küp taşlar (yaklaşık 9-11 cm), yelpaze ya da sıra
  dizilimi, derzler koyu, taş üstleri aşınmış ve hafif parlak; yer yer su birikintisi ve ıslak yansıma
  (vitrin ve ampul ışıkları taşta uzasın). Ortada su oluğu, kenarda bordür, rögar kapağı.
- Uzaktan desen titremesi olmasın (mip/filtre).

## 3. İnsanlar

- Düz renkli yüzsüz figürler oyuncak gibi. Daha gerçek orantı ve siluet: omuz, bel, diz, ayak; saç, ceket,
  pantolon, çanta ayrımı; kumaşta hafif gölgeleme; ten ve giysi tonları düşük doygunlukta, koyu ağırlıklı
  (akşam). Sahne ışığını alsınlar (vitrin önünde sıcak, arada karanlık), yere temas gölgesi bıraksınlar.
- Balkondaki insanlar T=8'de **bembeyaz parlıyor** (hata; büyük olasılıkla ışıksız/emissive malzeme ya da
  bloom). Koyu siluet olmalılar; projektör ışığını hafifçe alabilirler.

## 4. Kamera ve rota

- Sokakta kamera fazla hızlı ve fazla yukarı bakıyor, yatış (roll) çok. T=0 → 5,5: hız 4-6 m/sn (gerekirse
  sokağın daha kısa bir bölümünden geç), bakış ufka yakın, kule kadrajın üst yarısında, yatış en çok 4 derece.
  Göz hizasından biraz yüksek (2,2-3 m) kalsın ki zemin ve vitrinler kadrajda olsun.
- **Hız sıçraması:** özetinde "T=8 kadrajına yetişen dönüşte hız 109 m/sn" demiştin. Rotanın hiçbir
  yerinde hız 22 m/sn'yi, ivme 12 m/sn²'yi geçmesin; gerekirse zamanlamayı yeniden dağıt (T=8 hedef karesi
  ve T=8 → 26 iç mekân bölümü sabit kalsın). `kontrol.mjs`'e hız ve ivme üst sınırı denetimi ekle.

## 5. Minareler ve camiler

- Minareler düz beyaz silindir. Kesme taş gövde (taş sıraları, derz), kaide ve pabuç, mukarnaslı şerefe ve
  korkuluğu, petek, kurşun kaplı külah (levha ekleri), alem. Cami gövdesi ve kubbe: taş duvar, kurşun kubbe,
  kasnak pencereleri. Alacakaranlıkta hafif sıcak aydınlatma.

## 6. Balkon (kule)

Bu madde için `kitaplik/galata-kulesi/balkon.js`'e dokunabilirsin: T=24 karesinde kameranın önündeki taş
küre turuncu, dokusuz bir leke gibi ve korkuluk kaba. Küre ve baba: açık renk kireçtaşı, gözenekli doku,
projektörden hafif sıcak ışık (patlamasın). Korkuluk: ince siyah dövme demir, S kıvrımlar.

Bitince 10 satırı geçmeyen özet: madde madde ne yapıldı, ne kaldı, rota en yüksek hız ve ivme değeri.
