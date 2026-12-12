import { Language } from '../types/learning';

export interface UiStrings {
  brand: string;
  nav: {
    curriculum: string;
    simulations: string;
    codelab: string;
    trainer: string;
    search: string;
    admin: string;
  };
  auth: {
    signInGmail: string;
    signOut: string;
    signingIn: string;
    guestNote: string;
    roleAdmin: string;
    roleStudent: string;
  };
  workspace: {
    activeTimer: string;
    deviceLabel: string;
    mobile: string;
    tablet: string;
    desktop: string;
    downloadSourceZip: string;
    sourceZipHint: string;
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
    glossaryTitle: string;
    glossaryDesc: string;
    stageBeginner: string;
    stageIntermediate: string;
    stageAdvanced: string;
    updatesTitle: string;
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
    lockedNotice: string;
    lockedBadge: string;
    correct: string;
    incorrect: string;
    readinessTitle: string;
    downloadsTitle: string;
    downloadJson: string;
    downloadCsv: string;
    downloadMd: string;
    downloadTxt: string;
    downloadHtml: string;
    signInToSave: string;
  };
  search: {
    sectionTitle: string;
    sectionDesc: string;
    placeholder: string;
    askAiBtn: string;
    askingBtn: string;
    localMatchesTitle: string;
    aiResultTitle: string;
    takeawaysTitle: string;
    codeExampleTitle: string;
    noLocalMatches: string;
    errorPrefix: string;
    suggestionsLabel: string;
  };
  admin: {
    sectionTitle: string;
    sectionDesc: string;
    accessDenied: string;
    learnersTitle: string;
    refreshBtn: string;
    colLearner: string;
    colRole: string;
    colTime: string;
    colLessons: string;
    colLabs: string;
    colExam: string;
    colActions: string;
    resetExamBtn: string;
    exportAllCsv: string;
    exportAllJson: string;
    publishTitle: string;
    fieldTrack: string;
    fieldTitle: string;
    fieldSummary: string;
    fieldCode: string;
    publishBtn: string;
    publishedListTitle: string;
    deleteBtn: string;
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
      trainer: '180 Test',
      search: 'AI Qidiruv',
      admin: 'Admin',
    },
    auth: {
      signInGmail: 'Gmail bilan kirish',
      signOut: 'Chiqish',
      signingIn: 'Kirilmoqda...',
      guestNote: 'Natijalarni saqlash va hisobot yuklash uchun Gmail orqali kiring',
      roleAdmin: 'Admin',
      roleStudent: 'O‘quvchi',
    },
    workspace: {
      activeTimer: 'Faol ish vaqti',
      deviceLabel: 'Ekran rejimi',
      mobile: 'Telefon',
      tablet: 'Planshet',
      desktop: 'Kompyuter',
      downloadSourceZip: 'Frontent SAYT (.zip) yuklash',
      sourceZipHint: 'Barcha HTML, CSS va JS kodlarini ish stolidagi Frontent SAYT papkasiga yuklang',
    },
    primaryCta: 'Mashqni boshlash',
    heroTitle: 'HTML, CSS, JS, DOM, React va Backendni noldan chuqur o‘rganish',
    heroSubtitle:
      'Ketma-ket qo‘llanma, har bir teg va kod izohi, 18 ta chuqur muhandislik darsi, brauzer simulyatorlari, jonli kod laboratoriyasi, AI qidiruv va har bir yo‘nalishda 30 tadan (jami 180 ta) qulflangan sinov testlari.',
    stats: {
      lessonsLabel: 'O‘zlashtirilgan darslar',
      challengesLabel: 'Yechilgan kod vazifalari',
      examLabel: '180 ta test natijasi',
      xpLabel: 'Muhandis balli',
    },
    theme: {
      light: 'Yorug‘',
      dark: 'Qorong‘i',
    },
    curriculum: {
      sectionTitle: '01. Ketma-ket Darslik va Teglar Qo‘llanmasi',
      sectionDesc:
        'Boshlang‘ichdan eng so‘nggi Senior darajasigacha: har bir teg, CSS xossasi, JS metodi va React/Backend qoidasining sodda va amaliy izohi.',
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
      glossaryTitle: 'Teglar va API lar ro‘yxati (Boshlang‘ich → Yuqori)',
      glossaryDesc: 'W3Schools tartibida har bir asosiy teg va kodning vazifasi hamda amaliy namunasi.',
      stageBeginner: 'Boshlang‘ich',
      stageIntermediate: 'O‘rta',
      stageAdvanced: 'Yuqori',
      updatesTitle: 'Admin e’lon qilgan yangi mavzular',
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
        'Kod yozing, natijani telefon/planshet/kompyuter ekranida darhol ko‘ring va avtomatik testlar orqali yechimingizni tekshiring.',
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
      sectionTitle: '04. 180 ta Rasmiy Sinov (Har yo‘nalishda 30 tadan test)',
      sectionDesc:
        'HTML, CSS, JS, DOM, React va Backendning har birida 30 tadan noyob savol. Diqqat: belgilangan javob darhol qulflanadi — xato belgilangandan so‘ng to‘g‘ri javobga qayta o‘zgartirib bo‘lmaydi.',
      filterAll: 'Barchasi',
      questionCount: 'Savollar',
      scoreLabel: 'Natija',
      lockedNotice: 'Qat’iy imtihon tartibi: bir marta belgilangan javob qulflanadi.',
      lockedBadge: 'Qulflangan',
      correct: 'To‘g‘ri javob',
      incorrect: 'Xato javob — qayta belgilash yopiq',
      readinessTitle: 'Yo‘nalishlar bo‘yicha tayyorgarlik (30 tadan)',
      downloadsTitle: 'Natijalarni barcha formatlarda yuklab olish',
      downloadJson: 'JSON (.json)',
      downloadCsv: 'Excel / CSV (.csv)',
      downloadMd: 'Markdown (.md)',
      downloadTxt: 'Matn (.txt)',
      downloadHtml: 'HTML Hisobot (.html)',
      signInToSave: 'Natijangiz bazada saqlanishi uchun Gmail bilan kiring.',
    },
    search: {
      sectionTitle: '05. Sun’iy Intellekt Qidiruv Tizimi',
      sectionDesc:
        'Istalgan HTML tegi, CSS xossasi, JS metodi, React hooki yoki Backend mavzusini yozing — darslikdan tez toping va AI orqali sodda, aniq tushuntirish oling.',
      placeholder: 'Masalan: flex-wrap, useEffect cleanup, SQL injection, <dialog>, Event Loop...',
      askAiBtn: 'AI bilan tushuntirish',
      askingBtn: 'AI javob tayyorlamoqda...',
      localMatchesTitle: 'Darslik va qo‘llanmadan topilgan mavzular',
      aiResultTitle: 'Sun’iy Intellekt Aniq Javobi',
      takeawaysTitle: 'Amaliy qoidalar',
      codeExampleTitle: 'Kod namunasi',
      noLocalMatches: 'Darslikda aniq moslik topilmadi — yuqoridagi AI tugmasi orqali to‘liq javob oling.',
      errorPrefix: 'Xatolik',
      suggestionsLabel: 'Tezkor mavzular',
    },
    admin: {
      sectionTitle: '06. Admin Boshqaruv Markazi',
      sectionDesc:
        'Sayt yangilanishlarini boshqarish, barcha Gmail orqali kirgan o‘quvchilarning vaqt va test natijalarini kuzatish.',
      accessDenied: 'Bu bo‘lim faqat bosh Admin huquqiga ega hisob (asusadmin21@gmail.com) uchun ochiq.',
      learnersTitle: 'Ro‘yxatdan o‘tgan foydalanuvchilar va ularning natijalari',
      refreshBtn: 'Yangilash',
      colLearner: 'Foydalanuvchi',
      colRole: 'Rol',
      colTime: 'Ish vaqti',
      colLessons: 'Darslar',
      colLabs: 'Kod Lab',
      colExam: 'Testlar (180)',
      colActions: 'Amal',
      resetExamBtn: 'Testni ochish',
      exportAllCsv: 'Barchasini CSV yuklash',
      exportAllJson: 'Barchasini JSON yuklash',
      publishTitle: 'Yangi dars yangilanishini nashr qilish',
      fieldTrack: 'Yo‘nalish',
      fieldTitle: 'Mavzu sarlavhasi',
      fieldSummary: 'Sodda va aniq tushuncha',
      fieldCode: 'Amaliy kod namunasi',
      publishBtn: 'Saytga qo‘shish',
      publishedListTitle: 'Nashr qilingan yangilanishlar',
      deleteBtn: 'O‘chirish',
    },
    footerNote: 'FrontendCore · Yangi O‘zbek lotin alifbosida, rus va ingliz tillarida · Barcha OS va ekranlar uchun.',
  },
  ru: {
    brand: 'FrontendCore',
    nav: {
      curriculum: 'Учебник',
      simulations: 'Симуляторы',
      codelab: 'Код-лаб',
      trainer: '180 Тестов',
      search: 'AI-поиск',
      admin: 'Админ',
    },
    auth: {
      signInGmail: 'Войти через Gmail',
      signOut: 'Выйти',
      signingIn: 'Вход...',
      guestNote: 'Войдите через Gmail, чтобы сохранять прогресс и выгружать отчёты',
      roleAdmin: 'Админ',
      roleStudent: 'Ученик',
    },
    workspace: {
      activeTimer: 'Время работы',
      deviceLabel: 'Режим экрана',
      mobile: 'Телефон',
      tablet: 'Планшет',
      desktop: 'Компьютер',
      downloadSourceZip: 'Скачать Frontent SAYT (.zip)',
      sourceZipHint: 'Распакуйте архив в папку Frontent SAYT на рабочем столе',
    },
    primaryCta: 'Начать практику',
    heroTitle: 'Последовательное освоение HTML, CSS, JS, DOM, React и Backend',
    heroSubtitle:
      'Пошаговый справочник тегов и кода от новичка до Senior, 18 глубоких уроков, симуляторы браузера, лаборатория с выбором экрана, AI-поиск и 180 тестов (по 30 в каждом разделе).',
    stats: {
      lessonsLabel: 'Изучено уроков',
      challengesLabel: 'Решено задач',
      examLabel: 'Точность (180 тестов)',
      xpLabel: 'Опыт инженера',
    },
    theme: {
      light: 'Светлая',
      dark: 'Тёмная',
    },
    curriculum: {
      sectionTitle: '01. Последовательный учебник и справочник тегов',
      sectionDesc:
        'От первых HTML-тегов до архитектуры React и Backend: простое объяснение каждого элемента, практическое назначение и эталонные примеры.',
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
      glossaryTitle: 'Справочник тегов и API (От базы к Senior)',
      glossaryDesc: 'Последовательное объяснение каждого тега, CSS-свойства, метода JS и паттерна Backend.',
      stageBeginner: 'Начальный',
      stageIntermediate: 'Средний',
      stageAdvanced: 'Продвинутый',
      updatesTitle: 'Обновления от администратора',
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
        'Пишите код, проверяйте результат на экране телефона, планшета или ПК и проходите автотесты.',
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
      sectionTitle: '04. 180 Экзаменационных тестов (по 30 в каждом разделе)',
      sectionDesc:
        'Строгий режим: каждый ответ блокируется сразу после выбора. При ошибке перевыбрать правильный вариант нельзя.',
      filterAll: 'Все темы',
      questionCount: 'Вопросы',
      scoreLabel: 'Счёт',
      lockedNotice: 'Режим честного экзамена: выбранный ответ нельзя изменить после проверки.',
      lockedBadge: 'Заблокировано',
      correct: 'Верный ответ',
      incorrect: 'Ошибка — перевыбор заблокирован',
      readinessTitle: 'Готовность по направлениям (из 30)',
      downloadsTitle: 'Скачать результаты во всех форматах',
      downloadJson: 'JSON (.json)',
      downloadCsv: 'Excel / CSV (.csv)',
      downloadMd: 'Markdown (.md)',
      downloadTxt: 'Текст (.txt)',
      downloadHtml: 'HTML-отчёт (.html)',
      signInToSave: 'Войдите через Gmail для сохранения результатов в базе.',
    },
    search: {
      sectionTitle: '05. Интеллектуальный поиск по темам (AI)',
      sectionDesc:
        'Введите любой тег, метод, хук React или тему Backend — мгновенный поиск по учебнику и точное объяснение от ИИ с кодом.',
      placeholder: 'Например: display: grid, useRef, Promise.allSettled, SSRF, <dialog>...',
      askAiBtn: 'Объяснить через ИИ',
      askingBtn: 'ИИ готовит ответ...',
      localMatchesTitle: 'Совпадения в учебнике и справочнике',
      aiResultTitle: 'Точный ответ ИИ',
      takeawaysTitle: 'Ключевые правила',
      codeExampleTitle: 'Пример кода',
      noLocalMatches: 'Точных совпадений в локальном списке нет — нажмите кнопку ИИ выше.',
      errorPrefix: 'Ошибка',
      suggestionsLabel: 'Популярные запросы',
    },
    admin: {
      sectionTitle: '06. Панель Администратора',
      sectionDesc:
        'Мониторинг всех вошедших учеников, их активного времени и результатов, а также публикация обновлений контента.',
      accessDenied: 'Доступ к этой панели разрешён только главному администратору (asusadmin21@gmail.com).',
      learnersTitle: 'Зарегистрированные пользователи и результаты',
      refreshBtn: 'Обновить',
      colLearner: 'Пользователь',
      colRole: 'Роль',
      colTime: 'Время',
      colLessons: 'Уроки',
      colLabs: 'Код-лаб',
      colExam: 'Тесты (180)',
      colActions: 'Действие',
      resetExamBtn: 'Сбросить тесты',
      exportAllCsv: 'Выгрузить всех (CSV)',
      exportAllJson: 'Выгрузить всех (JSON)',
      publishTitle: 'Опубликовать новое обновление учебника',
      fieldTrack: 'Раздел',
      fieldTitle: 'Заголовок темы',
      fieldSummary: 'Простое и точное объяснение',
      fieldCode: 'Практический пример кода',
      publishBtn: 'Опубликовать',
      publishedListTitle: 'Опубликованные обновления',
      deleteBtn: 'Удалить',
    },
    footerNote: 'FrontendCore · На узбекском (новая латиница), русском и английском · Кроссплатформенно.',
  },
  en: {
    brand: 'FrontendCore',
    nav: {
      curriculum: 'Curriculum',
      simulations: 'Simulations',
      codelab: 'Code Lab',
      trainer: '180 Tests',
      search: 'AI Search',
      admin: 'Admin',
    },
    auth: {
      signInGmail: 'Sign in with Gmail',
      signOut: 'Sign out',
      signingIn: 'Signing in...',
      guestNote: 'Sign in with Gmail to save your official scores and export reports',
      roleAdmin: 'Admin',
      roleStudent: 'Learner',
    },
    workspace: {
      activeTimer: 'Active Time',
      deviceLabel: 'Viewport Mode',
      mobile: 'Mobile',
      tablet: 'Tablet',
      desktop: 'Desktop',
      downloadSourceZip: 'Download Frontent SAYT (.zip)',
      sourceZipHint: 'Extract into Desktop/Frontent SAYT for the standalone HTML, CSS & JS codebase',
    },
    primaryCta: 'Start Practice',
    heroTitle: 'Sequential Mastery of HTML, CSS, JS, DOM, React & Backend',
    heroSubtitle:
      'Step-by-step tag & API explanations from beginner to Senior, 18 deep engineering lessons, engine simulators, responsive code lab, AI topic search, and 180 locked certification tests (30 per track).',
    stats: {
      lessonsLabel: 'Lessons Mastered',
      challengesLabel: 'Labs Solved',
      examLabel: 'Exam Score (180)',
      xpLabel: 'Engineer XP',
    },
    theme: {
      light: 'Light',
      dark: 'Dark',
    },
    curriculum: {
      sectionTitle: '01. Sequential Curriculum & Tag Reference',
      sectionDesc:
        'From fundamental HTML tags to production React and Backend patterns — every construct explained simply with practical comparisons.',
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
      glossaryTitle: 'Tag & API Glossary (Beginner → Senior)',
      glossaryDesc: 'Sequential W3Schools-style reference showing what each tag, selector, hook, and API does.',
      stageBeginner: 'Beginner',
      stageIntermediate: 'Intermediate',
      stageAdvanced: 'Senior',
      updatesTitle: 'Admin Curriculum Updates',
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
        'Write HTML, CSS, and JavaScript, test across Mobile/Tablet/Desktop widths, and pass automated behavioral assertions.',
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
      sectionTitle: '04. 180 Certification Tests (30 per Track)',
      sectionDesc:
        'Strict integrity mode: once you select an answer, it locks permanently — incorrect choices cannot be changed afterward.',
      filterAll: 'All Topics',
      questionCount: 'Questions',
      scoreLabel: 'Score',
      lockedNotice: 'Strict exam lock: answers cannot be changed once submitted.',
      lockedBadge: 'Locked',
      correct: 'Correct',
      incorrect: 'Incorrect — answer locked',
      readinessTitle: 'Readiness by Track (out of 30)',
      downloadsTitle: 'Download Results in All Formats',
      downloadJson: 'JSON (.json)',
      downloadCsv: 'Excel / CSV (.csv)',
      downloadMd: 'Markdown (.md)',
      downloadTxt: 'Plain Text (.txt)',
      downloadHtml: 'HTML Report (.html)',
      signInToSave: 'Sign in with Gmail to save your official test scores.',
    },
    search: {
      sectionTitle: '05. AI-Powered Topic Search',
      sectionDesc:
        'Search any HTML tag, CSS rule, JS method, React hook, or Backend concept — instant curriculum lookup paired with structured AI answers.',
      placeholder: 'Try: box-sizing, useLayoutEffect, closest(), N+1 query, <details>...',
      askAiBtn: 'Explain with AI',
      askingBtn: 'Generating AI answer...',
      localMatchesTitle: 'Matching Curriculum & Glossary Entries',
      aiResultTitle: 'Structured AI Explanation',
      takeawaysTitle: 'Practical Takeaways',
      codeExampleTitle: 'Code Example',
      noLocalMatches: 'No exact local match found — click Explain with AI above for a full breakdown.',
      errorPrefix: 'Error',
      suggestionsLabel: 'Quick topics',
    },
    admin: {
      sectionTitle: '06. Admin Console',
      sectionDesc:
        'Monitor all Gmail-registered learners, view active study time and exam scores, and publish curriculum updates exclusively as Admin.',
      accessDenied: 'Access restricted to the verified Admin account (asusadmin21@gmail.com).',
      learnersTitle: 'Registered Learners & Live Results',
      refreshBtn: 'Refresh',
      colLearner: 'Learner',
      colRole: 'Role',
      colTime: 'Active Time',
      colLessons: 'Lessons',
      colLabs: 'Labs',
      colExam: 'Tests (180)',
      colActions: 'Actions',
      resetExamBtn: 'Unlock Tests',
      exportAllCsv: 'Export All CSV',
      exportAllJson: 'Export All JSON',
      publishTitle: 'Publish New Curriculum Update',
      fieldTrack: 'Track',
      fieldTitle: 'Update Title',
      fieldSummary: 'Clear Summary',
      fieldCode: 'Practical Code Snippet',
      publishBtn: 'Publish Update',
      publishedListTitle: 'Published Updates',
      deleteBtn: 'Delete',
    },
    footerNote: 'FrontendCore · Available in New Uzbek Latin, Russian, and English · Cross-platform.',
  },
};
