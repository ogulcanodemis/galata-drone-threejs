# TUR 10: sokak ambiyansı (dükkânlar, tabelalar, yaşam)

Tur 9'un devamı; aynı dosyalar, aynı kurallar (kuleye, rotaya, `film.js`/`post.js`'e dokunma; tarayıcı
açma; `tohumlu()`; GLSL parçaları satır sonuyla bitsin; çizim çağrısı 150, üçgen 3,5 milyon sınırı).
Token bütçesi dar: tur 9'da yazdığın kodu yeniden keşfetme, üstüne ekle.

Kullanıcı: "Oranın ambiyansında bunların da etkisi var: dükkânlar, tabelalar vs." Hedef: alacakaranlıkta
Galata/Karaköy sokağı hissi. Rota üstünden ve balkondan bakınca sokak yarıkları canlı okunmalı.

## Zemin kat ve dükkânlar

- Ana caddeler ve yaya sokakları boyunca zemin katların çoğu dükkân: cam vitrin, içeriden sıcak ışık,
  vitrin önünde kaldırıma dökülen ışık. Kapalı olanlarda inik metal kepenk.
- Tenteler (çizgili, düz; soluk bordo, yeşil, lacivert, krem), kapı girintisi, basamak.
- Kafe ve meyhaneler: kaldırımda küçük masa-sandalye kümeleri, şemsiye, saksı.
- Galata'ya özgü: müzik aletçileri, hediyelikçiler, kafe, büfe, eczane, bakkal; Karaköy'de hırdavatçı,
  balıkçı, lokanta.

## Tabelalar

- Vitrin üstü ışıklı kutu tabela (cephe genişliğinde, renkli zemin), cepheden dik çıkan asma tabela,
  neon çizgi tabela (az sayıda), eczane artısı (yeşil), ATM/banka kutusu.
- Yazı dokusu yordamsal atlas (tuval üstüne çizilmiş): **uydurma ve genel adlar** kullan ("KAFE", "BÜFE",
  "ECZANE", "LOKANTA", "MÜZİK EVİ", "HALI", "BAKKAL", "ÇAY", "KİTAP", "OTEL"). Gerçek marka, logo ya da
  gerçek işletme adı yok. Türkçe karakterler doğru çıksın.
- Tabelalar emissive; bloom'u patlatmayacak düzeyde. Renk çeşitliliği olsun ama neon şehir olmasın:
  Galata loş, sıcak ve biraz eski.
- Otel ve büyük binalarda çatı ya da cephe üstü dikey tabela (seyrek).

## Sokak yaşamı ve ayrıntı

- Sokaklar arası gerilmiş ampul dizileri (yaya sokaklarında), cepheye asılı fener/aplik.
- Yaya siluetleri: kaldırımlarda ve yaya sokaklarında ayakta duran ve yavaş yürüyen düşük ayrıntılı
  figürler (örneklemeli, konumu `T`'nin saf fonksiyonu).
- Park etmiş araçlar, motosiklet/skuter, sarı taksi (birkaç tane), çöp konteyneri.
- Cephede kablo demetleri, klima dış üniteleri, çamaşır ipi, saksılı balkonlar, uydu çanakları.
- Cami ve kilise izlerinde (`t` ya da `ad` alanından) kubbe/minare ya da çan kulesi, hafif aydınlatma.
- Karaköy kıyısı: rıhtım, iskele binası, bağlı tekneler, rıhtım lambaları ve sudaki yansımaları.
- Hava: sokak yarıklarında ışık kaynaklarının çevresinde hafif pus halesi (ucuz yol: toplamalı billboard).

## Öncelik

Rota yakınından geçilen ve balkondan görünen sokaklar tam ayrıntı; uzaklaştıkça yalnız ışıklı vitrin ve
tabela dikdörtgenleri yeter (mesafeye göre sadeleştir).

Bitince 8 satırı geçmeyen özet: ne eklendi, ne kaldı, çizim çağrısı ve üçgen sayısı.
