# Vidéo de présentation (motion design)

Source de `Mon-Carnet-Presentation.mp4` (asset de la version 4.7.0), faite avec le skill Claude Code
[guizang-product-video-skill](https://github.com/op7418/guizang-product-video-skill) : timeline GSAP déterministe,
vraie interface de Mon Carnet (iframes), musique originale en code et bruitages calés sur les actions.
Direction, procédés et plan minuté : `DIRECTION.md`. Le carnet affiché est **fictif** (`app/demo.js`).

## Refaire le film
1. Créer le projet avec le skill : `python <skill>/scripts/init_project.py --output film --style repo --repo .`
2. Copier ici `plan.json`, `src/`, `assets/score.py`, `mkplan.py`, `mkcues.py`, `DIRECTION.md` dans `film/`.
3. Copier `renderer/` dans `film/public/app/`, y ajouter `app/demo.js` et `app/film-boot.js`, et les charger avant `core.js` dans `index.html`.
   Polices : `renderer/fonts/*.woff2` dans `film/public/fonts/`. Bruitages : `<skill>/assets/audio/sfx/*.wav` dans `film/assets/sfx/`.
4. `npm install`, `python mkplan.py && python mkcues.py`, `python assets/score.py plan.json assets/music.wav`,
   `python <skill>/scripts/mix_audio.py plan.json`, `npm run build`,
   `node render.mjs --audio assets/master.wav --output renders/final.mp4` (Chrome : variable `FILM_CHROME`).
5. Contrôle : `python <skill>/scripts/check_delivery.py plan.json --video renders/final.mp4 --mix-report evidence/audio-mix.json`.

## Licence
Le code de base du film (`build.mjs`, `render.mjs`, `stills.mjs`, `server.mjs`, `src/engine.js`, `src/kit/`, etc.) vient du skill guizang et reste sous **GNU AGPL-3.0** (`LICENSE`, `NOTICE.md`). Les plans propres à Mon Carnet, la musique et la vidéo rendue ne deviennent pas AGPL.
