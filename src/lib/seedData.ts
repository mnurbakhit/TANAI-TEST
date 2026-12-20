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
    title: 'Математик: Уламжлал ба интеграл',
    description:
      'Тооны онол, функцийн шинжилгээ ба комбинаторикийн олимпиадын бодлогууд. Шалгалтын үед бүтэн дэлгэцийн хамгаалалт идэвхжинэ.',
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
        prompt: '7^2026 тоог 100-д хуваахад гарах үлдэгдлийг ол.',
        type: 'numeric',
        options: [],
        correctAnswer: '49',
        points: 15,
        explanation:
          '7-ийн зэргүүдийн сүүлийн хоёр орон 4 үеэр давтагдана: 7^1 ≡ 07, 7^2 ≡ 49, 7^3 ≡ 43, 7^4 ≡ 01 (mod 100). 2026 = 4×506 + 2 тул 7^2026 ≡ 49 (mod 100).',
      },
      {
        id: 'm_q2',
        order: 1,
        prompt: 'n^2 - 12n + 27 ≤ 0 тэнцэтгэл бишийг хангах эерэг бүхэл n тоо хэд байх вэ?',
        type: 'numeric',
        options: [],
        correctAnswer: '7',
        points: 10,
        explanation:
          '(n - 3)(n - 9) ≤ 0 тул 3 ≤ n ≤ 9. Нийт 9 - 3 + 1 = 7 бүхэл тоо байна.',
      },
      {
        id: 'm_q3',
        order: 2,
        prompt: '3x - 5 = 10 тэгшитгэлийн шийдийг ол.',
        type: 'mcq',
        options: ['3', '4', '5', '6'],
        correctAnswer: '2',
        points: 10,
        explanation: '3x = 15 тул x = 5.',
      },
      {
        id: 'm_q4',
        order: 3,
        prompt: 'Талын урт нь 4 байх зөв зургаан өнцөгтийн нэгж алгассан гурван оройг холбоход үүсэх гурвалжны талбай хэд вэ?',
        type: 'mcq',
        options: ['8√3', '12√3', '16√3', '24√3'],
        correctAnswer: '1',
        points: 20,
        explanation:
          'Энэ нь 4√3 талтай зөв гурвалжин үүсгэнэ. Талбай нь (√3 / 4) × (4√3)^2 = 12√3.',
      },
      {
        id: 'm_q5',
        order: 4,
        prompt: 'f(x) нь бүх бодит x-ийн хувьд 2f(x) + f(1 - x) = x^2 нөхцөлийг хангана. f(2)-г ол.',
        type: 'mcq',
        options: ['1', '3', '7/3', '5/3'],
        correctAnswer: '2',
        points: 25,
        explanation:
          'x = 2: 2f(2) + f(-1) = 4. x = -1: 2f(-1) + f(2) = 1. Эхний тэгшитгэлийг 2-оор үржүүлж хоёр дахийг хасвал 3f(2) = 7, өөрөөр хэлбэл f(2) = 7/3.',
      },
      {
        id: 'm_q6',
        order: 5,
        prompt: '72 тооны бүх эерэг хуваагчийн нийлбэрийг ол.',
        type: 'numeric',
        options: [],
        correctAnswer: '195',
        points: 20,
        explanation:
          '72 = 2^3 × 3^2. Хуваагчдын нийлбэр σ(72) = (1 + 2 + 4 + 8)(1 + 3 + 9) = 15 × 13 = 195.',
      },
    ],
  },
  {
    id: 'olymp_physics_regional_2026',
    title: 'Физик: Ньютоны хуулиуд',
    description:
      'Механик, энерги хадгалагдах хууль, оптик ба цахилгаан хэлхээний дадлага тест. Зөв хариултын тайлбар автоматаар гарна.',
    subject: 'Physics',
    mode: 'quiz',
    difficulty: 'Regional',
    durationMinutes: 20,
    passingScore: 60,
    shuffleQuestions: false,
    questions: [
      {
        id: 'p_q1',
        order: 0,
        prompt: 'Хэвтээ гадаргуугаас 45° өнцгөөр шидсэн биеийн хамгийн их өндөр ба тусгалын зайн харьцаа ямар байх вэ?',
        type: 'mcq',
        options: ['1 : 2', '1 : 4', '1 : 8', '√2 : 4'],
        correctAnswer: '1',
        points: 15,
        explanation:
          'H = v0^2 sin^2(45°)/(2g), R = v0^2 sin(90°)/g тул H/R = (1/4) : 1 = 1 : 4.',
      },
      {
        id: 'p_q2',
        order: 1,
        prompt: 'Үрэлтгүй налуу хавтгайгаар 5 м өндрөөс гулсаж буусан 2 кг биеийн ёроол дахь хурд хэд вэ? (g = 10 м/с^2)',
        type: 'numeric',
        options: [],
        correctAnswer: '10',
        points: 15,
        explanation:
          'Энерги хадгалагдах хуулиар v = √(2gh) = √(2 × 10 × 5) = 10 м/с.',
      },
      {
        id: 'p_q3',
        order: 2,
        prompt: 'Гэрэл агаараас (n = 1.0) шил рүү (n = 1.5) ороход давтамж ба долгионы урт хэрхэн өөрчлөгдөх вэ?',
        type: 'mcq',
        options: [
          'Давтамж өөрчлөгдөхгүй; долгионы урт 1.5 дахин багасна',
          'Давтамж 1.5 дахин багасна; долгионы урт өөрчлөгдөхгүй',
          'Хоёулаа 1.5 дахин багасна',
          'Давтамж 1.5 дахин ихэснэ',
        ],
        correctAnswer: '0',
        points: 20,
        explanation:
          'Гэрлийн давтамж үүсгүүрээс хамаардаг тул өөрчлөгдөхгүй, харин долгионы урт n дахин багасна.',
      },
      {
        id: 'p_q4',
        order: 3,
        prompt: '6 Ω ба 12 Ω эсэргүүцлүүдийг зэрэгцээ, дараа нь 4 Ω-тай цуваа холбовол нийт эсэргүүцэл хэдэн Ω болох вэ?',
        type: 'numeric',
        options: [],
        correctAnswer: '8',
        points: 20,
        explanation: 'Зэрэгцээ: (6×12)/(6+12) = 4 Ω. Цуваа нэмэхэд: 4 + 4 = 8 Ω.',
      },
      {
        id: 'p_q5',
        order: 4,
        prompt: 'Ижил масс ба радиустай цул диск ба хөндий цагираг нэг налуугаар гулгахгүй өнхөрвөл аль нь түрүүлж буух вэ?',
        type: 'mcq',
        options: ['Хөндий цагираг', 'Цул диск', 'Зэрэг бууна', 'Өнцгөөс хамаарна'],
        correctAnswer: '1',
        points: 30,
        explanation:
          'Цул дискийн инерцийн момент бага тул хурдатгал их, түрүүлж бууна.',
      },
    ],
  },
  {
    id: 'olymp_informatics_sprint',
    title: 'Мэдээлэл зүй: Python үндэс',
    description:
      'Алгоритмын төвөгтэй байдал, мод ба графын онол, бит үйлдэл ба динамик програмчлалын шалгалт. Бүтэн дэлгэцийн хамгаалалттай.',
    subject: 'Informatics',
    mode: 'exam',
    difficulty: 'International',
    durationMinutes: 20,
    passingScore: 70,
    shuffleQuestions: true,
    questions: [
      {
        id: 'i_q1',
        order: 0,
        prompt: 'n элементтэй массиваас bottom-up heapify ашиглан binary heap байгуулах хугацааны үнэлгээ хэд вэ?',
        type: 'mcq',
        options: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(log n)'],
        correctAnswer: '0',
        points: 20,
        explanation: 'Доороос дээш heapify хийхэд нийт үйлдэл O(n) болно.',
      },
      {
        id: 'i_q2',
        order: 1,
        prompt: '42 оройтой ямар ч мод (tree) хэдэн ирмэгтэй байх вэ?',
        type: 'numeric',
        options: [],
        correctAnswer: '41',
        points: 15,
        explanation: 'V оройтой мод бүр яг V - 1 = 41 ирмэгтэй.',
      },
      {
        id: 'i_q3',
        order: 2,
        prompt: 'x = 22 (хоёртын 10110) тооны хамгийн ахлах 1 битийг ялгах (16 гаргах) илэрхийлэл аль нь вэ?',
        type: 'mcq',
        options: ['x & -x', 'x ^ (x - 1)', '1 << floor(log2(x))', 'x & (x - 1)'],
        correctAnswer: '2',
        points: 25,
        explanation: 'floor(log2(22)) = 4, 1 << 4 = 16.',
      },
      {
        id: 'i_q4',
        order: 3,
        prompt: 'Сөрөг жинтэй ирмэгтэй (сөрөг циклгүй) графт хамгийн богино зам олох O(VE) алгоритм юу вэ?',
        type: 'short',
        options: [],
        correctAnswer: 'Bellman-Ford',
        points: 20,
        explanation: 'Bellman-Ford алгоритм бүх ирмэгийг V - 1 удаа тайлж сөрөг жинтэй зам олно.',
      },
      {
        id: 'i_q5',
        order: 4,
        prompt: '{A, B} үсгүүдээс бүрдэх, дараалсан хоёр B үсэггүй 5 урттай тэмдэгт мөр хэд байх вэ?',
        type: 'numeric',
        options: [],
        correctAnswer: '13',
        points: 20,
        explanation: 'Фибоначчийн дарааллаар f(1)=2, f(2)=3, f(3)=5, f(4)=8, f(5)=13.',
      },
    ],
  },
];
