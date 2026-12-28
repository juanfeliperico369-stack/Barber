---
name: barbersistem-desarrollo
description: Trabajar en BarberSistem (repositorio Barber), la app que mide el rostro en el equipo y aconseja corte y barba con un retrato a tinta y una ficha para el barbero. Cubre añadir o corregir cortes, barbas, textos e idiomas, el dibujo, el puntaje, el escáner, llevarla a otra barbería, el APK y el relevo. Úsala antes de cambiar cualquier archivo de ese repositorio.
---
# BarberSistem: cómo se trabaja
JavaScript en módulos, sin librerías ni servidor. El mapa del código y las siete promesas están en `docs/BIBLIA.md`.

## Tareas comunes
- **Un corte nuevo:** una línea `C(id, es, en, corona, {…})` en `web/js/cortes.js`. Con eso salen dibujo, ficha y puntaje. Míralo en los cuatro tipos de pelo.
- **Un texto nuevo:** la clave en `idiomas/claves.js` y **un renglón en la misma posición de los nueve idiomas**. La prueba falla si falta uno.
- **Una razón nueva:** `mas('clave', puntos)` en `consejo.js` y su texto `r_clave`. Si su lado negativo dice otra cosa, `r_claveno`.
- **Otra barbería:** `web/js/barberia.js` e `icono/barberia.png`. Nada más.
- **Cambiar los puntos de la malla:** `NORMA` en `forma.js` se midió con esos puntos; si cambian, hay que medir otra vez.

## Cuidados
- `dibujo.js` mide en centésimas del ancho de pómulos, con el origen en el entrecejo; la imagen no va en espejo: la derecha del dibujo es la izquierda de la persona.
- `web/vision/` se copia de `@mediapipe/tasks-vision` y no se edita.
- Lo que llega por enlace pasa por `Ficha.leer`; lo que escribe una persona sale con `esc`.
- La salud marcada no se guarda, no va en el enlace ni en WhatsApp.
- No añadir recomendación de productos ni medir el crecimiento de la barba por foto (`docs/LEGAL.md`, patentes).
- La página lleva una política de contenido: nada de scripts externos.

## Instalarla en otra IA
Claude Code lee `.claude/skills/`; Codex, Gemini CLI, Antigravity y Cursor, `.agents/skills/`. Para usarla en todos tus proyectos, copia la carpeta a `~/.claude/skills/`, `~/.codex/skills/` o `~/.gemini/skills/`.
