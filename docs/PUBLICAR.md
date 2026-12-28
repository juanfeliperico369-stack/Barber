# Publicar

## Web
Al unir a `main`, `.github/workflows/publicar.yml` prueba, construye y publica en GitHub Pages: `https://juanfeliperico369-stack.github.io/Barber/`. En Settings, Pages, la fuente debe ser **GitHub Actions**.

## En la página de la barbería
Ver `integracion/README.md`.

## Android
```bash
npm run construir && cd android && gradle assembleRelease bundleRelease
```
- Sin llave, el APK sale firmado con la llave de pruebas de la máquina: sirve para instalarlo y mirarlo, **no para Play**. Para pasar después a la versión oficial hay que desinstalarlo.
- Crear la llave oficial, una vez, en el computador del autor:
```bash
keytool -genkeypair -v -keystore barbersistem.jks -alias barbersistem -keyalg RSA -keysize 4096 -validity 10000
```
- Compilar con `BS_LLAVE` (ruta), `BS_CLAVE` y `BS_ALIAS`.
- La app no pide permiso de internet: es la mejor prueba para la ficha de «Seguridad de los datos» de Play (no recoge ni comparte).

## Llaves, claves y secretos
**Hoy el proyecto no usa ninguno.** Este documento dice qué existirá, nunca su valor.

| Secreto | Para qué | Dónde se guarda |
|---|---|---|
| `barbersistem.jks` y su clave | Firmar el APK. Si se pierde, no se puede actualizar la app | Gestor de contraseñas y copia fuera de línea |
| Cuenta de Google Play | Publicar | Del autor, con verificación en dos pasos |
| Acceso a Firebase de la barbería | Subir `estilo/` | De la barbería; no se pide aquí |

## El archivo privado (qué es cada cosa)
Lo que debe vivir fuera del repositorio público, en una carpeta privada del autor:
- `llaves/`: la llave de Android y su clave.
- `contratos/`: permiso del logo y acuerdo con la barbería.
- `registro/`: radicados de la DNDA y la SIC.
- `clientes/`: permisos de imagen de quienes salgan en redes.
- `cuentas.txt` **no**: las claves van en un gestor de contraseñas.
