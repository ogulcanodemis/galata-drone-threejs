# TUR 5: film kipi önizlemeden kötü çıktı; onar

Ekli `ekran/tur4-teshis.jpg`: üst sıra T=8, alt sıra T=12. Sütunlar soldan sağa:
tur 3 | tur 4 önizleme | tur 4 `?kalite=film` | tur 4 `?kalite=film&nopost=1`.

Not: `sekme.js`'te `ekranAO` dizgesinin sonunda satır sonu yoktu, ardına eklenen `#define` aynı satıra
düşüp shader'ı derletmiyordu; sonuna `\n` ekledim. Enjekte edilen her GLSL parçası satır sonuyla bitsin.

## Görülen
1. **Film kipi yıkanmış.** Önizlemede alacakaranlık koyu, projektör doygun turuncu, parke koyu meşe.
   Film kipinde aynı kare gündüz gibi: taş soluk şeftali, turuncu yok olmuş, gök açılmış, parke açık sarı,
   beyaz duvar düz. `nopost=1` ile de öyle, yani sorun post'ta değil: film kipinde ışık enerjisi fazla
   (eklenen dolaylı ışık/sonda/yansıma doğrudan ışığın üstüne biniyor) ve/veya pozlama çarpanı yüksek.
   **Kural: film kipi, önizlemeyle aynı pozlama ve aynı kontrastta olmalı; fark yalnız kalite olmalı**
   (yumuşak gölge, AO, sekme ışığı düşük seviyede, harita çözünürlüğü, alt kare). Ortalama parlaklık ve
   p1/p50/p99 önizlemeyle ±%8 içinde kalsın; bunu `?debug=1` satırına yazdır ki ölçebileyim. Dolaylı
   ışık toplamı doğrudan ışığın en çok ~%25'i; siyahlar siyah kalsın (AO ve temas gölgesi koyulaştırsın,
   açmasın).
2. **Bulanıklık aşırı.** T=12 ve T=16-20 film karelerinde bütün kare sürülmüş; maket ve pencereler okunmuyor.
   25 kare/sn 180° perdede içerideki hızda (birkaç m/sn) bu kadar iz olmaz; alan derinliği de fazla.
   Hareket izi ekran kenarında en çok ~12 px, merkezde 2-4 px olsun; alan derinliği yalnız kameraya 1,5 m'den
   yakın nesnelerde belirgin, odak kahramanda (maket, merdiven, korkuluk). T=8'de kule tamamen net.
3. **Taş dokusu film kipinde kayboldu** (T=8, 3. sütun: derzler silinmiş). Harita takımı, mip/anizotropi
   ve alt kare ortalaması ayrıntıyı eritmesin.
4. **Tur 3'ten kalan:** ön plandaki bina cepheleri hâlâ düz yüzey + düz pencere (T=1). Tur 4'te istenen
   girintili pencere, denizlik, saçak, balkon, klima, anten ayrıntısı en yakın 30 binada görünür olmalı.

## Dokunma
Önizleme kipinin görünümü (tur 3 seviyesi), rota, plan, palet.

## Teslim
Aynı dosyalar, `NOTLAR.md` tur satırı. Tarayıcı/sunucu açma.
