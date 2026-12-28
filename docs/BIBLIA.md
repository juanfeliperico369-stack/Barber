# Biblia de BarberSistem

## Misión
Que nadie se siente en la silla sin saber qué pedir, y que el barbero reciba una idea que sí puede cortar.

## Promesas (no se rompen)
1. La imagen no sale del equipo.
2. Siempre hay camino sin cámara.
3. No se califica la belleza ni se nombran defectos.
4. No se adivina sexo, edad ni origen.
5. La salud se pregunta; nunca se diagnostica.
6. Cada consejo muestra sus razones.
7. El dibujo y la ficha salen de la misma receta.

## Recorrido
**Portada → permiso → escáner → preguntas (ya con respuestas puestas) → lámina.** Con la cámara son cuatro toques hasta el resultado.

- **Escáner:** guía por texto y voz, espera a que la persona esté de frente, con luz y quieta, y toma sola doce medidas.
- **Lámina:** retrato, tres caminos, barba, plano, razones, mezcla de formas, cuidado, datos poco conocidos. Se muestra al barbero con un QR, se envía por WhatsApp, se guarda como imagen, en el álbum o en el calendario.
- **Cómo crece:** un deslizador muestra el corte y la barba hasta ocho semanas después, y avisa cuándo toca retoque.
- **Modo barbero:** abre la ficha, dice qué pidió el cliente, trae lista antes de cortar, nombre y notas.

## Mapa del código
| Archivo | Qué hace |
|---|---|
| `web/js/medidas.js` | De 478 puntos a proporciones, corrigiendo el giro |
| `web/js/forma.js` | Escala de referencia y mezcla de siete formas |
| `web/js/escaner.js` | Cámara, modelos, color, foto a tinta |
| `web/js/cortes.js` | 36 cortes y 8 barbas como recetas |
| `web/js/consejo.js` | Puntaje con razones; tres caminos; avisos de salud |
| `web/js/dibujo.js` | Retrato y plano en SVG |
| `web/js/ficha.js` | Código del enlace, con validación |
| `web/js/barberia.js` | **Lo único que cambia para otra barbería** |
| `web/js/app.js` | Pantallas y acciones |
| `web/js/idiomas/` | Un renglón por texto, en el orden de `claves.js` |
| `tools/construir.mjs` | Web, versión para APK y HTML único |
| `android/` | La web en una app sin permiso de internet |

## Cómo aconseja
Suma razones con peso: textura (hasta ±26), entradas (±26), silueta (altura 19, ancho 16, flequillo 15), crecimiento que falta (hasta −26), tiempo, aire, coronilla, nuca y piel. La forma del rostro **pesa menos** que el pelo que se tiene. «El seguro» y «el distinto» nunca son cortes de máxima osadía salvo que no haya otro.

Los pesos son criterio nuestro, basado en el oficio. Los barberos los corrigen al cambiar el corte: el archivo de correcciones lleva proporciones y gustos, sin nombre ni notas, solo sale si el barbero lo comparte, y se lee con `tools/oficio.mjs`.
