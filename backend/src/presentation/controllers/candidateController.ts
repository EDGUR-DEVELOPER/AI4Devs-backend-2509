import { Request, Response } from 'express';
import { addCandidate, findCandidateById, getCandidatesForPosition, updateApplicationStage } from '../../application/services/candidateService';

export const addCandidateController = async (req: Request, res: Response) => {
    try {
        const candidateData = req.body;
        const candidate = await addCandidate(candidateData);
        res.status(201).json({ message: 'Candidate added successfully', data: candidate });
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: 'Error adding candidate', error: error.message });
        } else {
            res.status(400).json({ message: 'Error adding candidate', error: 'Unknown error' });
        }
    }
};

export const getCandidateById = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const candidate = await findCandidateById(id);
        if (!candidate) {
            return res.status(404).json({ error: 'Candidate not found' });
        }
        res.json(candidate);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

export const getCandidatesByPositionController = async (req: Request, res: Response) => {
    try {
        const positionId = parseInt(req.params.id);
        if (isNaN(positionId)) {
            return res.status(400).json({ error: 'Invalid position ID format' });
        }
        
        const candidates = await getCandidatesForPosition(positionId);
        res.json(candidates);
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(500).json({ error: 'Error fetching candidates', message: error.message });
        } else {
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }
};

export const updateCandidateStageController = async (req: Request, res: Response) => {
    try {
        const candidateId = parseInt(req.params.id);
        if (isNaN(candidateId)) {
            return res.status(400).json({ error: 'Invalid candidate ID format' });
        }

        const { newStage, positionId } = req.body;
        
        if (!newStage || !positionId) {
            return res.status(400).json({ error: 'newStage and positionId are required' });
        }

        const positionIdNum = parseInt(positionId);
        if (isNaN(positionIdNum)) {
            return res.status(400).json({ error: 'Invalid position ID format' });
        }

        const newStageNum = parseInt(newStage);
        if (isNaN(newStageNum)) {
            return res.status(400).json({ error: 'Invalid newStage format' });
        }

        const updatedApplication = await updateApplicationStage(candidateId, positionIdNum, newStageNum);
        
        if (!updatedApplication) {
            return res.status(404).json({ error: 'Application not found for this candidate and position' });
        }

        res.json({ message: 'Stage updated successfully', data: updatedApplication });
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(500).json({ error: 'Error updating stage', message: error.message });
        } else {
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }
};

export { addCandidate };