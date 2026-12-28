# Poner BarberSistem en la página de la barbería

Su página ya usa Firebase Hosting. Así queda en su mismo dominio, sin tocar las citas:

1. `npm run construir` en este repositorio.
2. Copiar **el contenido** de `dist/web/` a una carpeta `estilo/` dentro de la carpeta pública de su proyecto.
3. En su `index.html`, dentro de `<div class="choice-buttons">` de la pantalla `screen-choice`, pegar lo de `boton.html`.
4. En `web/js/barberia.js` de aquí, poner en `enlace` la dirección final (`https://barbershopofkings-20d29.web.app/estilo/`) y volver a construir.
5. `firebase deploy --only hosting`.

Usa las clases que su página ya tiene (`btn btn-choice`), así que toma su mismo estilo. Si su `firebase.json` define un encabezado `Permissions-Policy`, debe permitir `camera=(self)`.

Mientras tanto, el botón también puede apuntar a la dirección de GitHub Pages.
