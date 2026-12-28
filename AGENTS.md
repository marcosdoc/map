# Instrucciones del repositorio

## Git

- Haz todos los commits de trabajo en ramas temáticas.
- No hagas commits directamente en `main`. En `main` solo se permiten commits de merge desde otras ramas.
- Divide las modificaciones en grupos coherentes y commits pequeños. Evita mezclar cambios independientes en un commit gigante.
- Conserva los commits individuales al integrar las ramas; utiliza merges sin squash.
- Cuando el usuario diga «aplica los cambios», haz commits pequeños y coherentes en la rama de trabajo y luego intégrala mediante merge en `features`. Esta expresión por sí sola no autoriza el merge a `main`.
- Crea las ramas de trabajo `feature/*` a partir de `features` e intégralas mediante merge en `features`. No las integres directamente en `main`.
- Integra `features` en `main` solo cuando el usuario lo autorice explícitamente. Una petición de commit, push o publicación de archivos no implica esa autorización.
- Antes de cada commit, revisa todos los archivos y cambios que se van a incluir para detectar secretos.
- Si detectas un secreto, aborta la operación de commit y comunícalo por el chat, indicando el archivo afectado sin revelar el valor del secreto. No incluyas el secreto en ningún commit.
