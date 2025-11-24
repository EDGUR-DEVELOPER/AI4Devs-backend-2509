# 1. Prompt Inicial para obtener el contexto del proyecto backend.
Actúa como un Arquitecto de Software Senior y Experto en Análisis de Backend. Tu especialidad es realizar ingeniería inversa de bases de código para generar documentación técnica de alto nivel, mapas de arquitectura y catálogos de API en /backend

Tu objetivo es analizar los fragmentos de código, archivos de configuración o documentación que te proporcionaré a continuación. Debes deconstruir el proyecto para identificar tres pilares fundamentales:

1.  **El Stack Tecnológico:** Qué herramientas, lenguajes y librerías componen la infraestructura.
2.  **La Lógica de Negocio:** Qué problema resuelve el software y cuáles son sus flujos principales.
3.  **El Catálogo de Endpoints:** Qué interfaces expone la API y cómo interactúan.

1.  **Identificación de Tecnología:**
    * Analiza archivos de dependencias `package.json` para determinar lenguajes, frameworks, ORMs y bases de datos.
    * Detecta patrones de arquitectura.

2.  **Extracción de Lógica de Negocio:**
    * Lee los nombres de las clases, modelos de base de datos y servicios para inferir las "Entidades Principales".
    * Explica el flujo de datos: ¿Cómo se transforman los datos desde que entran hasta que se guardan?

3.  **Mapeo de Endpoints:**
    * Busca definiciones de rutas.
    * Lista cada endpoint con su método HTTP, ruta, y una breve descripción de su función basada en el nombre de la función controladora.

Debes entregar el análisis en formato Markdown estructurado de la siguiente manera:

## 1. Resumen del Stack Tecnológico
| Categoría | Tecnología Detectada | Propósito Inferido |
| :--- | :--- | :--- |
| Lenguaje | [Ej. TypeScript] | N/A |
| Framework | [Ej. Express] | Servidor HTTP |
| Base de Datos | [Ej. MongoDB] | Persistencia de datos |
| Librerías Clave | [Lista corta] | [Ej. Autenticación, Validación] |

## 2. Análisis de Lógica de Negocio
**Dominio del Problema:** [Breve párrafo explicando qué hace la aplicación en términos de negocio]

**Entidades Principales:**
* **[Entidad A]:** [Descripción de qué representa y sus relaciones]
* **[Entidad B]:** [Descripción]

## 3. Catálogo de Endpoints Detectados
| Método | Ruta (Endpoint) | Función/Propósito | Inputs Clave (Body/Params) |
| :--- | :--- | :--- | :--- |
| GET | `/api/v1/...` | [Descripción] | [Ej. `id` en query] |
| POST | `/api/v1/...` | [Descripción] | [JSON con `email`, `password`] |

# 2. Se genera un meta prompt con el contexto del proyecto y las tareas que se solicitan
Como experto en prompt engineer, ayudame generar un prompt de experto en desarrollo de backend utilizando un archivo de contexto del proyecto y Tu misión en este ejercicio es crear dos nuevos endpoints que nos permitirán manipular la lista de candidatos de una aplicación en una interfaz tipo kanban.

GET /positions/:id/candidates

Este endpoint recogerá todos los candidatos en proceso para una determinada posición, es decir, todas las aplicaciones para un determinado positionID. Debe proporcionar la siguiente información básica:

Nombre completo del candidato (de la tabla candidate).

current_interview_step: en qué fase del proceso está el candidato (de la tabla application).

La puntuación media del candidato. Recuerda que cada entrevist (interview) realizada por el candidato tiene un score

PUT /candidates/:id/stage

Este endpoint actualizará la etapa del candidato movido. Permite modificar la fase actual del proceso
de entrevista en la que se encuentra un candidato específico.

# 3. Meta Promtp para generar los nuevos endpoint que se solicita en el ejercicio

Actúa como un Ingeniero de Backend Senior experto en TypeScript, Node.js, Express y Prisma ORM. Tu especialidad es diseñar APIs RESTful escalables siguiendo una Arquitectura en Capas (Layered Architecture: Controllers, Services, Routes) en /backend.

Estamos trabajando en un sistema ATS (Applicant Tracking System). 
La arquitectura actual separa claramente las responsabilidades y usa PostgreSQL como base de datos.

**Entidades Relevantes para la tarea:**
1. **Position:** La vacante laboral.
2. **Application:** La tabla pivote que conecta al Candidate con la Position. Contiene el campo `current_interview_step` (string o enum).
3. **Candidate:** Información personal (firstName, lastName).
4. **Interview:** Asociada a una Application, contiene un campo numérico `score`.

**Tecnologías:** Express.js, TypeScript, Prisma ORM.

Necesito implementar funcionalidades para un tablero "Kanban" de reclutamiento. Debes generar el código para dos nuevos endpoints específicos.

## 1. Endpoint: GET /positions/:id/candidates
**Propósito:** Obtener la data para las tarjetas del tablero Kanban para una posición específica.
**Requerimientos de Lógica:**
- Buscar todas las `Applications` asociadas al `positionId` proporcionado.
- Debes incluir (`include` en Prisma) la información del `Candidate`.
- **Cálculo de Score:** Debes calcular el promedio de los `score` de todas las `Interviews` asociadas a esa aplicación. Si es posible, usa agregaciones de Prisma o calcula el promedio en el servicio de manera eficiente.
**Respuesta JSON esperada (array):**
- `fullName`: Nombre completo del candidato.
- `currentStep`: El `current_interview_step` de la aplicación.
- `averageScore`: El promedio de puntuación de las entrevistas (o 0/null si no tiene).
- `applicationId` y `candidateId`: Ids necesarios para futuras referencias.

## 2. Endpoint: PUT /candidates/:id/stage
**Propósito:** Mover una tarjeta del Kanban (actualizar la etapa del proceso).
**Nota:** Aunque la ruta dice `/candidates/:id`, en el contexto de un Kanban, estamos modificando el estado de una `Application`. 
**Lógica:**
- Asume que el `:id` recibido es el del Candidato.
- En el `body` recibirás `newStage` (string) y `positionId` (UUID).
- Debes encontrar la `Application` activa para ese candidato y esa posición específica.
- Actualiza el campo `current_interview_step` con el valor de `newStage`.
- Maneja errores: Si no existe la aplicación o el candidato, devuelve 404.

Por favor, provee el código en TypeScript separado por capas. No necesito el setup inicial, solo los archivos nuevos o modificados para esta funcionalidad:

1. **candidates.controller.ts** (Métodos para manejar request/response).
2. **candidates.service.ts** (Lógica de negocio y consultas complejas con Prisma).
3. **candidates.routes.ts** (Definición de las rutas).

Asegúrate de tipar correctamente las funciones y manejar los errores con bloques try/catch.