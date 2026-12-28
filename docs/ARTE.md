# Documento de arte

**Idea:** una página de historieta hecha en una barbería. El negro de su página y de su logo es la calle entre viñetas; el papel es blanco; hay un solo color.

| Pieza | Decisión | Por qué |
|---|---|---|
| Color | Negro `#000`, blanco, azul `#35c3dc` | Es el azul del frasco donde se desinfectan los peines. Casi nadie lo nombra y todos lo reconocen. Evita el dorado de rey y el rojo del poste |
| Letra | Patua One (títulos) y Archivo (texto), licencia OFL | Patua tiene los remates gruesos del logo. En ruso, japonés, chino e hindi se usa la letra del equipo |
| Trama | Puntos de imprenta | El degradado de la barbería y la trama de historieta son lo mismo: puntos que se hacen pequeños. Es la firma del proyecto |
| Rostro | La foto pasa a tinta en el equipo: tres tonos y trama | Se reconoce a la persona sin guardar su foto |
| Bordes | Rectos | Cortes a navaja |
| Voz | Tuteo, frases cortas, sin regaños ni notas de belleza | Lo que diría un buen barbero |

## Cómo se dibuja (`web/js/dibujo.js`)
Un corte es una receta (`cortes.js`): largo, altura, dirección, flequillo, degradado, guías, textura. Con ella salen el retrato, la ficha y el puntaje. Cambiar un número cambia las tres cosas, así que el dibujo nunca contradice lo que se le pide al barbero.

- `armar` toma los puntos y calcula bordes del rostro.
- `peinar` hace la silueta del pelo; `bordear` la ondula según el tipo.
- `mechones` y `sueltos` ponen líneas, rizos, trenzas, twists y locs.
- `barbear` recorta la barba sobre la mandíbula.
- `plano` dibuja el perfil con las guías.

**Originalidad:** todo el dibujo sale de código propio. No hay arte de terceros, salvo el logo de la barbería (de ellos).
