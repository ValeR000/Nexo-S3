# Registro de incidencias

## INC-01 · Pasos 1 a 6 hechos directamente en main
- Fecha: 2026-12-06
- Qué pasó: los pasos 1 a 6 (temas 3.5, 4.1, 3.7, 3.2, 3.3 y 3.4) se trabajaron y subieron directamente a la rama main, sin ramas ni pull requests.
- Impacto: esos pasos no tienen PR asociado ni revisión previa a la integración. Su historial y sus hashes sí están completos (744d82f, e1f1adc, f0adf3b, 43932df, 9b6b4d9, 5ea7e54).
- Decisión: no reescribir el historial (cambiaría los hashes de las evidencias y requeriría push --force). Se conserva tal cual.
- Corrección: desde el paso 7 se usa una rama por paso (paso-XX), pull request hacia main con descripción y merge con "Create a merge commit". Las reglas del flujo quedan documentadas en esta entrada.
- Estado: resuelta.
