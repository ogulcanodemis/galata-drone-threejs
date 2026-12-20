# TUR 8: şehri gerçek veriden kur

Proje: three.js r187, Galata Kulesi çevresinde 32 sn'lik drone uçuşu (`KURALLAR.md`, `NOTLAR.md`).
Kullanıcı hükmü: "Dış şehir için çok daha gerçekçi lazım." Tur 7 kutuları çeşitlendirdi ama şehir hâlâ
uydurma ve oyuncak gibi. Bu turda yakın şehir **gerçek Galata/Karaköy bina izlerinden** kurulacak.
Token bütçesi dar: geniş keşif yapma, yalnız gereken dosyaları oku, bitince dur.

## Veri

`veri/galata-osm.json` (OpenStreetMap, ODbL; 438 KB, dosyayı bütün olarak bağlama okuma, betikle incele):

- `binalar`: 2766 kayıt. `p` = köşe listesi `[x, y]` metre (x doğu, y kuzey, köken Galata Kulesi),
  `h` = yükseklik metre (yalnız 90 binada var, diğerleri `null`), `t` = bina türü, `ad` = ad.
- `yollar`: 1093 çizgi, `t` = yol türü (`pedestrian`, `residential`, `primary`, `steps`...).
- `kiyi`: kıyı çizgileri (Haliç ve Boğaz kıyısı; Galata Köprüsü kulenin güney-güneybatısında).
- Kapsam: kule çevresi 900 m.

## Yapılacak

1. **Yerleşim.** `src/sehir.js` ve `src/mahalle.js` içindeki uydurma yakın binaları kaldır; yerine
   `galata-osm.json` izlerini çatı biçimiyle yükselterek kur (`fetch` ile yükle, sahne hazır sinyali
   yükleme bitince verilsin; `?t=` kareleri belirleyici kalsın).
   - Sahnenin mevcut yönüyle hizala: sahnedeki su, Galata Köprüsü ve karşı kıyı hangi yöndeyse OSM'deki
     kıyı ve köprü o yöne düşecek biçimde döndür. Kule kökende kalır. Mevcut köprü modelini OSM'deki
     köprü hattına oturt.
   - `ad` = "Galata Kulesi" olan izi ve kule meydanını (yaklaşık 25 m yarıçap) boş bırak; kule kitaplığı orada.
   - Rota (`src/rota.js`) değişmez. Rotaya 3 m'den yakın kalan binaların yüksekliğini rota altında kalacak
     biçimde sınırla ya da o binayı çıkar; `node kontrol.mjs` geçmeli.
2. **Arazi.** Galata yamaçtır: kule tabanı deniz seviyesinden yaklaşık 35 m yukarıda, kıyı 0 m. Kıyı
   çizgisine uzaklıktan yumuşak bir yükseklik alanı üret; binaları ve yolları üstüne oturt. Kule tabanının
   sahnedeki mevcut kotu değişmesin (araziyi ona göre kaydır).
3. **Yükseklik.** `h` yoksa tohumlu: konut 4-7 kat (kat 3,1 m), izi küçük olan daha alçak, ana caddede daha
   yüksek; `t` cami/kilise/okul ise ona göre. Komşu binalar arasında fark olsun.
4. **Çatı.** İz alanı ve tohumdan: çoğunluk düz teras (parapet, asansör kulesi, su deposu, klima, anten,
   çekme kat), yaklaşık üçte bir solmuş kiremit kırma/beşik çatı, bir kısmı metal sac. Çatı üstü eşyaları
   örneklemeli çizimle.
5. **Cephe.** Oyuncak pastel renk yok. Palet: kirli beyaz, gri sıva, bej, soluk hardal, soluk kiremit,
   çıplak beton; düşük doygunluk. Her cephede kat silmeleri, girintili pencere dizileri (cephe uzunluğuna
   göre sayısı değişen), bazılarında cumba ve demir balkon, zemin katta dükkân vitrini ve tente. Yağmur
   izi, pencere altı kir akıntısı, zemine yakın koyulaşma. Yan (sağır) duvarlar penceresiz, lekeli sıva.
   Fotoğraf dokusu için `referans/ara-sokak.jpg` ve `referans/kopru-eminonu.jpg` (Pexels) içinden cephe ve
   sıva parçaları kesip döşenebilir doku türetebilirsin (`doku/` altına, betiğiyle). Yapamazsan yordamsal.
6. **Sokaklar.** Yolları arazinin üstüne koyu asfalt/parke şerit olarak çiz; sokak lambaları yol boyunca
   (sıcak sodyum), yer yer park etmiş araç kutuları, `yasam.js` trafiği ana yollara otursun.
7. **Işık.** Pencere yanma oranı yüzde 15-25, renk sıcaklığı karışık; dükkân vitrinleri sıcak. Sokak
   lambaları cephe diplerini aydınlatsın (ucuz yol: emissive + bloom, gerçek ışık sayısını artırma).
8. **Uzak şehir** (900 m ötesi ve karşı kıyı) tur 7'deki gibi kalabilir; yakın veriyle uzak arasındaki
   geçiş pusla gizlensin, dikiş görünmesin.
9. **Su.** Yüzeyde hâlâ soluk büyük yay çizgileri var (T=24); kaynağını bul ve kaldır.

## Kurallar

- Dokunma: `kitaplik/galata-kulesi/`, `src/rota.js`, `src/film.js`, `src/post.js`, `motor.js`.
- `Math.random` yok, `tohumlu()`. GLSL parçaları satır sonuyla bitsin.
- Performans: binaları birleştirilmiş geometri ya da örneklemeyle çiz; çizim çağrısı 150'yi, üçgen
  3 milyonu geçmesin. Teslim kare kare render.
- Tarayıcı ya da sunucu açma, `npm` çalıştırma. `node --check` ve `node kontrol.mjs` yeter.
- `NOTLAR.md`'ye kaynak ve lisans satırı ekle: "Bina izleri © OpenStreetMap katkıcıları, ODbL".
- Bitince 10 satırı geçmeyen özet: ne yapıldı, ne kaldı, hizalama için hangi dönüşü kullandın.
