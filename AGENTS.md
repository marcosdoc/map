# Instrucciones del repositorio

## Git

- Haz todos los commits de trabajo en ramas temáticas.
- No hagas commits directamente en `main`. En `main` solo se permiten commits de merge desde otras ramas.
- Divide las modificaciones en grupos coherentes y commits pequeños. Evita mezclar cambios independientes en un commit gigante.
- Conserva los commits individuales al integrar las ramas; utiliza merges sin squash.
- Cuando el usuario diga «aplica los cambios», haz commits pequeños y coherentes en la rama de trabajo, intégrala mediante merge sin squash en `features`, integra `features` mediante merge en `main` y haz push de las ramas de trabajo, `features` y `main`. Esta orden constituye autorización explícita para la integración y el push a `main`.
- Crea las ramas de trabajo `feature/*` a partir de `features` e intégralas mediante merge en `features`. No las integres directamente en `main`.
- Integra `features` en `main` solo cuando el usuario lo autorice explícitamente. Una petición de commit, push o publicación de archivos no implica esa autorización; la orden «aplica los cambios» sí la concede.
- Antes de cada commit, revisa todos los archivos y cambios que se van a incluir para detectar secretos.
- Si detectas un secreto, aborta la operación de commit y comunícalo por el chat, indicando el archivo afectado sin revelar el valor del secreto. No incluyas el secreto en ningún commit.
