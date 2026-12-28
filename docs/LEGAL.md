# Legal

Orientación preparada con búsquedas, no asesoría. Un abogado debe revisarla antes de vender licencias o entrar a tiendas.

## Datos del rostro (Colombia, Ley 1581 de 2012)
La SIC trata el reconocimiento facial como dato sensible: pide autorización previa, expresa e informada, y en 2026 insistió en que **debe existir una alternativa** para quien no quiera ([El Tiempo](https://www.eltiempo.com/justicia/servicios/la-sic-prohibe-a-las-administraciones-exigir-datos-biometricos-para-ingresar-a-conjuntos-residenciales-3575752), [Portafolio](https://www.portafolio.co/mis-finanzas/vivienda/sic-pone-limites-al-uso-de-datos-biometricos-para-ingresar-a-conjuntos-residenciales-499619)). Esa decisión es sobre conjuntos residenciales; aquí se siguió por prudencia. Hay una reforma a la ley en trámite.

| Exigencia | En la app |
|---|---|
| Autorización previa e informada | Se pide antes de encender la cámara; queda la fecha en el equipo |
| Alternativa | «Seguir sin cámara» llega al mismo resultado |
| Finalidad | Solo el consejo. No identifica a nadie |
| Guardar lo mínimo | La foto no se guarda. El álbum lleva proporciones y gustos |
| Salud (también sensible) | No se guarda ni viaja al barbero |
| Menores | Con un adulto responsable |

**Correcciones:** el archivo que comparte el barbero no lleva nombre, notas ni foto, pero sí proporciones del rostro, color de piel y pelo. Se comparte solo con el autor, y la autorización del cliente debe mencionarlo.

**Pendiente:** quien use el **modo barbero** guarda nombres y notas en su equipo; esa barbería necesita su política de datos y la autorización del cliente. No hay clave de acceso: la tableta debe tener bloqueo de pantalla.

## Patentes
| Patente | De qué trata | Riesgo |
|---|---|---|
| [US 11,468,490](https://patents.google.com/patent/US11468490) (Gillette, aparece activa) | Analizar píxeles del rostro para estimar forma **y capacidad de crecimiento del vello**, recomendar un estilo de barba y **un producto** para lograrlo | El más cercano. Aquí el crecimiento lo dice la persona y no se recomienda ningún producto. **No añadir esas dos cosas en Estados Unidos sin un abogado** |
| [US 10,052,026](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/10052026) | Espejo inteligente que busca estilos | Leer sus reivindicaciones antes de vender un espejo |
| [US 6,333,985](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/6333985), [US 4,776,796](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/4776796) | Balance entre pelo y rostro; siluetas por forma | Antiguas (la primera, con prioridad de 1997); probablemente vencidas, sin confirmar |

Solo se leyeron resúmenes. Una patente de Estados Unidos no rige en Colombia, pero sí al ofrecer la app allá. No se buscó en la SIC ni en Europa. En la Comunidad Andina el software como tal no se patenta: lo protege el derecho de autor.

## Derechos de autor y registro
1. El derecho nace al crear la obra (Ley 23 de 1982, Decisión Andina 351). El historial de git es prueba de fecha: no se reescribe.
2. Registrar el software en la DNDA, en línea: código (primeras y últimas páginas o completo), manual (`BIBLIA.md`) y descripción. Confirmar allí el costo.
3. Registrar aparte los dibujos y el relato como obra artística y literaria.
4. Marca: consultar «BarberSistem» en la SIC, clases 9, 42 y 44. Es un nombre descriptivo, así que puede costar registrarlo solo; ayuda acompañarlo de un logo.
5. Acuerdo escrito con la barbería: licencia de su logo y de quién es la app.
6. **Creación con IA:** guardar los pedidos, decisiones y correcciones del autor. La ley protege el aporte humano, y ese registro lo demuestra.

## Si alguien copia
1. Guardar pruebas con fecha: capturas, enlaces, copia del archivo; mejor ante notario.
2. Comparar: `cortes.js`, `dibujo.js` y los textos son la huella propia.
3. Carta de reclamo con plazo.
4. Reporte a la tienda o al hosting (formularios de derechos de autor de Google Play, App Store y GitHub).
5. Conciliación en la DNDA; después, demanda civil o denuncia penal (artículo 271 del Código Penal).

## Material de terceros
| Qué | Licencia | Obligación |
|---|---|---|
| MediaPipe Tasks Vision 1.5.0 | Apache 2.0 | Se incluye `web/vision/LICENSE-mediapipe.txt` |
| Modelos de rostro y pelo | Google los publica junto a fichas que citan Apache 2.0 | Hay una [consulta pública](https://discuss.ai.google.dev/t/mediapipe-face-landmarker-license-coverage-and-third-party-hosting-clarification/197824) sin respuesta oficial sobre si cubre todo el paquete. Revisar antes de vender |
| Patua One, Archivo | OFL 1.1 | Citar; no vender las letras solas |
| qrcode-generator 2.0.4 | MIT | Citar |
| FairFace | CC BY 4.0 | Solo se usaron promedios; se cita |
| Logo de la barbería | De ellos | Permiso escrito |
