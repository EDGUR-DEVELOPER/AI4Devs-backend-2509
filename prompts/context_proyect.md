# Análisis de Arquitectura del Backend - Sistema ATS (Applicant Tracking System)

## 1. Resumen del Stack Tecnológico

| Categoría | Tecnología Detectada | Propósito Inferido |
| :--- | :--- | :--- |
| Lenguaje | TypeScript | Tipado estático y desarrollo escalable |
| Framework | Express.js | Servidor HTTP y manejo de rutas |
| Base de Datos | PostgreSQL (via Prisma) | Persistencia relacional de datos |
| ORM | Prisma | Abstracción de base de datos y migraciones |
| Validación | Custom Validator | Validación de datos de entrada |
| Testing | Jest | Framework de pruebas unitarias |
| Linting/Formatting | ESLint + Prettier | Calidad y consistencia de código |
| Librerías Clave | Multer (inferido por fileUploadService) | Subida de archivos (CVs/Resumes) |

## 2. Análisis de Lógica de Negocio

**Dominio del Problema:** 

Este backend implementa un **Sistema de Seguimiento de Candidatos (ATS)** para gestionar procesos de reclutamiento empresarial. El sistema permite a las empresas publicar posiciones laborales, recibir aplicaciones de candidatos, gestionar currículums, y coordinar flujos de entrevistas estructurados con múltiples etapas. Soporta la gestión completa del ciclo de vida de la contratación desde la postulación hasta la evaluación final.

**Entidades Principales:**

* **Candidate (Candidato):** Representa a los postulantes. Almacena información personal, historial educativo (Education), experiencia laboral (WorkExperience) y currículums (Resume). Es la entidad central del proceso de reclutamiento.

* **Company (Empresa):** Organizaciones que publican ofertas laborales. Tienen empleados (Employee) y posiciones abiertas (Position).

* **Position (Posición/Vacante):** Ofertas de trabajo publicadas por empresas. Están vinculadas a múltiples aplicaciones de candidatos.

* **Application (Aplicación):** Representa la postulación de un candidato a una posición específica. Actúa como entidad pivot entre Candidate y Position.

* **Interview (Entrevista):** Eventos de evaluación asociados a una aplicación específica. Siguen un flujo estructurado (InterviewFlow).

* **InterviewFlow (Flujo de Entrevista):** Define el proceso de entrevistas para una posición, compuesto por múltiples pasos (InterviewStep) de diferentes tipos (InterviewType).

* **Employee (Empleado):** Usuarios internos de la empresa que gestionan el proceso de reclutamiento.

* **Resume (Currículum):** Documentos adjuntos por candidatos, gestionados por el servicio de carga de archivos.

* **Education & WorkExperience:** Detalles del historial académico y profesional de los candidatos.

## 3. Catálogo de Endpoints Detectados

**Nota:** Basándome en la estructura del proyecto y los archivos de rutas/controladores disponibles:

| Método | Ruta (Endpoint) | Función/Propósito | Inputs Clave (Body/Params) |
| :--- | :--- | :--- | :--- |
| POST | `/candidates` | Crear nuevo candidato en el sistema | JSON: `firstName`, `lastName`, `email`, `phone`, `address`, `educations[]`, `workExperiences[]`, `resumes[]` |
| GET | `/candidates` | Listar todos los candidatos (posible paginación) | Query params: `page`, `limit` (inferido) |
| GET | `/candidates/:id` | Obtener detalles de un candidato específico | Param: `id` (UUID del candidato) |
| PUT | `/candidates/:id` | Actualizar información de un candidato | Param: `id`, Body: campos actualizables del candidato |
| POST | `/candidates/:id/resume` | Subir currículum para un candidato | Param: `id`, FormData: archivo (PDF/DOC) |
| GET | `/candidates/:id/applications` | Listar aplicaciones de un candidato | Param: `id` |

**Endpoints Inferidos (no confirmados en archivos adjuntos, pero lógica esperada por el dominio):**

| Método | Ruta (Endpoint) | Función/Propósito | Inputs Clave (Body/Params) |
| :--- | :--- | :--- | :--- |
| POST | `/positions` | Crear nueva posición laboral | JSON: `title`, `description`, `companyId`, `interviewFlowId` |
| GET | `/positions` | Listar posiciones disponibles | Query: filtros por empresa, estado |
| POST | `/applications` | Postular candidato a posición | JSON: `candidateId`, `positionId` |
| GET | `/applications/:id` | Detalle de una aplicación | Param: `id` |
| PUT | `/applications/:id/status` | Actualizar estado de aplicación | Param: `id`, Body: `status` |
| POST | `/interviews` | Programar entrevista para aplicación | JSON: `applicationId`, `interviewStepId`, `scheduledDate` |

---

## 4. Observaciones Arquitectónicas

**Patrón de Arquitectura:** Arquitectura en capas (Layered Architecture)
- **Presentation Layer:** Controllers manejan HTTP requests/responses
- **Application Layer:** Services contienen lógica de negocio y orquestación
- **Domain Layer:** Models definen entidades y reglas de negocio
- **Data Layer:** Prisma ORM gestiona persistencia

**Puntos Destacables:**
- ✅ Separación clara de responsabilidades (SoC)
- ✅ Uso de TypeScript para type safety
- ✅ Validación centralizada a través de validator personalizado
- ✅ Migraciones versionadas de base de datos
- ⚠️ Falta documentación OpenAPI completa (solo `api-spec.yaml` presente)
- ⚠️ No se detecta capa de autenticación/autorización explícita