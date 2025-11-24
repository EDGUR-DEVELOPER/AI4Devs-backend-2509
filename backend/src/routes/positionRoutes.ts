import { Router } from 'express';
import { getCandidatesByPositionController } from '../presentation/controllers/candidateController';

const router = Router();

/**
 * GET /positions/:id/candidates
 * Obtiene todos los candidatos asociados a una posición específica
 * Devuelve información para el tablero Kanban (fullName, currentStep, averageScore, etc.)
 */
router.get('/:id/candidates', getCandidatesByPositionController);

export default router;
