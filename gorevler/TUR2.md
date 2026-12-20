# TUR 2: gerçeğe oturtma

İlk tur iyi bir temel: hava, palet, rota altyapısı, `?yol=1`, `?debug=1` çalışıyor (ok, 60 fps, 45 çizim
çağrısı). Kullanıcı bu arada kulenin gerçek fotoğraflarını verdi; bu turun işi sahneyi onlara oturtmak.

Ekli görseller: `referans/hedef.png` (hedef kare), `referans/istock-kule.jpg` (kulenin tamamı),
`referans/ic-1-merdiven-maket.png`, `referans/ic-2-nisler-durbun.png`, `referans/ic-3-pencere-nisi.png`
(GERÇEK iç mekân), `referans/balkon-2-galata-koprusu.png` (balkon ve manzara), `ekran/tur1/sayfa.jpg`
(bizim 9 karemiz: T=1,4,8 / 10,13,17 / 21,24,28), `ekran/tur1/T008.00.png` (bizim hedef karemiz).
Klasörde daha fazlası var: `referans/REFERANSLAR.md` hangi dosyadan ne alınacağını söylüyor; oku ve
gerekenlere bak (özellikle `balkon-1`, `balkon-3`, `kule-5`, `kopru-eminonu`).

## Referansla farklar (önem sırasıyla)
1. **İç mekân tamamen yanlış dünya.** Bizde tuğla tonoz, kaba taş duvar, antika vitrinler, kandiller var.
   Gerçekte modern bir müze katı: beyaz-kırık beyaz sıvalı dairesel duvar; duvar çok kalın, her pencere
   1,5-2 m derinliğinde kemerli bir niş tünelinin ucunda; pencereler koyu antrasit çerçeveli, üstte
   yelpaze (güneş ışını) bölmeli; zemin balıksırtı meşe parke, merkezden çevreye radyal ince şeritlerle
   dilimlenmiş; meşe süpürgelik; tavanda beyaz radyal kirişler ve siyah ray üstünde küçük spotlar; odanın
   bir yanında siyah çelik, dolu yan saclı, ince dikmeli sarmal merdiven; ortaya yakın, alçak siyah kaide
   üstünde dairesel şehir maketi, çevresi eğri cam levhalarla çevrili; kavisli açık renk ahşap banklar;
   pencerelere dönük paslanmaz dürbünler; siyah dokunmatik bilgi kürsüleri. İç mekânı (`ic.js`) bu
   görsellere göre baştan kur. Işık: spotlardan sıcak beyaz havuzlar + pencerelerden mor-mavi alacakaranlık;
   beyaz duvar bu iki rengi taşısın. Eski taş/tuğla iç mekân tamamen kalksın.
   Fotoğraflar tek katı gösteriyor; alt kat(lar)ı aynı dilde tasarla (beyaz sıva, parke, niş; ör. alt
   katta duvar boyunca ışıklı sergi panoları ve taş bırakılmış bir duvar parçası), en üst balkon katını
   da aynı dilde bir seyir salonu olarak.
2. **Rota iç mekânda gerçek plana otursun:** niş tünelinin içinden (açık pencere kanadından) giriş →
   maketin çevresinde yarım tur, maketin üstünden alçak geçiş → sarmal merdivenin göbeğinden/çevresinden
   yukarı → üst salon → karşı taraftaki açık balkon kapısı → korkuluktaki küreli babanın yanından dışarı.
   İç mekân süresi en az 12 sn; drone içeride yavaşlasın (dıştaki hızın yaklaşık üçte biri).
3. **Kulenin üst yapısı.** `istock-kule.jpg` ve `hedef.png`'ye bak: külah bizde simsiyah, fazla geniş ve
   düz. Gerçekte dikişli kurşun kaplama, soğuk gri; alt kısmı projektörden turuncu yansıma alıyor;
   saçak geniş ve profilli; tepede altın alem. Balkonun arkasındaki kat ile alttaki büyük kemerli kat
   arasındaki oranları fotoğraftan yeniden çöz. Balkonu taşıyan profilli taş konsol kuşağı belirgin olsun.
4. **Taş.** T=8'de bütün gövde tek ton kırmızı-turuncu. Gerçekte taş açık bej kireçtaşı; doygun turuncu
   yalnız projektörün vurduğu sağ-alt yüzlerde, ışıktan uzak yüzler soluk bej-gri kalıyor (sol taraf).
   Taş sıraları daha ince ve düzenli (kesme taş, ince derz), taşlar arası hafif ton farkı; büyük kemerli
   nişlerin içi tuğla örgü. Projektörler yerde ayrı kaynaklar gibi dursun: ışık aşağıdan yukarı sönsün.
5. **Balkon.** `balkon-*.png`: zemin ahşap deck (kaplama tahtaları), taş babalar kare kaideli ve üstünde
   yivli taş küre, kıvrımlı ferforje korkuluk, üstünde ikinci bir düz küpeşte ve dışa kavisli demirlerle
   ince tel ağ.
6. **Ufuk ve şehir.** Arkadaki dağ gibi tepeler kalksın; İstanbul alçak, yumuşak sırtlı. Haliç üstünde
   Galata Köprüsü (alçak, düz, kemer altları ışıklı; `kopru-eminonu.jpg`) ve daha içeride iki pilonlu askılı
   metro köprüsü olsun. Tarihi Yarımada sırtında Süleymaniye (büyük kubbe + 4 minare) okunur olsun.
   Beyoğlu binaları tek tip küçük ev gibi: 4-7 katlı bitişik nizam apartmanlar, düzenli pencere
   ızgarası olan cepheler, kiremit ve düz çatı karışık, çatı katı eklentileri, klima/anten/su deposu;
   kulenin dibinde küçük bir meydan ve dar sokaklar.

## Dokunma
- Gök, genel palet ve pus (dağlar hariç), suyun ışık yansımaları, vapur, rota altyapısı ve denetim kipleri.
- 60 fps ve düşük çizim çağrısı; yeni ayrıntı InstancedMesh/BatchedMesh/merge ile gelsin.
- Tek saat, `tohumlu()`, dış varlık yok kuralları.

## Teslim
Aynı dosyalar. `NOTLAR.md` tur tablosuna bir satır: ne değişti, hangi sayı ayar bekliyor. `?debug=1`
rota mesafesi 0,35 m'nin altına inmesin. Tarayıcı/sunucu açmaya çalışma; kareleri ben alacağım.
