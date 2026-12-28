# Instrucciones para agentes (Claude, Codex, Gemini, Antigravity, Cursor…) · BarberSistem
Lee en este orden:
1. `docs/RELEVO.md`: el prompt, las reglas y lo que no se ha probado;
2. `docs/PLAN-VIVO.md`: fases, pedidos con su estado y preguntas;
3. la skill `barbersistem-desarrollo` (`.claude/skills/`, copia en `.agents/skills/`).

- **Comprobar (2 segundos):** `npm run -s prueba && npm run -s construir`. Las pruebas largas, solo cuando el autor las pida.
- **Ramas:** nadie sube directo a `main`. Rama y PR. Nunca `push --force`. Nunca llaves ni fotos de personas.
- **Al terminar:** estados en el plan, una línea en `docs/BITACORA.md` y el relevo al día.
