# Vidéo de présentation

Source de `Mon-Carnet-Presentation.mp4` (asset de la version 4.7.0), faite avec deux skills Claude Code :
[explainroo](https://github.com/vincentsch/explainroo) (voix off française Kokoro, enregistrement de l'appli, rendu)
et [guizang-product-video-skill](https://github.com/op7418/guizang-product-video-skill) (direction : `DIRECTION.md`).

Le carnet affiché est **fictif** (Camille, École du Numérique) : `demo/demo.js`.

## Refaire la vidéo
1. Servir l'interface avec le carnet de démo : `node docs/video/demo/serve.js renderer 5193`
2. `npx --yes explainroo init videos/mon-carnet`, puis copier ici `script.md`, `scenes.js`, `video.json`, `recordings/`
   (et dans `assets/` : `build/icon.png` en `logo.png`, les polices de `renderer/fonts`).
3. Français : espeak-ng (`EXPLAINROO_ESPEAK`, `ESPEAK_DATA_PATH`), ffmpeg et ffprobe (`winget install Gyan.FFmpeg`).
4. `explainroo voice`, `explainroo record <projet> <scène>` pour chaque fichier de `recordings/`, `explainroo check`, `explainroo render`, `explainroo verify`.
