# Investigación

Cada punto separa **lo que casi todos saben** de **lo poco conocido**, y dice qué cambió en la app. Lo que no se pudo comprobar está marcado.

## 1. Forma del rostro
- **Conocido:** hay siete formas y un corte para cada una.
- **Poco conocido:** casi no hay experimentos que prueben esa regla; en las búsquedas no apareció ninguno sobre cómo un corte cambia la forma percibida de la cara en hombres. Es tradición de oficio. Además, clasificar es difícil: un estudio reporta entre 65 % y 71 % de acierto con medidas de puntos y cerca de 80 % con redes neuronales ([arXiv 1911.07916](https://arxiv.org/pdf/1911.07916)).
- **En la app:** nadie es «una» forma. Se muestra una mezcla con porcentajes, la forma pesa menos que la textura del pelo, y se dice en pantalla que es una guía, no una ley.

## 2. Calibración propia (28-dic-2026)
Los libros dan proporciones medidas con calibrador, que no sirven para los puntos de MediaPipe. Se midió una muestra del conjunto público [FairFace](https://huggingface.co/datasets/HuggingFaceM4/FairFace) (CC BY 4.0): 2.380 fotos de adultos de siete poblaciones, 2.147 con rostro detectado y **687 bien de frente**.

| Medida (÷ ancho de pómulos) | Media | Desviación | Rango entre medias de las 7 poblaciones |
|---|---|---|---|
| Largo | 1,164 | 0,069 | 1,143 a 1,188 |
| Frente | 0,841 | 0,026 | 0,836 a 0,852 |
| Mandíbula | 0,808 | 0,022 | 0,802 a 0,814 |
| Mentón | 0,457 | 0,024 | 0,449 a 0,465 |
| Ángulo de la mandíbula | 152,5° | 3,8° | 151,2° a 154,3° |

- **Poco conocido:** dentro de cada población hay más variación que entre poblaciones. Por eso la app usa una sola escala y nunca pregunta ni adivina origen, sexo ni edad.
- **Límites:** son fotos tomadas de internet, con lentes y gestos distintos; no es una muestra de Medellín. Inclinar la cabeza cambia la medida, y por eso el escáner exige mirar de frente y toma la mediana de doce cuadros. La nitidez de las siete formas la definimos nosotros: no hay una referencia externa que diga si acierta.

## 3. Psicología de la apariencia
- **Barba.** Conocido: da masculinidad. Poco conocido: con más de 8.000 mujeres, el atractivo sexual fue mayor con barba de pocos días, mientras la masculinidad subía con más barba ([Dixson y otros, 2016](https://academic.oup.com/jeb/article/29/11/2311/7381501)). Y la barba disimula el tamaño de la mandíbula: el tamaño importa sobre todo en rostros afeitados ([2017](https://eprints.gla.ac.uk/147936/1/147936.pdf)). Son promedios de grupos, no una verdad para cada persona.
- **Pelo y salud percibida.** El peinado cambia sobre todo cuán sana se ve una persona ([Meskó y Bereczkei, 2004](https://link.springer.com/article/10.1007/s12110-004-1008-6); solo rostros femeninos).
- **Demasiadas opciones cansan.** Idea conocida en psicología, aunque sus experimentos se han repetido con resultados mixtos. La app muestra tres caminos (seguro, distinto, atrevido) y deja la lista completa a un toque.
- **Sin nota de belleza.** Una app que califica caras hace daño y no ayuda a cortar. No hay puntaje de atractivo ni «defectos»: hay razones a favor y cosas para tener en cuenta.
- **No se afirma «neurociencia»**: no se encontró evidencia que conecte un corte con efectos cerebrales medibles y útiles aquí.

## 4. Salud en la silla
- **Conocido:** la barbería es higiene y estilo. **Poco conocido:**
  - Un ensayo con 319 clientes de 52 barberías, publicado en el NEJM en 2018, bajó de forma marcada la presión con farmacéuticos en la barbería ([registro](https://drum.lib.umd.edu/items/cd499372-1dc1-4810-994f-545a381e5149), [seguimiento a 12 meses](https://pmc.ncbi.nlm.nih.gov/articles/PMC6917481)).
  - Peluqueros y barberos ven lunares que el cliente no ve; en una revisión, detectaron el 10 % de los melanomas invasivos de cuero cabelludo y cuello de un centro ([revisión](https://profiles.wustl.edu/en/publications/invasive-scalp-melanoma-role-for-enhanced-detection-through-profe/)). Solo el 5 % de una encuesta británica tenía formación ([Portsmouth, 2025](https://www.port.ac.uk/news-events-and-blogs/news/portsmouth-study-finds-hairdressers-could-help-spot-early-signs-of-skin-cancer)).
  - Hay brotes de tiña por *Trichophyton tonsurans* en jóvenes tras cortes en barberías ([Cerdeña, 2025](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11766191/)). Son series pequeñas; la higiene de la máquina es la explicación más repetida.
  - Granitos al afeitar: pelo húmedo, a favor, sin estirar la piel, o dejar la barba crecer ([AAD](https://www.aad.org/public/everyday-care/skin-care-basics/hair/razor-bump-prevention), [AAFP](https://www.aafp.org/pubs/afp/issues/2013/0615/p859.html)).
- **En la app:** se pregunta, no se diagnostica por foto. Un lunar que cambia, un hueco redondo, una mancha que se descama o una herida que no cierra llevan a consulta médica. Lo que se marca no se guarda ni viaja en el código del barbero.
- **Conocimiento general sin fuente revisada en esta ronda:** 50 a 100 pelos al día, uno de cada diez en reposo, 1 a 1,25 cm de crecimiento al mes, calvicie por tracción. Que lo lea un dermatólogo antes de publicar en tiendas.

## 5. Proyectos parecidos
| Qué hay | Qué se aprendió | Qué hacemos distinto |
|---|---|---|
| Apps de «pruébate un corte» ([Haircut AI](https://apps.apple.com/us/app/id6740768797), [HairMatch AI](https://apps.apple.com/app/id6761456212) y decenas más) | La gente quiere verse antes. Cobran por créditos o suscripción (una pide US$7,99 por semana) | Sin subir la foto, sin créditos, y termina en una ficha que un barbero sí puede cortar |
| Agendas ([Booksy](https://biz.booksy.com/es-mx/pricing), [Fresha](https://www.fresha.com/es-MX/blog/fresha-vs-booksy), [AgendaPro](https://agendapro.com/co/barberia/software-para-barberias)) | La barbería paga por citas y clientes, no por consejo | Nos sumamos a su agenda, no la reemplazamos |
| [MediaPipe](https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker) (código abierto) | 478 puntos del rostro y máscara de pelo, dentro del navegador | Es el único motor ajeno; todo lo demás es propio |

El hueco: las apps muestran una foto bonita que nadie sabe cortar, y las agendas no aconsejan.

## 6. Por qué un dibujo y no una foto falsa
Una imagen generada promete un resultado exacto que el pelo real quizá no dé, y suele exigir subir la cara a un servidor. La tinta muestra la silueta, que es lo que el barbero controla, y nadie la confunde con una promesa.
