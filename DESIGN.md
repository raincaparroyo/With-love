# DESIGN.md

## Tema
Atardecer cálido ("atardecer dorado"). Cielo en degradado saturado: malva `#6f4a8e` → rosa `#e5728a` → durazno `#ff9a76` → dorado `#ffc98b`, con wash radial cálido detrás del contenido.

## Color
- Tinta principal: ciruela cacao `#4a1f33` (titular), `#6e2a44` (nota manuscrita)
- Acento/CTA: coral `#e04464` (botón "Sí"), malva apagado `#8a4f63` (botón "No")
- Dorados: `#ffd166` (subrayado ondulado), `#ffc98b`/`#ffe3a1` (sol, partículas)
- Estrategia: **drenched** — la superficie ES el color del atardecer.

## Tipografía
- `Baloo 2` (600/700/800): titular y botones — redondeada, tierna
- `Caveat` (600): micro-copy manuscrito (letra de "Everywhere": "Can you hear me calling" / "out your name —" y "I wanna be with you everywhere" en la celebración)
- Google Fonts vía `<link>` (sitio estático, sin build)

## Componentes
- `.sky`: capa fija con `.sun` (halo pulsante), `.cloud` (blobs difuminados a la deriva), `.particle` (polvo dorado ascendente), `.mini-heart` (corazones CSS con glow)
- `.polaroid`: marco blanco cálido `#fffaf3`, `rotate(-2.5deg)`, balanceo suave; contiene el GIF de Capoo
- `.btn`: pill completo (radius 999px); "Sí" coral con glow cálido, "No" malva; ambos inician en `scale(0.8)` y "Sí" crece por cada "No"
- `.valentine-image-container`: overlay de celebración con scrim malva oscuro + blur

## Motion
Drift de nubes (26-40s), pulso del sol, ascenso de partículas, sway del polaroid, bob del GIF. `@media (prefers-reduced-motion: reduce)` desactiva todo.

## Interacción (script.js)
Patrón lemniscata para la huida del botón "No" con clamps al viewport, rAF + intervalo de 100ms como red de seguridad, re-inicialización en resize. Confeti en paleta cálida. Imagen de celebración a los 10s del "Sí".
