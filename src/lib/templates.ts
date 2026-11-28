import type { Exercise } from '../store/useRoutineStore';

export type TemplateExercise = Omit<Exercise, 'id'>;

export interface TemplateRoutine {
  name: string;
  exercises: TemplateExercise[];
}

export interface TemplatePlan {
  id: string;
  name: string;
  frequency: string;
  description: string;
  routines: TemplateRoutine[];
}

const ex = (name: string, sets: number, reps: number, restTime: number): TemplateExercise => ({
  name,
  sets,
  reps,
  restTime,
});

export const TEMPLATE_PLANS: TemplatePlan[] = [
  {
    id: 'full-body',
    name: 'FULL BODY',
    frequency: '3 dias por semana (ex: seg, qua, sex)',
    description:
      'Uma ficha só, que treina o corpo inteiro em cada dia. É a opção mais simples pra começar: você repete o mesmo treino e descansa um dia entre eles.',
    routines: [
      {
        name: 'Full Body',
        exercises: [
          ex('Leg press 45°', 3, 12, 90),
          ex('Supino reto (máquina ou halteres)', 3, 12, 75),
          ex('Puxada frontal', 3, 12, 75),
          ex('Desenvolvimento com halteres', 3, 12, 60),
          ex('Remada sentada', 3, 12, 60),
          ex('Cadeira extensora', 3, 12, 60),
          ex('Mesa flexora', 3, 12, 60),
          ex('Abdominal no solo', 3, 15, 45),
        ],
      },
    ],
  },
  {
    id: 'abc',
    name: 'ABC',
    frequency: '3 dias por semana (A, B e C em dias alternados)',
    description:
      'Três fichas, uma por dia: A treina peito e tríceps, B treina costas e bíceps, C treina pernas e ombros. Cada músculo recebe um treino mais focado.',
    routines: [
      {
        name: 'A - Peito e Tríceps',
        exercises: [
          ex('Supino reto', 3, 10, 90),
          ex('Supino inclinado com halteres', 3, 10, 90),
          ex('Crucifixo na máquina (peck deck)', 3, 12, 60),
          ex('Tríceps na polia (corda)', 3, 12, 60),
          ex('Tríceps testa', 3, 12, 60),
        ],
      },
      {
        name: 'B - Costas e Bíceps',
        exercises: [
          ex('Puxada frontal', 3, 10, 90),
          ex('Remada baixa', 3, 10, 90),
          ex('Remada unilateral com halter', 3, 10, 60),
          ex('Rosca direta', 3, 12, 60),
          ex('Rosca martelo', 3, 12, 60),
        ],
      },
      {
        name: 'C - Pernas e Ombros',
        exercises: [
          ex('Agachamento', 3, 10, 90),
          ex('Leg press 45°', 3, 12, 90),
          ex('Cadeira extensora', 3, 12, 60),
          ex('Mesa flexora', 3, 12, 60),
          ex('Panturrilha em pé', 4, 15, 45),
          ex('Desenvolvimento com halteres', 3, 10, 90),
          ex('Elevação lateral', 3, 12, 45),
        ],
      },
    ],
  },
  {
    id: 'ppl',
    name: 'PUSH / PULL / LEGS',
    frequency: '3 dias por semana (Push, Pull e Legs em dias alternados)',
    description:
      'Push treina os músculos que empurram (peito, ombros, tríceps), Pull treina os que puxam (costas, bíceps) e Legs treina as pernas.',
    routines: [
      {
        name: 'Push - Empurrar',
        exercises: [
          ex('Supino reto', 3, 10, 90),
          ex('Supino inclinado com halteres', 3, 10, 90),
          ex('Desenvolvimento com halteres', 3, 10, 90),
          ex('Elevação lateral', 3, 12, 45),
          ex('Tríceps na polia (corda)', 3, 12, 60),
          ex('Tríceps testa', 3, 12, 60),
        ],
      },
      {
        name: 'Pull - Puxar',
        exercises: [
          ex('Puxada frontal', 3, 10, 90),
          ex('Remada baixa', 3, 10, 90),
          ex('Remada unilateral com halter', 3, 10, 60),
          ex('Face pull', 3, 15, 45),
          ex('Rosca direta', 3, 12, 60),
          ex('Rosca martelo', 3, 12, 60),
        ],
      },
      {
        name: 'Legs - Pernas',
        exercises: [
          ex('Agachamento', 3, 10, 90),
          ex('Leg press 45°', 3, 12, 90),
          ex('Cadeira extensora', 3, 12, 60),
          ex('Mesa flexora', 3, 12, 60),
          ex('Stiff com halteres', 3, 12, 75),
          ex('Panturrilha em pé', 4, 15, 45),
          ex('Abdominal no solo', 3, 15, 45),
        ],
      },
    ],
  },
];
