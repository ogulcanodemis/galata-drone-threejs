# TUR 3: yakın plan kalitesi ve ışık

Tur 2 büyük adım: iç mekân artık gerçek müze katına benziyor, rota plana oturdu (ok, 60 fps, 48 çağrı,
en yakın 0,56 m). Külah, köprüler, balkon doğru yönde. Bu turun işi "oyun gibi" duran yerleri kapatmak.

Ekli: `referans/hedef.png`, `ekran/tur2/sayfa.jpg` (12 kare: T=1,4,8,10 / 12,14,16,18 / 20,22,24,28),
`ekran/tur2/T008.00.png`, `ekran/tur2/T012.00.png`, `ekran/tur2/T001.00.png`,
`referans/ic-1-merdiven-maket.png`.

## Farklar (önem sırasıyla)
1. **Hedef kare (T=8) ışığı fazla geri çekildi.** Tur 1'de her yer kırmızıydı; şimdi gövde düz gri-bej ve
   turuncu yalnız sağ kenarda küçük bir leke. `hedef.png`'de turuncu projektör ışığı karenin sağ yarısını
   baştan aşağı yıkıyor (kemerlerin sağ yüzleri, konsol kuşağı, balkon altı, üst duvar), sol üçte bir
   soluk bej-gri kalıyor ve geçiş yumuşak. Projektörleri güçlendir ve yay: kule çevresinde birkaç
   kaynak, biri bu kadrajın sağ-altında baskın. Uzaktan (T=1, T=4) kule şu an karanlık bir siluet;
   alacakaranlıkta ışıklandırılmış bir anıt gibi parlamalı (sahnenin en parlak, en sıcak nesnesi).
2. **Taş yakın planda düz.** T=8 ve T=10'da kesme taş sıraları okunmuyor. Sıra yüksekliği ~30-35 cm,
   ince derz, taşlar arası ton ve pürüz farkı, derzde hafif normal çukuru, kemer taşları (kilit taşlı
   radyal dizilim), yağmur izi/kir akıntıları. Niş içi tuğla küçük modüllü olsun (şu an dev bloklar).
3. **Dış şehir cepheleri kutu gibi.** T=1 ve T=4'te ön plandaki binalar düz renk yüzey + düz pencere
   dikdörtgeni; en öndeki kırmızı çatı dokusuz. Cephelere derinlik: pencere girintisi/söve, kat silmesi,
   saçak, balkon çıkması, cumba; çatıda kiremit sırası, mahya, baca. Ön plandaki 20-30 bina yüksek
   ayrıntılı, uzaktakiler şimdiki gibi kalabilir (mesafeye göre iki seviye). Sokak lambaları ve sıcak
   sokak ışığı havuzları yukarıdan görünsün.
4. **İç ışık düz ve beyaz.** T=12-20: duvarlar eşit aydınlık, gölge yok, eşya zemine oturmuyor.
   `ic-1`'e bak: spot havuzları duvarda kemerli sıcak lekeler bırakıyor, niş içleri serin ve koyu,
   eşyanın altında temas gölgesi var. Genel dolguyu kıs, spot havuzlarını ve niş serinliğini belirginleştir,
   AO ya da temas gölgesi ekle (ucuz yol olur). T=12'de sağdaki pembe-turuncu düz duvar levhası ne? Hata
   ise kaldır, projektör sızıntısı ise yumuşat.
5. **Şehir maketi kaba küplerden.** Gerçeğinde ince, açık krem, topoğrafyalı bir maket: küçük binalar,
   kıyı çizgisi, su yüzeyi koyu, üstünde minik kule ve camiler, yol çizgilerinde nokta ışıklar. Küpleri
   en az 4 kat küçült, araziye otur, kıyıyı ve suyu göster.
6. **T=18 boş.** Merdivenden çıkarken kare neredeyse bütünüyle düz duvar. Bu bölümde kamera merdivenin
   basamaklarını ve korkuluğu, aşağıda maketi ve pencereleri görecek şekilde baksın (bakış hedefini
   rotanın ilerisi yerine merkeze/aşağıya çevir).

## Dokunma
- İç mekânın planı ve eşya yerleşimi, külah, köprüler, gök, su, rota geometrisi (bakış yönü hariç).
- 60 fps; 1280x720'de 50 altına düşmesin.

## Teslim
Aynı dosyalar, `NOTLAR.md` tur tablosuna satır. Tarayıcı/sunucu açma.
