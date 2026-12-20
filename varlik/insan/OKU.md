# İnsan modelleri (Microsoft Rocketbox, MIT)

Kaynak: https://github.com/microsoft/Microsoft-Rocketbox (MIT lisansı, © Microsoft). FBX'ten Blender ile GLB'ye
çevrildi; dokular 1024 px JPEG; animasyonlar karakter iskeletine pişirildi (15 kare/sn örnekleme, en çok 10 sn).

## Dosyalar

Kadın: `Female_Adult_01`, `_04`, `_07`, `_09`, `_12`, `_14` · Erkek: `Male_Adult_02`, `_03`, `_04`, `_07`, `_10`, `_12`
(her biri `varlik/insan/<ad>.glb`, 3-6 MB, yaklaşık 4-10 bin köşe, 80 kemik, tek SkinnedMesh, 3 malzeme).

## three.js'te doğrulanmış kullanım (r187, GLTFLoader)

- **Ölçek 1** (metre). **Köken ayak tabanında**, y yukarı. **Öne bakış +Z.** Boy 1,60-1,72 m (baş kemiğine kadar).
- Animasyon adları (her GLB'de 9 klip, `gltf.animations[i].name`):
  - yürüme (yerinde, kök ilerlemez; ilerlemeyi sen ver): `walk_neutral_01` (1,2 sn döngü), `walk_slow_01` (1,5 sn),
    `walk_stroll_01` (1,4-1,6 sn)
  - ayakta: `idle_neutral_01`, `idle_look_around_01`, `gestic_talk_relaxed_01` (sohbet), `cell_phone_textmessage`
  - oturma: kadın `sit_chair_idle_neutral_01`, `sit_table_idle_relaxed_01`; erkek `sit_chair_idle_relaxed_01`,
    `sit_table_idle_neutral_01` (oturma yüksekliği yaklaşık 0,45 m; sandalye/bank modelini altına koy)
- Yürüme hızı eşlemesi: `walk_neutral` ≈ 1,35 m/sn, `walk_slow` ≈ 0,9 m/sn, `walk_stroll` ≈ 1,0 m/sn (ayak kayması
  görülürse klip hızını `timeScale` ile ayarla).
- Belirleyici zaman: `mixer.setTime(T*hiz + faz)` (delta ile ilerletme yok; `?t=` aynı kareyi vermeli).
- Aynı karakteri çoğaltmak için `SkeletonUtils.clone` (`three/addons/utils/SkeletonUtils.js`).
- Malzemeler MeshStandardMaterial; `*_opacity` malzemesi saç/kirpik için alfa kullanır (alphaTest ya da hash).
