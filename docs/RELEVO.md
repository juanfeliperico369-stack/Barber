# Relevo de BarberSistem (28-dic-2026, versión 1.1.0)

## Prompt para quien sigue
> Tomas el mando de **BarberSistem** (repositorio `Barber`): una app para Barber Shop of Kings que mide el rostro en el equipo, aconseja corte y barba con un retrato a tinta y le entrega al barbero una ficha que puede cortar. Lee este relevo, `docs/PLAN-VIVO.md`, `docs/BIBLIA.md` y la skill `barbersistem-desarrollo`. Respeta las siete promesas de la biblia. Trabaja en rama, comprueba con `npm run -s prueba && npm run -s construir`, y entrega versiones completas, nunca demos. Investiga siempre proyectos parecidos y cuenta lo conocido y lo poco conocido. Poco chat. Al cerrar: estados en el plan, una línea en la bitácora y este relevo al día.

## Reporte de la actualidad
| Qué | Estado |
|---|---|
| Recorrido con cámara, con foto y sin cámara | Probado en Chromium con una cámara simulada (una foto fija): escaneo completo en 7 s, sin tarjeta gráfica |
| HTML único abierto desde el disco | Probado en Chromium |
| Enlace al modo barbero y guardado de clientes | Probado en Chromium |
| Textos, 1.008 retratos, 3.024 consultas y ficha | `npm run prueba`, 1 segundo |
| APK | Compila; **no se ha abierto en un celular** |
| iPhone y Safari | Sin probar |
| Sin internet después de la primera visita | Probado en Chromium: abre y escanea. Ninguna petición a otro sitio |
| Voz, calendario, WhatsApp | Escritos; sin probar en equipo real |
| Cómo crece el corte y correcciones del barbero (1.1.0) | Probado en Chromium. La velocidad (2,8 mm por semana) es un promedio, no la de cada persona |
| Traducciones | Hechas por IA; sin revisión de nativos |
| Pesos del consejo y guías | Criterio propio; sin revisión de barberos |
| Textos de salud | Con fuentes en parte; sin revisión médica |

## Lo que sigue
1. Que el autor la use en su celular y diga qué falla.
2. Dos barberos y veinte clientes (etapa 1 de `NEGOCIO-Y-LANZAMIENTO.md`).
3. Pedirles el archivo de «Compartir correcciones», pasarlo por `node tools/oficio.mjs archivo.json` y ajustar los pesos de `consejo.js` y las guías.

## Reglas del autor
Tres propósitos: profesional y completo; diseño original; atractivo, intuitivo y profundo. Verificar por sintaxis y conexiones; pruebas largas solo cuando las pida. Menos toques y buenos valores de fábrica. Nunca directo a `main` ni `push --force`. Nunca llaves ni fotos de personas en el repositorio.
