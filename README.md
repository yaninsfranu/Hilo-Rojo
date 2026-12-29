# Hilo Rojo — Estudio para escritores

Aplicación web interactiva para escritores con modo claro y oscuro, telaraña visual de personajes con hilos personalizables, organización de tramas y capítulos, filtros tipo bloc de notas y logros diarios de escritura.

Todos los datos se guardan localmente en el navegador (`localStorage`), por lo que no requiere servidor ni base de datos.

## Publicar en GitHub Pages

1. Sube este proyecto a un repositorio de GitHub (rama `main`).
2. En el repositorio, ve a **Settings → Pages**.
3. En **Build and deployment → Source**, elige **GitHub Actions**.
4. GitHub ejecutará automáticamente el flujo **Deploy to GitHub Pages** y publicará el enlace para compartirlo (también puedes lanzarlo manualmente desde la pestaña **Actions**).

## Desarrollo local

```bash
npm install
npm run dev
```

Para generar la versión de producción:

```bash
npm run build
```
