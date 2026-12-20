# DEVAM (20.12.2026 gece)

## Durum
- Tur 14 bitti: 12 Rocketbox karakteri (88 yakın + 40 uzak insan), 142 dolgu bina. Sahne `ok: true`, 60 fps.
- Video: `galata-drone.mp4` (47,6 sn, 1080p, gerçek zamanlı kayıt; film kipi değil). Kurucu beğendi.
- Depo güncel: https://github.com/ogulcanodemis/galata-drone-threejs (3 commit; kod + karakterler + video).

## Sıradaki işler
1. LinkedIn postunun son halini tek parça ver (kurucu kendisi paylaşır). "Kusursuz değil" paragrafı:
   "Kusursuz değil. Ağaçlar kaba, kulenin taşı gerçeğinden kırmızı, yakından bakınca hâlâ oyun sahnesi gibi.
   Şehir, kule ve iç mekân tamamen kod; hazır model olarak yalnız insanlar var." Repo bağlantısı postta olacak.
2. `varlik/rocketbox-ham/` (yaklaşık 800 MB ham dosya) silinsin mi, kurucuya sor.
3. İstenirse düzeltme turu: kule gövdesi gri-bej taş, ağaçlar, açılış sokağında geniş açı/eğiklik ve asılı
   beyaz kumaşlar, balkondaki insanların duvarla kesişmesi, iç mekândaki ekran ve dürbün.

## Notlar
- Astra: yeni oturum, efor `medium`, süre sınırı; `xhigh` yok. Kareleri Claude alır.
- Kare kare film render'ı insanlarla kare başına 5,8 sn (yaklaşık 2 saat); kurucu istemedi. Video için
  `bak.mjs --sorgu "?demo=1" --boyut 1920x1080 --kayit 97`, uçuş kesintisiz döngü, 47,6 sn'lik parça kesilir.
- Yerel sunucu: `python3 ~/.claude/skills/threejs/motor/arac/sunucu.py --kok . --port 8377`.
- Karakter dönüştürme betikleri oturum geçici klasöründeydi (silinebilir); tarif `varlik/insan/OKU.md`.
