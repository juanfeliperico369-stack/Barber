# Plan vivo de BarberSistem

Estados: **Completado · En proceso · Pendiente · Del autor**. El plan cambia: se vuelve atrás a pulir y se suman ideas.

## Las diez fases
| # | Fase | Qué es aquí | Estado (28-dic-2026) |
|---|---|---|---|
| 1 | Investigación | Rostro, pelo, psicología, salud, ley, mercado, patentes (`INVESTIGACION.md`) | Completado para la 1.0; sigue siempre |
| 2 | Desarrollo principal | Escáner, retrato a tinta, 36 cortes, 8 barbas, consejo con razones, ficha del barbero | Completado |
| 3 | Accesibilidad | Sin cámara, voz, texto grande, contraste, teclado, menos movimiento, 9 idiomas | Completado en código; Pendiente con personas |
| 4 | Segundo desarrollo | Modo barbero, clientes, QR, WhatsApp, recordatorio, APK, sin internet | Completado en código; Pendiente en celulares reales |
| 5 | Errores | Fallas que reporte el autor o la barbería | En proceso |
| 6 | Tercer desarrollo | Calibrar con el oficio: que los barberos corrijan recomendaciones y guías | En proceso: la herramienta está (1.1.0); faltan los barberos |
| 7 | Detalles | Afinar mechones, gafas, canas, gorras; más cortes locales | Pendiente |
| 8 | Optimización | Medir en un Android modesto; bajar los 14 MB del motor de visión | Pendiente |
| 9 | Reimaginar | Ver `PROPUESTAS.md` | Pendiente |
| 10 | Estabilizar y examen | Auditoría con `PROMPT-AUDITORIA.md` y sus correcciones | Pendiente |

## Pedidos del autor
| Pedido (28-dic-2026) | Estado |
|---|---|
| Escanear con la cámara rasgos y forma de la cabeza | Completado en el rostro. La parte de atrás de la cabeza no se ve de frente: se pregunta y la confirma el barbero |
| Recomendaciones para mejorar estilo y salud | Completado. La salud se pregunta, no se diagnostica por foto |
| Ayudar al barbero | Completado: ficha, plano, lista antes de cortar, clientes |
| Adaptarlo a la página de Barber Shop of Kings | Completado de este lado (`integracion/`). Del autor: ponerlo en el hosting |
| Estética de novela gráfica, original | Completado (`ARTE.md`) |
| Idiomas | Completado: es, en, fr, pt, it, ru, ja, zh, hi. Pendiente: lectura por nativos |
| Funciona sin internet y cada quien es dueño de sus datos | Completado |
| Documentos, relevo, auditoría, negocio, legal | Completado |
| Anuncios, niveles, venta por 5 dólares | No se hizo: el autor aclaró que lo de videojuego no aplica. Ver pregunta 2 |
| Publicar en web y tiendas | En proceso: unida a `main`. Tiendas: pendientes las cuentas del autor |
| «Sigue» (28-dic) | Completado: 1.1.0, crecimiento por semanas y correcciones del barbero |

## Preguntas para el autor (con lo que se decidió mientras tanto)
1. ¿La barbería autoriza por escrito usar su nombre y logo? *Se usaron, porque la app es para ellos.*
2. ¿Quién paga? *Gratis para los clientes y sin anuncios; el ingreso sale de la barbería y de licencias a otras.* Un anuncio en una app que mira el rostro traería rastreadores y rompería la promesa de privacidad.
3. ¿Los precios son los vigentes? *Se copió la lista de respaldo de su página; la app dice «de referencia».*
4. ¿Quién es el responsable de los datos ante la ley: la barbería o el autor? *La app no recoge nada, pero el modo barbero guarda nombres en el equipo de la barbería.*
5. ¿El nombre queda «BarberSistem»? *Sí. Falta consultar la marca en la SIC.*
6. ¿El spa de uñas también entra? *No en la 1.0; está en propuestas.*
7. ¿El repositorio pasa a privado? *Queda como está. En privado, GitHub Pages puede pedir un plan de pago.*
