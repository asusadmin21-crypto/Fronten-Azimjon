import { Language } from '../types/learning';

export interface UiStrings {
  brand: string;
  nav: {
    curriculum: string;
    simulations: string;
    codelab: string;
    trainer: string;
    export: string;
  };
  primaryCta: string;
  heroTitle: string;
  heroSubtitle: string;
  stats: {
    lessonsLabel: string;
    challengesLabel: string;
    examLabel: string;
    xpLabel: string;
  };
  theme: {
    light: string;
    dark: string;
  };
  curriculum: {
    sectionTitle: string;
    sectionDesc: string;
    allTracks: string;
    completedTag: string;
    mentalModelTitle: string;
    rulesTitle: string;
    comparisonTitle: string;
    trapTitle: string;
    prodTitle: string;
    checkTitle: string;
    verifyAnswer: string;
    correctMsg: string;
    wrongMsg: string;
    markMastered: string;
    masteredBtn: string;
    copyCode: string;
    copied: string;
    nextLesson: string;
  };
  simulations: {
    sectionTitle: string;
    sectionDesc: string;
    tabDom: string;
    tabEventLoop: string;
    tabReactFiber: string;
    controlsTitle: string;
    play: string;
    pause: string;
    stepForward: string;
    reset: string;
  };
  codelab: {
    sectionTitle: string;
    sectionDesc: string;
    runPreview: string;
    runTests: string;
    showSolution: string;
    hideSolution: string;
    resetCode: string;
    passedLabel: string;
    failedLabel: string;
    previewTitle: string;
    consoleTitle: string;
    solvedTag: string;
  };
  trainer: {
    sectionTitle: string;
    sectionDesc: string;
    filterAll: string;
    questionCount: string;
    scoreLabel: string;
    resetExam: string;
    correct: string;
    incorrect: string;
    readinessTitle: string;
  };
  exportSection: {
    sectionTitle: string;
    sectionDesc: string;
    folderNote: string;
    downloadFile: string;
    copyFile: string;
    vercelTitle: string;
    vercelDesc: string;
    vercelSteps: [string, string, string];
  };
  footerNote: string;
}

export const UI_STRINGS: Record<Language, UiStrings> = {
  uz: {
    brand: 'FrontendCore',
    nav: {
      curriculum: 'Darslik',
      simulations: 'Simulyatorlar',
      codelab: 'Kod Lab',
      trainer: 'Sinov',
      export: 'HTML/CSS/JS',
    },
    primaryCta: 'Mashqni boshlash',
    heroTitle: 'Frontend, React, DOM va Backendni chuqur o‘rganish tizimi',
    heroSubtitle:
      'Takrorlanmaydigan 18 ta chuqur dars, interaktiv brauzer simulyatorlari, jonli kod laboratoriyasi va katta muhandis darajasiga olib chiquvchi amaliy sinovlar.',
    stats: {
      lessonsLabel: 'O‘zlashtirilgan darslar',
      challengesLabel: 'Yechilgan kod vazifalari',
      examLabel: 'Sinov aniqligi',
      xpLabel: 'Muhandis balli',
    },
    theme: {
      light: 'Yorug‘',
      dark: 'Qorong‘i',
    },
    curriculum: {
      sectionTitle: '01. Chuqur muhandislik darsligi',
      sectionDesc:
        'Har bir mavzu faqat bitta aniq mexanizmni tushuntiradi — takrorlanishsiz, sodda va ishlab chiqarish darajasidagi kod namunalari bilan.',
      allTracks: 'Barcha yo‘nalishlar',
      completedTag: 'O‘zlashtirildi',
      mentalModelTitle: 'Asosiy ishlash mexanizmi',
      rulesTitle: 'Uchta qat’iy muhandislik qoidasi',
      comparisonTitle: 'Xato usul va to‘g‘ri arxitektura',
      trapTitle: 'Keng tarqalgan xato',
      prodTitle: 'To‘g‘ri yechim',
      checkTitle: 'Bilimni tezkor tekshirish',
      verifyAnswer: 'Javobni tekshirish',
      correctMsg: 'To‘g‘ri! Mexanizm aniq tushunildi.',
      wrongMsg: 'Noto‘g‘ri. Yuqoridagi qoidani yana bir bor ko‘rib chiqing.',
      markMastered: 'Darsni yakunlash',
      masteredBtn: 'Yakunlangan',
      copyCode: 'Nusxa olish',
      copied: 'Nusxalandi',
      nextLesson: 'Keyingi dars',
    },
    simulations: {
      sectionTitle: '02. Interaktiv brauzer simulyatorlari',
      sectionDesc:
        'Nazariyani ko‘z bilan ko‘ring: DOM hodisalari oqimi, JavaScript Event Loop navbatlari va React Fiber qayta chizish chegaralarini boshqaring.',
      tabDom: 'DOM Hodisa Oqimi',
      tabEventLoop: 'JS Event Loop',
      tabReactFiber: 'React Fiber Daraxti',
      controlsTitle: 'Boshqaruv paneli',
      play: 'Ishga tushirish',
      pause: 'To‘xtatish',
      stepForward: 'Keyingi qadam',
      reset: 'Qayta tiklash',
    },
    codelab: {
      sectionTitle: '03. Jonli kod laboratoriyasi',
      sectionDesc:
        'Kod yozing, natijani darhol ko‘ring va avtomatik testlar orqali yechimingizni tekshiring.',
      runPreview: 'Natijani ko‘rish',
      runTests: 'Testlarni tekshirish',
      showSolution: 'Yechimni ko‘rsatish',
      hideSolution: 'Yechimni yashirish',
      resetCode: 'Boshlang‘ich holat',
      passedLabel: 'Barcha testlar muvaffaqiyatli o‘tdi',
      failedLabel: 'Testdan o‘tmadi — konsol xabarini tekshiring',
      previewTitle: 'Jonli brauzer natijasi',
      consoleTitle: 'Test va konsol chiqishi',
      solvedTag: 'Yechilgan',
    },
    trainer: {
      sectionTitle: '04. Senior Frontend va Backend sinovi',
      sectionDesc:
        'Haqiqiy texnik suhbatlarda so‘raladigan 18 ta noyob savol. Har bir javobdan so‘ng batafsil muhandislik izohi beriladi.',
      filterAll: 'Barchasi',
      questionCount: 'Savollar',
      scoreLabel: 'Natija',
      resetExam: 'Sinovni qayta boshlash',
      correct: 'To‘g‘ri javob',
      incorrect: 'Xato javob',
      readinessTitle: 'Yo‘nalishlar bo‘yicha tayyorgarlik',
    },
    exportSection: {
      sectionTitle: '05. Mustaqil HTML, CSS va JS kodlari hamda Vercel',
      sectionDesc:
        'Loyihaning alohida /standalone-html-css-js papkasida hech qanday kutubxonasiz ishlaydigan toza HTML, CSS va JavaScript fayllari tayyorlangan.',
      folderNote: 'Papka manzili: /standalone-html-css-js/',
      downloadFile: 'Yuklab olish',
      copyFile: 'Kodni nusxalash',
      vercelTitle: 'Vercelga yuklash bo‘yicha aniq yo‘riqnoma',
      vercelDesc:
        'Xavfsizlik sababli shaxsiy Vercel hisobingizga token kiritmasdan avtomatik yuklab bo‘lmaydi, lekin ushbu sayt yoki alohida papkani 1 daqiqada joylashtirishingiz mumkin:',
      vercelSteps: [
        '1. /standalone-html-css-js papkasini yuklab oling yoki loyiha ildizidan terminal oching.',
        '2. Terminalda `npx vercel` buyrug‘ini bering yoki vercel.com/new sahifasiga papkani tashlang.',
        '3. Vercel avtomatik HTTPS havola yaratib beradi — qo‘shimcha sozlash shart emas.',
      ],
    },
    footerNote: 'FrontendCore · Yangi O‘zbek lotin alifbosida, rus va ingliz tillarida.',
  },
  ru: {
    brand: 'FrontendCore',
    nav: {
      curriculum: 'Учебник',
      simulations: 'Симуляторы',
      codelab: 'Код-лаб',
      trainer: 'Тренажёр',
      export: 'HTML/CSS/JS',
    },
    primaryCta: 'Начать практику',
    heroTitle: 'Глубокое освоение Frontend, React, DOM и Backend',
    heroSubtitle:
      '18 уникальных уроков без повторов, интерактивные симуляторы движка браузера, живой редактор кода с автотестами и экзамен уровня Senior.',
    stats: {
      lessonsLabel: 'Изучено уроков',
      challengesLabel: 'Решено задач',
      examLabel: 'Точность экзамена',
      xpLabel: 'Опыт инженера',
    },
    theme: {
      light: 'Светлая',
      dark: 'Тёмная',
    },
    curriculum: {
      sectionTitle: '01. Инженерный учебник без повторов',
      sectionDesc:
        'Каждый урок раскрывает один конкретный механизм браузера, React или сервера — ясно, точно и с примерами уровня продакшена.',
      allTracks: 'Все разделы',
      completedTag: 'Изучено',
      mentalModelTitle: 'Ключевая модель работы',
      rulesTitle: 'Три строгих инженерных правила',
      comparisonTitle: 'Ловушка против чистого решения',
      trapTitle: 'Типичная ошибка',
      prodTitle: 'Продакшен-паттерн',
      checkTitle: 'Быстрая проверка понимания',
      verifyAnswer: 'Проверить ответ',
      correctMsg: 'Верно! Механизм понят точно.',
      wrongMsg: 'Неверно. Перечитайте правило выше и попробуйте снова.',
      markMastered: 'Завершить урок',
      masteredBtn: 'Завершено',
      copyCode: 'Копировать',
      copied: 'Скопировано',
      nextLesson: 'Следующий урок',
    },
    simulations: {
      sectionTitle: '02. Интерактивные симуляторы браузера',
      sectionDesc:
        'Управляйте потоком событий DOM, очередями микрозадач Event Loop и границами перерисовки React Fiber в реальном времени.',
      tabDom: 'Поток событий DOM',
      tabEventLoop: 'JS Event Loop',
      tabReactFiber: 'Дерево React Fiber',
      controlsTitle: 'Панель управления',
      play: 'Запустить',
      pause: 'Пауза',
      stepForward: 'Шаг вперёд',
      reset: 'Сбросить',
    },
    codelab: {
      sectionTitle: '03. Живая лаборатория кода',
      sectionDesc:
        'Редактируйте HTML, CSS и JS в браузере, смотрите результат мгновенно и проверяйте решение встроенными тестами.',
      runPreview: 'Обновить превью',
      runTests: 'Запустить тесты',
      showSolution: 'Показать решение',
      hideSolution: 'Скрыть решение',
      resetCode: 'Сбросить код',
      passedLabel: 'Все тесты пройдены успешно',
      failedLabel: 'Тесты не пройдены — проверьте вывод консоли',
      previewTitle: 'Живой результат',
      consoleTitle: 'Консоль и проверка тестов',
      solvedTag: 'Решено',
    },
    trainer: {
      sectionTitle: '04. Экзамен уровня Senior Frontend',
      sectionDesc:
        '18 уникальных вопросов с реальных технических собеседований и подробным разбором каждого ответа.',
      filterAll: 'Все темы',
      questionCount: 'Вопросы',
      scoreLabel: 'Счёт',
      resetExam: 'Сбросить экзамен',
      correct: 'Верный ответ',
      incorrect: 'Ошибка',
      readinessTitle: 'Готовность по направлениям',
    },
    exportSection: {
      sectionTitle: '05. Отдельная папка HTML, CSS, JS и деплой на Vercel',
      sectionDesc:
        'В отдельной папке /standalone-html-css-js подготовлена полностью автономная версия сайта на чистых HTML, CSS и JavaScript без сборки.',
      folderNote: 'Путь папки: /standalone-html-css-js/',
      downloadFile: 'Скачать файл',
      copyFile: 'Копировать код',
      vercelTitle: 'Как быстро опубликовать на Vercel',
      vercelDesc:
        'Без вашего токена автоматическая загрузка в личный аккаунт Vercel невозможна, но вы можете развернуть проект за 1 минуту:',
      vercelSteps: [
        '1. Скачайте папку /standalone-html-css-js или откройте терминал в корне проекта.',
        '2. Выполните `npx vercel` или перетащите папку на страницу vercel.com/new.',
        '3. Vercel мгновенно выдаст рабочий HTTPS-адрес без дополнительной настройки.',
      ],
    },
    footerNote: 'FrontendCore · На узбекском (новая латиница), русском и английском.',
  },
  en: {
    brand: 'FrontendCore',
    nav: {
      curriculum: 'Curriculum',
      simulations: 'Simulations',
      codelab: 'Code Lab',
      trainer: 'Trainer',
      export: 'HTML/CSS/JS',
    },
    primaryCta: 'Start Practice',
    heroTitle: 'Deep Engineering Mastery for Frontend, React, DOM & Backend',
    heroSubtitle:
      '18 non-repetitive engineering lessons, live browser engine simulators, an interactive code sandbox with automated assertions, and a Senior interview trainer.',
    stats: {
      lessonsLabel: 'Lessons Mastered',
      challengesLabel: 'Labs Solved',
      examLabel: 'Exam Accuracy',
      xpLabel: 'Engineer XP',
    },
    theme: {
      light: 'Light',
      dark: 'Dark',
    },
    curriculum: {
      sectionTitle: '01. Deep Zero-Repetition Curriculum',
      sectionDesc:
        'Each lesson isolates one foundational browser, React, or backend mechanism with clear mental models and production code comparisons.',
      allTracks: 'All Tracks',
      completedTag: 'Mastered',
      mentalModelTitle: 'Core Mental Model',
      rulesTitle: 'Three Engineering Rules',
      comparisonTitle: 'Common Trap vs Production Pattern',
      trapTitle: 'Common Trap',
      prodTitle: 'Production Pattern',
      checkTitle: 'Instant Concept Check',
      verifyAnswer: 'Verify Answer',
      correctMsg: 'Correct! You nailed the underlying mechanism.',
      wrongMsg: 'Not quite. Review the rules above and test again.',
      markMastered: 'Mark Lesson Complete',
      masteredBtn: 'Completed',
      copyCode: 'Copy',
      copied: 'Copied',
      nextLesson: 'Next Lesson',
    },
    simulations: {
      sectionTitle: '02. Interactive Browser Engine Simulators',
      sectionDesc:
        'Observe DOM event propagation, JavaScript Event Loop queues, and React Fiber reconciliation boundaries interactively.',
      tabDom: 'DOM Event Flow',
      tabEventLoop: 'JS Event Loop',
      tabReactFiber: 'React Fiber Tree',
      controlsTitle: 'Simulation Controls',
      play: 'Play',
      pause: 'Pause',
      stepForward: 'Step Forward',
      reset: 'Reset',
    },
    codelab: {
      sectionTitle: '03. Live Interactive Code Lab',
      sectionDesc:
        'Write HTML, CSS, and JavaScript directly in the browser, inspect live output, and pass real behavioral test assertions.',
      runPreview: 'Run Preview',
      runTests: 'Run Verification Tests',
      showSolution: 'Show Solution',
      hideSolution: 'Hide Solution',
      resetCode: 'Reset Starter',
      passedLabel: 'All verification assertions passed',
      failedLabel: 'Verification failed — inspect console output',
      previewTitle: 'Live Browser Output',
      consoleTitle: 'Test Runner & Console',
      solvedTag: 'Solved',
    },
    trainer: {
      sectionTitle: '04. Senior Frontend & Backend Exam',
      sectionDesc:
        '18 distinct architecture questions drawn from senior technical interviews, complete with deep explanations.',
      filterAll: 'All Topics',
      questionCount: 'Questions',
      scoreLabel: 'Score',
      resetExam: 'Reset Exam',
      correct: 'Correct',
      incorrect: 'Incorrect',
      readinessTitle: 'Readiness by Track',
    },
    exportSection: {
      sectionTitle: '05. Standalone HTML, CSS, JS Folder & Vercel Guide',
      sectionDesc:
        'A clean, zero-build pure HTML, CSS, and JavaScript version is provided in the /standalone-html-css-js folder.',
      folderNote: 'Workspace folder: /standalone-html-css-js/',
      downloadFile: 'Download File',
      copyFile: 'Copy Code',
      vercelTitle: 'Deploy to Vercel in 60 Seconds',
      vercelDesc:
        'Direct deployment to your personal Vercel account requires your own authentication token, so deploy either this project or the standalone folder like this:',
      vercelSteps: [
        '1. Download the /standalone-html-css-js folder or open a terminal in your project root.',
        '2. Run `npx vercel` in the terminal or drag the folder directly into vercel.com/new.',
        '3. Vercel provisions an instant HTTPS deployment with zero extra configuration.',
      ],
    },
    footerNote: 'FrontendCore · Available in New Uzbek Latin, Russian, and English.',
  },
};
