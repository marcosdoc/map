# Instrucciones del repositorio

## Ciberseguridad

- La ciberseguridad es la máxima prioridad técnica del proyecto y un requisito de aceptación de todo el código nuevo o modificado. Si una solución compromete la seguridad, corrígela antes de priorizar funcionalidad, estética, rendimiento o rapidez de entrega.
- Aplica seguridad desde el diseño, mínimos privilegios y valores seguros por defecto. Ante errores, conserva las restricciones de seguridad y evita exponer información sensible.
- Trata las entradas del usuario, los archivos y las respuestas de servicios externos como datos no confiables. Valida su tipo, formato, tamaño y uso antes de procesarlos; evita inyecciones y no insertes contenido no confiable como HTML ni lo ejecutes como código.
- Mantén secretos, credenciales y permisos privilegiados fuera del código, del cliente web, de los datos públicos, de las URL y de los registros. Utiliza mecanismos de configuración y almacenamiento apropiados, sin incluir valores sensibles en el repositorio.
- Reduce las dependencias y los permisos a los necesarios. Revisa las versiones y los avisos de seguridad de las dependencias afectadas por cada cambio; utiliza bibliotecas mantenidas y mecanismos de seguridad establecidos, sin inventar criptografía propia.
- No desactives validaciones, controles de acceso, comprobaciones TLS ni análisis SAST o SCA para conseguir que una función o una comprobación pase. Corrige la causa y documenta cualquier limitación pendiente.
- Antes de cada commit, revisa las implicaciones de seguridad de los cambios y ejecuta las comprobaciones pertinentes al riesgo. Si detectas una vulnerabilidad en el cambio, corrígela antes de integrarlo; comunica los bloqueos sin revelar secretos ni datos sensibles.

## Git

- Haz todos los commits de trabajo en ramas temáticas.
- Antes de crear una rama, revisa las existentes y reutiliza una de contexto similar si el cambio encaja en ella, aunque ya se haya integrado anteriormente. Por ejemplo, reutiliza una rama de mantenimiento de `.gitignore` para nuevas modificaciones de ese archivo. Crea una rama nueva solo cuando ninguna existente sea adecuada.
- No hagas commits directamente en `main`. En `main` solo se permiten commits de merge desde otras ramas.
- Divide las modificaciones en grupos coherentes y commits pequeños. Evita mezclar cambios independientes en un commit gigante.
- Conserva los commits individuales al integrar las ramas; utiliza merges sin squash.
- Cuando el usuario diga «aplica los cambios», haz commits pequeños y coherentes en la rama de trabajo, intégrala mediante merge sin squash en `features`, integra `features` mediante merge en `main` y haz push de las ramas de trabajo, `features` y `main`. Esta orden constituye autorización explícita para la integración y el push a `main`.
- Cuando sea necesaria una rama nueva, crea la rama de trabajo `feature/*` a partir de `features`. Al reutilizar una rama, actualízala desde `features` conservando sus commits. Integra las ramas de trabajo mediante merge en `features`; no las integres directamente en `main`.
- Integra `features` en `main` solo cuando el usuario lo autorice explícitamente. Una petición de commit, push o publicación de archivos no implica esa autorización; la orden «aplica los cambios» sí la concede.
- Antes de cada commit, revisa todos los archivos y cambios que se van a incluir para detectar secretos.
- Si detectas un secreto, aborta la operación de commit y comunícalo por el chat, indicando el archivo afectado sin revelar el valor del secreto. No incluyas el secreto en ningún commit.

## JavaScript

- Usa el prefijo `app` en las funciones propias con nombre, incluidas las exportadas, las auxiliares privadas y los métodos de las APIs propias.
- Importa los módulos propios mediante espacios de nombres con alias terminados en `_` (por ejemplo `metro_` o `clock_`) y llama a sus funciones con la forma `metro_.appCreateMetroNetwork(...)`. En importaciones dinámicas y CommonJS, conserva igualmente el objeto del módulo bajo ese alias.
- Conserva los nombres de las APIs externas, las constantes y los datos; no cambies las firmas exigidas por librerías ni por el navegador para aplicar esta convención.
