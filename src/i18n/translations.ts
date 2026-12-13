import type { Language } from '../types/app';

export interface Translations {
  brand: string;
  navAcademy: string;
  navTutor: string;
  navWorkspace: string;
  navParent: string;
  navAdmin: string;
  signInGoogle: string;
  signOut: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  startLearning: string;
  openAiTutor: string;
  metricTracks: string;
  metricStudents: string;
  metricAiResponse: string;
  metricLanguages: string;
  roleLabel: string;
  roleAdmin: string;
  roleTeacher: string;
  roleStudent: string;
  roleParent: string;
  lessonsTitle: string;
  markCompleted: string;
  completedBadge: string;
  liveSandbox: string;
  runCode: string;
  resetCode: string;
  topicQuiz: string;
  checkAnswer: string;
  correctText: string;
  incorrectText: string;
  aiTutorTitle: string;
  aiTutorSubtitle: string;
  aiPlaceholder: string;
  askAi: string;
  assessKnowledge: string;
  assessRunning: string;
  assessTitle: string;
  strengthsLabel: string;
  weaknessesLabel: string;
  recommendationsLabel: string;
  teacherPortalTitle: string;
  adminPortalTitle: string;
  parentPortalTitle: string;
  studentPortalTitle: string;
  tabStudents: string;
  tabAttendance: string;
  tabRanking: string;
  tabTests: string;
  tabAssignments: string;
  tabSubmissions: string;
  tabTeachers: string;
  tabAnalytics: string;
  tabSourceExport: string;
  addTeacher: string;
  addStudent: string;
  teacherEmail: string;
  fullName: string;
  subjectLabel: string;
  groupsLabel: string;
  studentEmail: string;
  parentEmail: string;
  groupLabel: string;
  parentCodeLabel: string;
  saveBtn: string;
  cancelBtn: string;
  deleteBtn: string;
  downloadFile: string;
  uploadAnyFormat: string;
  anyFormatHint: string;
  present: string;
  late: string;
  absent: string;
  excused: string;
  bonusPoints: string;
  dailyRanking: string;
  points: string;
  attendanceRate: string;
  averageGrade: string;
  createTest: string;
  createAssignment: string;
  parseWithAi: string;
  submitWork: string;
  gradeSubmission: string;
  scoreLabel: string;
  feedbackLabel: string;
  reviewedStatus: string;
  submittedStatus: string;
  needsRevisionStatus: string;
  linkChildTitle: string;
  linkChildHint: string;
  enterParentCode: string;
  connectChildBtn: string;
  childProgressTitle: string;
  teacherNotesTitle: string;
  sendNote: string;
  notePlaceholder: string;
  downloadSourceZip: string;
  sourceFolderInfo: string;
  signInRequiredMsg: string;
  noDataYet: string;
  dueDateLabel: string;
  maxScoreLabel: string;
  notesLabel: string;
  codeSnippetLabel: string;
  dailyCheckIn: string;
  allFormatsSupported: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  uz: {
    brand: 'FrontendCore Mastery',
    navAcademy: 'Darslar',
    navTutor: 'Ustoz AI',
    navWorkspace: 'Kabinet',
    navParent: 'Ota-ona',
    navAdmin: 'Boshqaruv',
    signInGoogle: 'Google bilan kirish',
    signOut: 'Chiqish',
    heroEyebrow: "O'zbek · Rus · Ingliz tillarida interaktiv IT akademiya",
    heroTitle: "Har bir mavzuda shaxsiy Ustoz AI, jonli amaliyot va to'liq o'quv nazorati",
    heroSubtitle: "O'quvchilar uchun interaktiv darslar va AI bilimlarni baholash, o'qituvchilar uchun barcha formatdagi test va vazifa tekshiruvi, ota-onalar uchun esa real vaqt monitoringi.",
    startLearning: "Darslarni boshlash",
    openAiTutor: "Ustoz AI bilan suhbat",
    metricTracks: "Yo'nalishlar",
    metricStudents: "Faol o'quvchilar",
    metricAiResponse: "AI Ustoz baholashi",
    metricLanguages: "Tillar",
    roleLabel: "Rol",
    roleAdmin: "Super Admin",
    roleTeacher: "O'qituvchi",
    roleStudent: "O'quvchi",
    roleParent: "Ota-ona",
    lessonsTitle: "Mavzular va darslar",
    markCompleted: "Mavzuni tugatdim",
    completedBadge: "Tugatilgan",
    liveSandbox: "Jonli kod maydoni",
    runCode: "Ishga tushirish",
    resetCode: "Asl holat",
    topicQuiz: "Mavzu bo'yicha tezkor test",
    checkAnswer: "Javobni tekshirish",
    correctText: "To'g'ri javob",
    incorrectText: "Qayta o'ylab ko'ring",
    aiTutorTitle: "Ustoz AI — har bir mavzu bo'yicha shaxsiy ustoz",
    aiTutorSubtitle: "Kod, nazariya, xatolar yoki istalgan savolingizni bering. AI bilimingizni baholab, individual tavsiyalar beradi.",
    aiPlaceholder: "Savolingizni yozing (masalan: Flexbox va Grid farqi nima? yoki kodingizdagi xatoni yuboring)...",
    askAi: "AI ga yuborish",
    assessKnowledge: "Bilimimni AI orqali baholash",
    assessRunning: "AI tahlil qilmoqda...",
    assessTitle: "AI bilim baholashi va individual tavsiyalar",
    strengthsLabel: "Kuchli tomonlar",
    weaknessesLabel: "Rivojlantirish kerak",
    recommendationsLabel: "Individual tavsiyalar",
    teacherPortalTitle: "O'qituvchi studiyasi",
    adminPortalTitle: "Admin boshqaruv markazi",
    parentPortalTitle: "Ota-ona monitoring bo'limi",
    studentPortalTitle: "O'quvchi kabineti va vazifalar",
    tabStudents: "O'quvchilar",
    tabAttendance: "Yo'qlama",
    tabRanking: "Kunlik reyting",
    tabTests: "Testlar",
    tabAssignments: "Amaliy vazifalar",
    tabSubmissions: "Tekshirish",
    tabTeachers: "O'qituvchilar",
    tabAnalytics: "Statistika",
    tabSourceExport: "Kodlar papkasi",
    addTeacher: "O'qituvchi qo'shish",
    addStudent: "O'quvchi qo'shish",
    teacherEmail: "O'qituvchi Gmail manzili",
    fullName: "F.I.Sh.",
    subjectLabel: "Fan / Yo'nalish",
    groupsLabel: "Guruhlar (vergul bilan)",
    studentEmail: "O'quvchi Gmail manzili",
    parentEmail: "Ota-ona Gmail (ixtiyoriy)",
    groupLabel: "Guruh",
    parentCodeLabel: "Ota-ona ulanish kodi",
    saveBtn: "Saqlash",
    cancelBtn: "Bekor qilish",
    deleteBtn: "O'chirish",
    downloadFile: "Faylni yuklab olish",
    uploadAnyFormat: "Fayl biriktirish (barcha formatlar: PDF, DOCX, ZIP, rasm, kod...)",
    anyFormatHint: "Har qanday formatdagi faylni 20 MB gacha yuklash mumkin",
    present: "Kelgan",
    late: "Kechikkan",
    absent: "Kelmagan",
    excused: "Sababli",
    bonusPoints: "Kunlik ball",
    dailyRanking: "Kunlik reyting jadvali",
    points: "ball",
    attendanceRate: "Davomat",
    averageGrade: "O'rtacha baho",
    createTest: "Yangi test yaratish / yuklash",
    createAssignment: "Amaliy vazifa berish",
    parseWithAi: "Fayldan AI yordamida savollar ajratish",
    submitWork: "Vazifani topshirish",
    gradeSubmission: "Baholash va izoh yozish",
    scoreLabel: "Baho (0-100)",
    feedbackLabel: "O'qituvchi izohi",
    reviewedStatus: "Tekshirilgan",
    submittedStatus: "Topshirilgan",
    needsRevisionStatus: "Qayta ishlash kerak",
    linkChildTitle: "Farzandingizni ulash",
    linkChildHint: "O'qituvchi bergan maxsus ota-ona kodini kiriting yoki o'qituvchi sizning Gmail manzilingizni biriktirgan bo'lsa avtomatik ko'rinadi.",
    enterParentCode: "Ota-ona kodini kiriting (masalan: PAR_482910)",
    connectChildBtn: "Farzandni ulash",
    childProgressTitle: "Farzand o'zlashtirishi va kunlik natijalari",
    teacherNotesTitle: "O'qituvchi bilan muloqot",
    sendNote: "Xabar yuborish",
    notePlaceholder: "O'qituvchiga savol yoki izoh yozing...",
    downloadSourceZip: "Barcha kodlarni ZIP qilib yuklash",
    sourceFolderInfo: "Saytning barcha kodlari serverda alohida 'exported-site/' papkasiga ham ajratilgan va ZIP ko'rinishida yuklab olishingiz mumkin.",
    signInRequiredMsg: "To'liq kabinet, fayl yuklash va monitoringdan foydalanish uchun Google hisobingiz bilan kiring.",
    noDataYet: "Hozircha ma'lumot kiritilmagan.",
    dueDateLabel: "Topshirish muddati",
    maxScoreLabel: "Maksimal ball",
    notesLabel: "Izoh",
    codeSnippetLabel: "Kod matni (ixtiyoriy)",
    dailyCheckIn: "Kunlik yo'qlama va reyting",
    allFormatsSupported: "Barcha formatlar qo'llab-quvvatlanadi",
  },
  ru: {
    brand: 'FrontendCore Mastery',
    navAcademy: 'Уроки',
    navTutor: 'Устоз AI',
    navWorkspace: 'Кабинет',
    navParent: 'Родителям',
    navAdmin: 'Управление',
    signInGoogle: 'Войти через Google',
    signOut: 'Выйти',
    heroEyebrow: 'Интерактивная IT-академия на узбекском, русском и английском',
    heroTitle: 'Персональный AI-наставник по каждой теме, практика и полный контроль обучения',
    heroSubtitle: 'Интерактивные уроки и AI-оценка знаний для учеников, загрузка и проверка тестов и заданий любых форматов для учителей, онлайн-мониторинг для родителей.',
    startLearning: 'Начать обучение',
    openAiTutor: 'Спросить Устоз AI',
    metricTracks: 'Направления',
    metricStudents: 'Активные ученики',
    metricAiResponse: 'AI-оценка знаний',
    metricLanguages: 'Языки',
    roleLabel: 'Роль',
    roleAdmin: 'Супер Админ',
    roleTeacher: 'Учитель',
    roleStudent: 'Ученик',
    roleParent: 'Родитель',
    lessonsTitle: 'Темы и уроки',
    markCompleted: 'Тема пройдена',
    completedBadge: 'Пройдено',
    liveSandbox: 'Живой редактор кода',
    runCode: 'Запустить',
    resetCode: 'Сбросить',
    topicQuiz: 'Быстрый тест по теме',
    checkAnswer: 'Проверить ответ',
    correctText: 'Верный ответ',
    incorrectText: 'Попробуйте ещё раз',
    aiTutorTitle: 'Устоз AI — личный наставник по каждой теме',
    aiTutorSubtitle: 'Задавайте любые вопросы по коду, теории, ошибкам или другим предметам. AI оценит знания и даст личные рекомендации.',
    aiPlaceholder: 'Введите ваш вопрос (например: чем отличаются Flexbox и Grid? или вставьте код с ошибкой)...',
    askAi: 'Спросить AI',
    assessKnowledge: 'Оценить знания через AI',
    assessRunning: 'AI анализирует...',
    assessTitle: 'AI-оценка знаний и личные рекомендации',
    strengthsLabel: 'Сильные стороны',
    weaknessesLabel: 'Что улучшить',
    recommendationsLabel: 'Персональные рекомендации',
    teacherPortalTitle: 'Студия учителя',
    adminPortalTitle: 'Панель администратора',
    parentPortalTitle: 'Мониторинг для родителей',
    studentPortalTitle: 'Кабинет ученика и задания',
    tabStudents: 'Ученики',
    tabAttendance: 'Посещаемость',
    tabRanking: 'Дневной рейтинг',
    tabTests: 'Тесты',
    tabAssignments: 'Задания',
    tabSubmissions: 'Проверка работ',
    tabTeachers: 'Учителя',
    tabAnalytics: 'Статистика',
    tabSourceExport: 'Папка с кодом',
    addTeacher: 'Добавить учителя',
    addStudent: 'Добавить ученика',
    teacherEmail: 'Gmail учителя',
    fullName: 'Ф.И.О.',
    subjectLabel: 'Предмет / Направление',
    groupsLabel: 'Группы (через запятую)',
    studentEmail: 'Gmail ученика',
    parentEmail: 'Gmail родителя (необяз.)',
    groupLabel: 'Группа',
    parentCodeLabel: 'Код для родителя',
    saveBtn: 'Сохранить',
    cancelBtn: 'Отмена',
    deleteBtn: 'Удалить',
    downloadFile: 'Скачать файл',
    uploadAnyFormat: 'Прикрепить файл (любой формат: PDF, DOCX, ZIP, фото, код...)',
    anyFormatHint: 'Поддерживаются любые форматы файлов до 20 МБ',
    present: 'Присутствует',
    late: 'Опоздал',
    absent: 'Отсутствует',
    excused: 'Уважит. причина',
    bonusPoints: 'Баллы за день',
    dailyRanking: 'Ежедневный рейтинг',
    points: 'баллов',
    attendanceRate: 'Посещаемость',
    averageGrade: 'Средний балл',
    createTest: 'Создать / загрузить тест',
    createAssignment: 'Выдать практическое задание',
    parseWithAi: 'Извлечь вопросы из файла через AI',
    submitWork: 'Сдать работу',
    gradeSubmission: 'Оценить и оставить отзыв',
    scoreLabel: 'Оценка (0-100)',
    feedbackLabel: 'Комментарий учителя',
    reviewedStatus: 'Проверено',
    submittedStatus: 'Сдано',
    needsRevisionStatus: 'Нужна доработка',
    linkChildTitle: 'Подключить ребёнка',
    linkChildHint: 'Введите код доступа от учителя или войдите через Gmail, указанный учителем в карточке ученика.',
    enterParentCode: 'Введите код родителя (например: PAR_482910)',
    connectChildBtn: 'Подключить',
    childProgressTitle: 'Успеваемость и ежедневные результаты',
    teacherNotesTitle: 'Связь с учителем',
    sendNote: 'Отправить',
    notePlaceholder: 'Напишите вопрос или сообщение учителю...',
    downloadSourceZip: 'Скачать весь код в ZIP',
    sourceFolderInfo: 'Весь исходный код сайта также собран в отдельной папке exported-site/ и доступен для скачивания в ZIP.',
    signInRequiredMsg: 'Войдите через Google, чтобы открыть кабинет, загрузку файлов и мониторинг.',
    noDataYet: 'Данных пока нет.',
    dueDateLabel: 'Срок сдачи',
    maxScoreLabel: 'Макс. балл',
    notesLabel: 'Примечание',
    codeSnippetLabel: 'Код (необязательно)',
    dailyCheckIn: 'Ежедневный журнал и рейтинг',
    allFormatsSupported: 'Поддерживаются все форматы',
  },
  en: {
    brand: 'FrontendCore Mastery',
    navAcademy: 'Curriculum',
    navTutor: 'Ustoz AI',
    navWorkspace: 'Workspace',
    navParent: 'Parents',
    navAdmin: 'Admin',
    signInGoogle: 'Sign in with Google',
    signOut: 'Sign out',
    heroEyebrow: 'Trilingual Interactive Academy · Uzbek · Russian · English',
    heroTitle: 'AI Tutor in every topic, live labs, and full academic oversight',
    heroSubtitle: 'Interactive lessons and AI skill evaluations for students, all-format test and assignment grading for teachers, and real-time monitoring for parents.',
    startLearning: 'Start Learning',
    openAiTutor: 'Ask Ustoz AI',
    metricTracks: 'Core Tracks',
    metricStudents: 'Active Learners',
    metricAiResponse: 'AI Skill Evaluation',
    metricLanguages: 'Languages',
    roleLabel: 'Role',
    roleAdmin: 'Super Admin',
    roleTeacher: 'Teacher',
    roleStudent: 'Student',
    roleParent: 'Parent',
    lessonsTitle: 'Topics & Lessons',
    markCompleted: 'Mark Lesson Complete',
    completedBadge: 'Completed',
    liveSandbox: 'Live Code Sandbox',
    runCode: 'Run Code',
    resetCode: 'Reset',
    topicQuiz: 'Topic Quick Check',
    checkAnswer: 'Check Answer',
    correctText: 'Correct answer',
    incorrectText: 'Review the concept and try again',
    aiTutorTitle: 'Ustoz AI — Personal Tutor on Every Topic',
    aiTutorSubtitle: 'Ask any question about code, concepts, bugs, or academics. AI continuously evaluates your knowledge and builds tailored recommendations.',
    aiPlaceholder: 'Ask anything (e.g. How does event delegation work? or paste your buggy code)...',
    askAi: 'Ask AI',
    assessKnowledge: 'Evaluate My Knowledge with AI',
    assessRunning: 'Evaluating...',
    assessTitle: 'AI Knowledge Evaluation & Personalized Plan',
    strengthsLabel: 'Strengths',
    weaknessesLabel: 'Focus Areas',
    recommendationsLabel: 'Personalized Recommendations',
    teacherPortalTitle: 'Teacher Studio',
    adminPortalTitle: 'Admin Command Center',
    parentPortalTitle: 'Parent Monitoring Portal',
    studentPortalTitle: 'Student Workspace & Submissions',
    tabStudents: 'Students',
    tabAttendance: 'Attendance',
    tabRanking: 'Daily Ranking',
    tabTests: 'Tests',
    tabAssignments: 'Assignments',
    tabSubmissions: 'Review Work',
    tabTeachers: 'Teachers',
    tabAnalytics: 'Analytics',
    tabSourceExport: 'Source Folder',
    addTeacher: 'Add Teacher',
    addStudent: 'Add Student',
    teacherEmail: 'Teacher Gmail',
    fullName: 'Full Name',
    subjectLabel: 'Subject / Track',
    groupsLabel: 'Groups (comma separated)',
    studentEmail: 'Student Gmail',
    parentEmail: 'Parent Gmail (optional)',
    groupLabel: 'Group',
    parentCodeLabel: 'Parent Access Code',
    saveBtn: 'Save',
    cancelBtn: 'Cancel',
    deleteBtn: 'Delete',
    downloadFile: 'Download File',
    uploadAnyFormat: 'Attach file (any format: PDF, DOCX, ZIP, image, code...)',
    anyFormatHint: 'Upload any file format up to 20 MB',
    present: 'Present',
    late: 'Late',
    absent: 'Absent',
    excused: 'Excused',
    bonusPoints: 'Daily Points',
    dailyRanking: 'Daily Leaderboard',
    points: 'pts',
    attendanceRate: 'Attendance',
    averageGrade: 'Avg Grade',
    createTest: 'Create / Upload Test',
    createAssignment: 'Create Practical Assignment',
    parseWithAi: 'Extract Questions from File with AI',
    submitWork: 'Submit Assignment',
    gradeSubmission: 'Grade & Feedback',
    scoreLabel: 'Score (0-100)',
    feedbackLabel: 'Teacher Feedback',
    reviewedStatus: 'Reviewed',
    submittedStatus: 'Submitted',
    needsRevisionStatus: 'Needs Revision',
    linkChildTitle: 'Link Your Child',
    linkChildHint: 'Enter the secret parent access code from the teacher, or sign in with the Gmail linked to the student.',
    enterParentCode: 'Enter Parent Code (e.g. PAR_482910)',
    connectChildBtn: 'Link Child',
    childProgressTitle: 'Child Progress & Daily Metrics',
    teacherNotesTitle: 'Teacher Communication',
    sendNote: 'Send Message',
    notePlaceholder: 'Write a message or question to the teacher...',
    downloadSourceZip: 'Download All Code as ZIP',
    sourceFolderInfo: 'All source files are also cleanly organized into a dedicated exported-site/ folder and available as a ZIP bundle.',
    signInRequiredMsg: 'Sign in with Google to access your workspace, file uploads, and real-time monitoring.',
    noDataYet: 'No records yet.',
    dueDateLabel: 'Due Date',
    maxScoreLabel: 'Max Score',
    notesLabel: 'Notes',
    codeSnippetLabel: 'Code Snippet (optional)',
    dailyCheckIn: 'Daily Attendance & Ranking',
    allFormatsSupported: 'All file formats supported',
  },
};
