import { Candidate } from '../../domain/models/Candidate';
import { validateCandidateData } from '../validator';
import { Education } from '../../domain/models/Education';
import { WorkExperience } from '../../domain/models/WorkExperience';
import { Resume } from '../../domain/models/Resume';

export const addCandidate = async (candidateData: any) => {
    try {
        validateCandidateData(candidateData); // Validar los datos del candidato
    } catch (error: any) {
        throw new Error(error);
    }

    const candidate = new Candidate(candidateData); // Crear una instancia del modelo Candidate
    try {
        const savedCandidate = await candidate.save(); // Guardar el candidato en la base de datos
        const candidateId = savedCandidate.id; // Obtener el ID del candidato guardado

        // Guardar la educación del candidato
        if (candidateData.educations) {
            for (const education of candidateData.educations) {
                const educationModel = new Education(education);
                educationModel.candidateId = candidateId;
                await educationModel.save();
                candidate.education.push(educationModel);
            }
        }

        // Guardar la experiencia laboral del candidato
        if (candidateData.workExperiences) {
            for (const experience of candidateData.workExperiences) {
                const experienceModel = new WorkExperience(experience);
                experienceModel.candidateId = candidateId;
                await experienceModel.save();
                candidate.workExperience.push(experienceModel);
            }
        }

        // Guardar los archivos de CV
        if (candidateData.cv && Object.keys(candidateData.cv).length > 0) {
            const resumeModel = new Resume(candidateData.cv);
            resumeModel.candidateId = candidateId;
            await resumeModel.save();
            candidate.resumes.push(resumeModel);
        }
        return savedCandidate;
    } catch (error: any) {
        if (error.code === 'P2002') {
            // Unique constraint failed on the fields: (`email`)
            throw new Error('The email already exists in the database');
        } else {
            throw error;
        }
    }
};

export const findCandidateById = async (id: number): Promise<Candidate | null> => {
    try {
        const candidate = await Candidate.findOne(id); // Cambio aquí: pasar directamente el id
        return candidate;
    } catch (error) {
        console.error('Error al buscar el candidato:', error);
        throw new Error('Error al recuperar el candidato');
    }
};

/**
 * Obtiene candidatos con información para el tablero Kanban de una posición específica
 * @param positionId - ID de la posición
 * @returns Array de candidatos con información de su aplicación y score promedio
 */
export const getCandidatesForPosition = async (positionId: number) => {
    const { PrismaClient } = require('@prisma/client');
    const prisma = new PrismaClient();

    try {
        const applications = await prisma.application.findMany({
            where: {
                positionId: positionId
            },
            include: {
                candidate: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true
                    }
                },
                interviews: {
                    select: {
                        score: true
                    }
                },
                interviewStep: {
                    select: {
                        name: true
                    }
                }
            }
        });

        // Mapear los resultados al formato esperado
        interface Interview {
            score: number | null;
        }

        interface InterviewStep {
            name: string;
        }

        interface CandidateInfo {
            id: number;
            firstName: string;
            lastName: string;
        }

        interface Application {
            id: number;
            candidate: CandidateInfo;
            interviews: Interview[];
            interviewStep: InterviewStep;
        }

        interface CandidateData {
            fullName: string;
            currentStep: string;
            averageScore: number;
            applicationId: number;
            candidateId: number;
        }

                const candidatesData: CandidateData[] = applications.map((app: Application) => {
                    const scores: number[] = app.interviews
                        .map((interview: Interview) => interview.score)
                        .filter((score: number | null): score is number => score !== null);
                    
                    const averageScore: number = scores.length > 0 
                        ? scores.reduce((acc: number, score: number) => acc + score, 0) / scores.length 
                        : 0;

                    return {
                        fullName: `${app.candidate.firstName} ${app.candidate.lastName}`,
                        currentStep: app.interviewStep.name,
                        averageScore: Math.round(averageScore * 100) / 100,
                        applicationId: app.id,
                        candidateId: app.candidate.id
                    };
                });

        return candidatesData;
    } catch (error) {
        console.error('Error al obtener candidatos para la posición:', error);
        throw new Error('Error al recuperar los candidatos');
    } finally {
        await prisma.$disconnect();
    }
};

/**
 * Actualiza la etapa actual de una aplicación
 * @param candidateId - ID del candidato
 * @param positionId - ID de la posición
 * @param newStage - ID del nuevo paso de entrevista
 * @returns Aplicación actualizada o null si no se encuentra
 */
export const updateApplicationStage = async (
    candidateId: number, 
    positionId: number, 
    newStage: number
) => {
    const { PrismaClient } = require('@prisma/client');
    const prisma = new PrismaClient();

    try {
        // Buscar la aplicación activa para este candidato y posición
        const application = await prisma.application.findFirst({
            where: {
                candidateId: candidateId,
                positionId: positionId
            }
        });

        if (!application) {
            return null;
        }

        // Verificar que el nuevo paso de entrevista existe
        const interviewStep = await prisma.interviewStep.findUnique({
            where: {
                id: newStage
            }
        });

        if (!interviewStep) {
            throw new Error('Interview step not found');
        }

        // Actualizar el paso actual de la aplicación
        const updatedApplication = await prisma.application.update({
            where: {
                id: application.id
            },
            data: {
                currentInterviewStep: newStage
            },
            include: {
                candidate: {
                    select: {
                        firstName: true,
                        lastName: true
                    }
                },
                interviewStep: {
                    select: {
                        name: true
                    }
                }
            }
        });

        return updatedApplication;
    } catch (error) {
        console.error('Error al actualizar la etapa de la aplicación:', error);
        throw error;
    } finally {
        await prisma.$disconnect();
    }
};
