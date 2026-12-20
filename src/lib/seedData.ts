import type { Difficulty, ExamMode, QuestionType, Subject } from '../types/olympiad';

export interface SampleQuestionSeed {
  id: string;
  order: number;
  prompt: string;
  type: QuestionType;
  options: string[];
  correctAnswer: string;
  points: number;
  explanation: string;
}

export interface SampleQuizSeed {
  id: string;
  title: string;
  description: string;
  subject: Subject;
  mode: ExamMode;
  difficulty: Difficulty;
  durationMinutes: number;
  passingScore: number;
  shuffleQuestions: boolean;
  questions: SampleQuestionSeed[];
}

export const SAMPLE_OLYMPIAD_PACK: SampleQuizSeed[] = [
  {
    id: 'olymp_math_national_2026',
    title: 'National Mathematics Olympiad — Round I',
    description:
      'Number theory, combinatorics, and geometry problems structured for timed national qualification. Fullscreen lock is enforced during the attempt.',
    subject: 'Mathematics',
    mode: 'exam',
    difficulty: 'National',
    durationMinutes: 25,
    passingScore: 60,
    shuffleQuestions: false,
    questions: [
      {
        id: 'm_q1',
        order: 0,
        prompt: 'What is the remainder when 7^2026 is divided by 100?',
        type: 'numeric',
        options: [],
        correctAnswer: '49',
        points: 15,
        explanation:
          'Powers of 7 repeat mod 100 with period 4: 7^1 ≡ 7, 7^2 ≡ 49, 7^3 ≡ 43, 7^4 ≡ 1 (mod 100). Since 2026 = 4 × 506 + 2, 7^2026 ≡ 7^2 = 49 (mod 100).',
      },
      {
        id: 'm_q2',
        order: 1,
        prompt: 'How many positive integers n satisfy the inequality n^2 - 12n + 27 <= 0?',
        type: 'numeric',
        options: [],
        correctAnswer: '7',
        points: 10,
        explanation:
          'Factoring gives (n - 3)(n - 9) <= 0, so 3 <= n <= 9. Counting the integers from 3 to 9 inclusive gives 9 - 3 + 1 = 7 values.',
      },
      {
        id: 'm_q3',
        order: 2,
        prompt:
          'A regular hexagon has side length 4. What is the area of the triangle formed by connecting three alternate vertices?',
        type: 'mcq',
        options: ['8√3', '12√3', '16√3', '24√3'],
        correctAnswer: '1',
        points: 15,
        explanation:
          'Connecting alternate vertices forms an equilateral triangle of side length 4√3. Its area is (√3 / 4) × (4√3)^2 = (√3 / 4) × 48 = 12√3.',
      },
      {
        id: 'm_q4',
        order: 3,
        prompt:
          'In how many ways can 5 distinct Olympiad medals be awarded to 3 finalists if each finalist receives at least 1 medal?',
        type: 'numeric',
        options: [],
        correctAnswer: '150',
        points: 20,
        explanation:
          'By inclusion-exclusion, the number of surjections from a 5-element set to a 3-element set is 3^5 - C(3,1)·2^5 + C(3,2)·1^5 = 243 - 96 + 3 = 150.',
      },
      {
        id: 'm_q5',
        order: 4,
        prompt:
          'If f(x) satisfies 2f(x) + f(1 - x) = x^2 for all real x, what is f(2)?',
        type: 'mcq',
        options: ['1', '3', '7/3', '5/3'],
        correctAnswer: '2',
        points: 20,
        explanation:
          'Substitute x = 2: 2f(2) + f(-1) = 4. Substitute x = -1: 2f(-1) + f(2) = 1. Multiplying the first by 2 and subtracting the second yields 3f(2) = 7, so f(2) = 7/3.',
      },
      {
        id: 'm_q6',
        order: 5,
        prompt: 'What is the sum of all positive divisors of 72?',
        type: 'numeric',
        options: [],
        correctAnswer: '195',
        points: 20,
        explanation:
          '72 = 2^3 × 3^2. The sum-of-divisors function gives σ(72) = (1 + 2 + 4 + 8)(1 + 3 + 9) = 15 × 13 = 195.',
      },
    ],
  },
  {
    id: 'olymp_physics_regional_2026',
    title: 'Physics Olympiad — Mechanics & Optics Exam',
    description:
      'Conceptual and quantitative problems covering kinematics, conservation laws, waves, and geometric optics. Strict countdown and fullscreen proctoring enabled.',
    subject: 'Physics',
    mode: 'exam',
    difficulty: 'Regional',
    durationMinutes: 20,
    passingScore: 60,
    shuffleQuestions: false,
    questions: [
      {
        id: 'p_q1',
        order: 0,
        prompt:
          'A projectile is launched from level ground with initial speed v0 at angle θ = 45°. Neglecting air resistance, what is the ratio of its maximum height to its horizontal range?',
        type: 'mcq',
        options: ['1 : 2', '1 : 4', '1 : 8', '√2 : 4'],
        correctAnswer: '1',
        points: 15,
        explanation:
          'Max height H = v0^2 sin^2(θ) / (2g) and range R = v0^2 sin(2θ) / g. At θ = 45°, sin^2(45°) = 1/2 and sin(90°) = 1, so H/R = (1/4) : 1 = 1 : 4.',
      },
      {
        id: 'p_q2',
        order: 1,
        prompt:
          'A 2 kg block slides down a frictionless incline of vertical height 5 m starting from rest. Using g = 10 m/s^2, what is its speed at the bottom (in m/s)?',
        type: 'numeric',
        options: [],
        correctAnswer: '10',
        points: 15,
        explanation:
          'By conservation of energy: mgh = (1/2)mv^2 => v = √(2gh) = √(2 × 10 × 5) = √100 = 10 m/s.',
      },
      {
        id: 'p_q3',
        order: 2,
        prompt:
          'Light passes from air (n = 1.0) into glass (n = 1.5). If the frequency in air is f, what happens to its frequency and wavelength in glass?',
        type: 'mcq',
        options: [
          'Frequency stays f; wavelength shrinks by a factor of 1.5',
          'Frequency drops by 1.5; wavelength stays constant',
          'Both frequency and wavelength shrink by a factor of 1.5',
          'Frequency increases by 1.5; wavelength stays constant',
        ],
        correctAnswer: '0',
        points: 15,
        explanation:
          'Frequency is determined by the source and stays unchanged across media. Since v = c/n = fλ, wavelength decreases by the refractive index factor n = 1.5.',
      },
      {
        id: 'p_q4',
        order: 3,
        prompt:
          'Two resistors of 6 Ω and 12 Ω are connected in parallel, and that pair is connected in series with a 4 Ω resistor. What is the total equivalent resistance (in Ω)?',
        type: 'numeric',
        options: [],
        correctAnswer: '8',
        points: 15,
        explanation:
          'Parallel pair: R_p = (6 × 12) / (6 + 12) = 72 / 18 = 4 Ω. Adding the 4 Ω resistor in series gives R_total = 4 + 4 = 8 Ω.',
      },
      {
        id: 'p_q5',
        order: 4,
        prompt:
          'A solid disk and a hollow thin hoop of identical mass and radius roll without slipping from rest down the same ramp. Which reaches the bottom first?',
        type: 'mcq',
        options: [
          'The hollow hoop',
          'The solid disk',
          'Both reach at the exact same time',
          'Depends on the ramp angle',
        ],
        correctAnswer: '1',
        points: 20,
        explanation:
          'Acceleration down the ramp is g sin(θ) / (1 + I/(mR^2)). The solid disk has a smaller moment factor (1/2 vs 1), so it accelerates faster and reaches the bottom first.',
      },
      {
        id: 'p_q6',
        order: 5,
        prompt:
          'An ideal gas undergoes an isothermal expansion, doubling its volume. How does the absolute pressure change?',
        type: 'short',
        options: [],
        correctAnswer: 'halved',
        points: 20,
        explanation:
          'By Boyle’s law (PV = constant at constant temperature), doubling V requires P to be halved.',
      },
    ],
  },
  {
    id: 'olymp_informatics_sprint',
    title: 'Informatics & Algorithms — Practice Sprint',
    description:
      'Practice quiz covering time complexity, graph invariants, dynamic programming, and bit manipulation with instant solution grading.',
    subject: 'Informatics',
    mode: 'quiz',
    difficulty: 'International',
    durationMinutes: 15,
    passingScore: 70,
    shuffleQuestions: true,
    questions: [
      {
        id: 'i_q1',
        order: 0,
        prompt:
          'What is the worst-case time complexity of building a binary heap from an unsorted array of n elements using bottom-up heapify?',
        type: 'mcq',
        options: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(log n)'],
        correctAnswer: '0',
        points: 15,
        explanation:
          'Half the nodes are leaves (height 0), a quarter at height 1, etc. The total work ∑(n / 2^(h+1)) · h converges to O(n).',
      },
      {
        id: 'i_q2',
        order: 1,
        prompt:
          'How many edges are in any tree with 42 vertices?',
        type: 'numeric',
        options: [],
        correctAnswer: '41',
        points: 10,
        explanation: 'Every connected acyclic graph (tree) with V vertices has exactly V - 1 = 41 edges.',
      },
      {
        id: 'i_q3',
        order: 2,
        prompt:
          'Which bitwise expression evaluates to 16 when applied to x = 22 (binary 10110) to isolate its highest set bit?',
        type: 'mcq',
        options: ['x & -x', 'x ^ (x - 1)', '1 << floor(log2(x))', 'x & (x - 1)'],
        correctAnswer: '2',
        points: 20,
        explanation:
          'floor(log2(22)) = 4, and 1 << 4 = 16. Note that x & -x isolates the lowest set bit (2), while x & (x - 1) clears the lowest set bit (20).',
      },
      {
        id: 'i_q4',
        order: 3,
        prompt:
          'Which shortest-path algorithm safely handles negative edge weights (without negative cycles) in O(VE) time?',
        type: 'short',
        options: [],
        correctAnswer: 'Bellman-Ford',
        points: 20,
        explanation:
          'Bellman-Ford relaxes all E edges up to V - 1 times, handling negative edge weights and detecting negative cycles on the V-th pass.',
      },
      {
        id: 'i_q5',
        order: 4,
        prompt:
          'How many distinct strings of length 5 over the alphabet {A, B} contain no two consecutive Bs?',
        type: 'numeric',
        options: [],
        correctAnswer: '13',
        points: 20,
        explanation:
          'The count follows the Fibonacci recurrence f(n) = f(n-1) + f(n-2) with f(1)=2, f(2)=3, f(3)=5, f(4)=8, f(5)=13.',
      },
      {
        id: 'i_q6',
        order: 5,
        prompt:
          'In a directed acyclic graph (DAG), which ordering guarantees every edge u -> v has u appearing before v?',
        type: 'mcq',
        options: ['Post-order BFS', 'Topological sort', 'Eulerian trail', 'In-order traversal'],
        correctAnswer: '1',
        points: 15,
        explanation:
          'A topological ordering places every vertex u before all vertices v reachable via a directed edge u -> v.',
      },
    ],
  },
];
