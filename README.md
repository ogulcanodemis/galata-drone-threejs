# Galata Drone

Galata Kulesi çevresinde, tek plan bir FPV drone uçuşu. Tamamı tarayıcıda, three.js ile.

Drone, Galata'nın dar bir sokağından başlar, meydana çıkar, kulenin çevresinde döner, kemerli bir
pencereden içeri girer, salonu ve sarmal merdiveni geçer, balkondan çıkıp Haliç'e süzülür ve aynı sokağa
dönerek döngüyü kapatır. Süre 47,6 saniye.

**Video:** [`galata-drone.mp4`](galata-drone.mp4) (1920x1080, 25 kare/sn, kare kare render)

## Nasıl yapıldı

Bu bir yöntem denemesi: sahnenin kodunu bir yapay zekâ modeli yazdı, başka bir model yönetti.

- **Kodu yazan:** GPT Astra (OpenAI Codex CLI). Sahne, shader'lar, rota ve denetim betikleri.
- **Yöneten:** Claude (Claude Code). Referansları okudu, görev dosyalarını yazdı, her turdan sonra
  kareleri alıp gerçek fotoğrafların yanına koydu, farkları listeleyip bir sonraki turu verdi.
- **Karar veren:** insan. Neyin "olmadığını" her turda o söyledi.

Görev dosyalarının tamamı [`gorevler/`](gorevler/) klasöründe, sırasıyla duruyor. Hangi geri bildirimin
hangi değişikliğe yol açtığı oradan izlenebilir.

Yol üstünde öğrenilenler:

- Uydurma şehir inandırıcı olmuyor. Bina izleri ve sokaklar OpenStreetMap'ten gelince yerleşim oturdu.
- Kamera yukarıdan bakarken sokak hayatı görünmüyor. Uçuşu sokağın içinden başlatmak gerekti.
- Gerçek yeri bilmeden tarif yazmak işe yaramıyor. Meydan, sokak görüntüleri incelenip not çıkarıldıktan
  sonra düzeldi ([`referans/MEYDAN-GOZLEM.md`](referans/MEYDAN-GOZLEM.md)).
- İnsanı kodla çizmek işe yaramadı. Hazır, iskeletli modeller gelince sokak canlandı.
- Model kendi karesini göremiyor. Her turda kareyi alıp geri vermek şart; iki turda kod ilk karede
  shader hatasıyla açılmadı.

## Durum

Fotoğraf gerçekliği iddiası yok: bu, tarayıcıda çalışan bir sahne. Şehir, kule ve iç mekân tamamen kodla
üretiliyor; hazır model olarak yalnız insanlar var (Microsoft Rocketbox). Bilinen eksikler:

- Kule gövdesinin taş rengi gerçeğinden kırmızı.
- Ağaçlar düşük ayrıntılı.
- Bina yüksekliklerinin çoğu tahmin (OpenStreetMap'te 2.766 binanın 90'ında yükseklik var).
- Kule iç mekânı tek katın fotoğraflarına göre tasarlandı.
- Ses yok.

## Çalıştırma

Build adımı yok. three.js yerel `node_modules` içinden import map ile yüklenir.

```bash
npm install
python3 -m http.server 8377
```

Tarayıcıda:

| Adres | Ne yapar |
|---|---|
| `http://127.0.0.1:8377/?demo=1` | Uçuşu gerçek zamanlı oynatır |
| `http://127.0.0.1:8377/?kalite=film&demo=1` | Film kipi (alt kareli hareket bulanıklığı, alan derinliği, ortam kararması) |
| `?t=15.33` | Zamanı dondurur; aynı `t` her yüklemede aynı kareyi verir |
| `?kam=x,y,z,hx,hy,hz` | Kamerayı rotadan bağımsız bir noktaya koyar |
| `?nopost=1` | Post işlemleri atlar |
| `?kisa=1` | Eski 32 saniyelik kurgu |

Her hareket zamanın saf fonksiyonu olduğu için video, kareler tek tek `?t=` ile alınıp birleştirilerek
üretildi.

Sayısal denetim (rota açıklığı, hız ve ivme sınırı):

```bash
node kontrol.mjs
```

## Klasörler

| Yol | İçerik |
|---|---|
| `src/` | Şehir, meydan, sokak yaşamı, rota, film kipi, post |
| `kitaplik/galata-kulesi/` | Kule: gövde, taş, iç mekân, balkon, malzemeler |
| `veri/galata-osm.json` | Kule çevresindeki 900 m'nin bina izleri, sokakları ve kıyı çizgisi |
| `doku/` | Doku atlasları ve onları üreten betikler |
| `varlik/insan/` | 12 iskeletli insan modeli (GLB) ve kullanım notu |
| `gorevler/` | Modele verilen görev dosyaları, sırasıyla |
| `motor.js` | Saat, URL kipleri, fps ölçer |

## Kaynaklar ve lisans

- Kod: MIT ([`LICENSE`](LICENSE)).
- Bina izleri, sokaklar ve kıyı çizgisi: © [OpenStreetMap](https://www.openstreetmap.org/copyright)
  katkıcıları, ODbL.
- `motor.js` ve çalışma düzeni: Avenox "threejs-motoru" şablonundan (MIT).
- [three.js](https://threejs.org) (MIT).
- İnsan modelleri ve animasyonları: [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox)
  (MIT, © Microsoft). FBX'ten GLB'ye çevrildi; ayrıntı `varlik/insan/OKU.md`.
- `doku/` içindeki atlaslar Pexels'teki serbest lisanslı fotoğraflardan kesilen küçük yüzey parçalarından
  türetildi. Referans fotoğrafların kendisi bu depoda yok.
- Tabelalardaki adlar uydurma; gerçek bir işletmeyi ya da markayı göstermez.

Yapay zekâ ile üretildi.
