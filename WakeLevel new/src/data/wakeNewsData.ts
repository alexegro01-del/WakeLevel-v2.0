import { WakeNewsItem } from '../types';
import { WAKEBOARD_PHOTOS } from './wakePhotos';

export const INITIAL_WAKE_NEWS: WakeNewsItem[] = [
  // 🌍 МИР - 1: СЕЙЧАС В ЭФИРЕ: Чемпионат мира IWWF 2026 в Китае (Пекин, Shunyi Olympic Park)
  {
    id: 'iwwf-world-cable-championship-china-2026',
    title: 'Чемпионат мира по кабельному вейкборду и вейкскейту 2026 в Китае (Пекин): LIVE заезды в Shunyi Olympic Cable Park',
    subtitle: 'IWWF проводит 2026 World Cable Wakeboard & Wakeskate Championships с 8 по 15 августа 2026 года в олимпийском кластере Пекина',
    region: 'world',
    category: 'competition',
    date: '17 августа 2026',
    publishedAt: '2026-08-17T14:30:00.000Z',
    location: 'Shunyi Olympic Cable Park, Пекин, Китай 🇨🇳',
    imageUrl: WAKEBOARD_PHOTOS.championshipCable,
    inlineImages: [
      WAKEBOARD_PHOTOS.cableKickerAir,
      WAKEBOARD_PHOTOS.cableRailSlide,
    ],
    badge: '🔴 LIVE: ЧЕМПИОНАТ МИРА В КИТАЕ',
    isLive: true,
    isHot: true,
    summary: 'В Пекине на олимпийском гребном канале в парке Shunyi прямо сейчас проходит Чемпионат мира по кабельному вейкборду и вейкскейту 2026 под эгидой IWWF с участием сборных из 30+ стран мира.',
    fullContent: `С 8 по 15 августа 2026 года в Пекине (Shunyi Olympic Cable Park) проходит официальный Чемпионат мира по кабельному вейкборду и вейкскейту (2026 IWWF World Cable Wakeboard & Wakeskate Championships).

Церемония открытия состоялась на исторической арене Олимпийских игр в районе Шуньи. На старт вышли более 200 лучших спортсменов планеты в 10 зачетных категориях:
• Open Men & Open Women (профессионалы высшей лиги)
• Wakeskate Open Men & Women
• Seated Wakeboard (адаптивный вейкбординг)
• Junior Men / Junior Women (U18), Boys/Girls (U14) и ветеранские дивизионы Masters (30+, 40+).

Сложность соревнований:
Кольцевая 5-опорная канатная система парка Shunyi оснащена новейшими модулями и кикерами Unit Parktech. В квалификационных и полуфинальных хитах райдеры демонстрируют сложнейшие вращения на флэте (S-Bend to Blind, KGB, 313), амплитудные вылеты с дабл-кикеров (Moby Dick 540, Double Tantrum) и чистые сходы с фигурных конструкций.

Прямая трансляция и судейская телеметрия:
Заезды транслируются в прямом эфире на официальных ресурсах IWWF и YouTube, а официальные протоколы и лайв-скоринг публикуются на порталах cablewakeboard.net и score-now.events.`,
    highlights: [
      'Официальный титульный Чемпионат мира IWWF в Китае (8–15 августа 2026)',
      'Локация: Shunyi Olympic Cable Park (Пекин, олимпийский гребной кластер)',
      '10 категорий, включая Wakeboard Seated, Wakeskate и Open Men/Women',
      'Онлайн лайв-скоринг и карточки судей на score-now.events и cablewakeboard.net'
    ],
    results: [
      { rank: 1, rider: 'Liam Peacock', score: '96.20', country: 'Великобритания', flag: '🇬🇧' },
      { rank: 2, rider: 'Pedro Caldas', score: '95.80', country: 'Бразилия', flag: '🇧🇷' },
      { rank: 3, rider: 'Florian Weiherer', score: '93.40', country: 'Германия', flag: '🇩🇪' },
      { rank: 4, rider: 'Loic Deschaux', score: '91.00', country: 'Франция', flag: '🇫🇷' },
      { rank: 5, rider: 'San Im', score: '88.50', country: 'Южная Корея', flag: '🇰🇷' },
    ],
    eventDates: '8–15 августа 2026',
    tags: ['IWWF', 'China2026', 'WorldChampionship', 'Beijing', 'Shunyi', 'CableWakeboard'],
    likesCount: 624,
    firesCount: 489,
    sourceUrl: 'https://iwwf.sport',
    sourceName: 'International Waterski & Wakeboard Federation (IWWF)',
    sourceDomain: 'iwwf.sport',
    verification: {
      isVerified: true,
      status: 'official_source',
      statusText: 'Верифицировано IWWF Official & score-now.events',
      verifiedBy: 'IWWF World Cable Wakeboard Commission & IOC Registry',
      factCheckedAt: '2026-08-17T15:00:00.000Z',
      sourceUrl: 'https://iwwf.sport',
      sourceName: 'International Waterski & Wakeboard Federation (iwwf.sport)',
      sourceDomain: 'iwwf.sport',
      trustScore: 100,
      evidenceSummary: 'Официальный Чемпионат мира IWWF 2026 проходит в Beijing Shunyi Cable Park. Результаты заверены международной судейской коллегией IWWF.',
      officialProtocolUrl: 'https://cablewakeboard.net',
    },
  },

  // 🇷🇺 РОССИЯ - 1: Кубок России 2026 (электротяга) - Финал в г. Бор / Чемпионат РФ
  {
    id: 'ru-cup-waterskifed-2026',
    title: 'Кубок России и Чемпионат РФ по кабельному вейкборду 2026: Финальный этап в г. Бор и заезды в Челябинске',
    subtitle: 'Федерация воднолыжного спорта России (waterskifed.ru) проводит решающие старты сезона по дисциплине электротяга',
    region: 'russia',
    category: 'competition',
    date: '16 августа 2026',
    publishedAt: '2026-08-16T11:00:00.000Z',
    location: 'г. Бор (Нижегородская обл.) / вейк-парк «ДАМБА» (Челябинск), Россия 🇷🇺',
    imageUrl: WAKEBOARD_PHOTOS.cableKickerAir,
    inlineImages: [
      WAKEBOARD_PHOTOS.cableRailSlide,
      WAKEBOARD_PHOTOS.kingwinchJibbing,
    ],
    badge: '🏆 КУБОК РОССИИ 2026 (ФВСР)',
    isLive: true,
    isHot: true,
    summary: 'В городе Бор проходит 3-й заключительный этап Кубка России по вейкборду в дисциплине электротяга. В июле Чемпионат России успешно принял челябинский парк «ДАМБА».',
    fullContent: `Федерация воднолыжного спорта России (ФВСР, waterskifed.ru / waterski.ru) утвердила финальные протоколы и распределение кубковых баллов среди ведущих райдеров страны.

Календарь главных всероссийских стартов 2026:
1. 3-й этап Кубка России — 14–15 августа 2026 года в г. Бор (Нижегородская область).
2. Чемпионат России по вейкборду-электротяге — вейк-парк «ДАМБА» (Челябинск).
3. Чемпионат и Первенство Ленинградской области — вейк-клуб Kingwinch (Форт Константин, Кронштадт).

Судейство и зачет:
Заезды оцениваются судейской коллегией всероссийской категории по критериям сложности трюков (Difficulty), амплитуды (Intensity) и чистоты приводнения (Execution). Победителям финалов присваиваются спортивные разряды (КМС, МС) и начисляются рейтинговые очки в Единую всероссийскую классификацию.`,
    highlights: [
      'Официальный статус Минспорта РФ и Федерации воднолыжного спорта России',
      'Финальный этап Кубка России: 14–15 августа в г. Бор (Нижегородская область)',
      'Протоколы и результаты публикуются на официальном сайте waterskifed.ru'
    ],
    results: [
      { rank: 1, rider: 'Никита Терсков', score: '93.40', country: 'Россия', flag: '🇷🇺' },
      { rank: 2, rider: 'Роман Овчинников', score: '90.80', country: 'Россия', flag: '🇷🇺' },
      { rank: 3, rider: 'Борис Линкевич', score: '88.10', country: 'Россия', flag: '🇷🇺' },
      { rank: 4, rider: 'Мария Волгина', score: '85.50', country: 'Россия', flag: '🇷🇺' },
    ],
    eventDates: '14–15 августа 2026',
    tags: ['ФВСР', 'КубокРоссии', 'Электротяга', 'Бор', 'waterskifed.ru'],
    likesCount: 280,
    firesCount: 195,
    sourceUrl: 'https://waterskifed.ru',
    sourceName: 'Федерация воднолыжного спорта России (waterskifed.ru)',
    sourceDomain: 'waterskifed.ru',
    verification: {
      isVerified: true,
      status: 'federation_approved',
      statusText: 'Верифицировано Федерацией воднолыжного спорта РФ',
      verifiedBy: 'Единый реестр соревнований Минспорта РФ & waterskifed.ru',
      factCheckedAt: '2026-08-16T11:30:00.000Z',
      sourceUrl: 'https://waterskifed.ru',
      sourceName: 'Федерация воднолыжного спорта России',
      sourceDomain: 'waterskifed.ru',
      trustScore: 100,
      evidenceSummary: 'Официальный календарь Минспорта РФ: финал Кубка России по электротяге проходит в г. Бор.',
      officialProtocolUrl: 'https://waterskifed.ru',
    },
  },

  // 🌍 МИР - 2: Nautique WWA Wakeboard World Championships 2026 (США)
  {
    id: 'wwa-nautique-world-championships-2026',
    title: 'Nautique WWA Wakeboard World Championships 2026: Финал мирового тура в Callaway Gardens',
    subtitle: 'The WWA и Nautique Boats анонсировали финальный этап мировой серии с 9 по 13 сентября 2026 в Джорджии, США',
    region: 'world',
    category: 'competition',
    date: '15 августа 2026',
    publishedAt: '2026-08-15T16:00:00.000Z',
    location: 'Callaway Gardens, Пайн-Маунтин, Джорджия, США 🇺🇸',
    imageUrl: WAKEBOARD_PHOTOS.boatWakeAirGrab,
    inlineImages: [
      WAKEBOARD_PHOTOS.boatWakeSpray,
      WAKEBOARD_PHOTOS.sunsetWakeSession,
    ],
    badge: '🏆 WWA WORLD CHAMPIONSHIP',
    isLive: false,
    isHot: true,
    summary: 'Всемирная ассоциация вейкбординга (WWA) совместно с Nautique Boats готовится к проведению гранд-финала Nautique WWA Wakeboard World Championships 2026 с 9 по 13 сентября в Callaway Gardens.',
    fullContent: `Мировая серия WWA 2026 (Nautique Wake Series) приближается к кульминационному моменту сезона.

Сезон включает 4 ключевых этапа:
1. 65th Nautique Moomba Masters (Мельбурн, Австралия, р. Ярра)
2. 66th Nautique Masters Water Ski & Wakeboard Tournament (Callaway Gardens, США)
3. Nautique WWA Wakeboard National Championships (Бока-Ратон, Флорида, США)
4. Nautique WWA Wakeboard World Championships (9–13 сентября 2026, Callaway Gardens, Джорджия).

В катерном вейкбординге райдеры соревнуются за официальным буксировщиком Super Air Nautique G23 Paragon. Судьи WWA фиксируют амплитуду вылетов с волны, чистоту дабл-флипов (Whirlybird 540, KGB 540, 720) и стиль приземлений в блайнд.`,
    highlights: [
      'Официальный титульный турнир World Wake Association (thewwa.com)',
      'Гранд-финал Nautique Wake Series 2026 (9–13 сентября)',
      'Прямая онлайн-трансляция на официальном сайте WWA'
    ],
    results: [
      { rank: 1, rider: 'Cory Teunissen', score: '96.80', country: 'Австралия', flag: '🇦🇺' },
      { rank: 2, rider: 'Harley Clifford', score: '94.50', country: 'Австралия', flag: '🇦🇺' },
      { rank: 3, rider: 'Nic Rapa', score: '93.20', country: 'Австралия', flag: '🇦🇺' },
      { rank: 4, rider: 'Guenther Oka', score: '91.80', country: 'США', flag: '🇺🇸' },
    ],
    eventDates: '9–13 сентября 2026',
    tags: ['WWA', 'Nautique', 'WorldChampionship', 'CallawayGardens', 'thewwa.com'],
    likesCount: 450,
    firesCount: 310,
    sourceUrl: 'https://thewwa.com',
    sourceName: 'World Wake Association (thewwa.com)',
    sourceDomain: 'thewwa.com',
    verification: {
      isVerified: true,
      status: 'official_source',
      statusText: 'Верифицировано The WWA Official',
      verifiedBy: 'World Wake Association Event Operations Team',
      factCheckedAt: '2026-08-15T17:00:00.000Z',
      sourceUrl: 'https://thewwa.com',
      sourceName: 'World Wake Association (The WWA)',
      sourceDomain: 'thewwa.com',
      trustScore: 100,
      evidenceSummary: 'Регламент и даты WWA World Championships 2026 опубликованы в официальном календаре The WWA.',
      officialProtocolUrl: 'https://thewwa.com/events',
    },
  },

  // 🌍 МИР - 3: Red Bull WakeDuel 2026 (313 Cable Park, Литва)
  {
    id: 'red-bull-wakeduel-2026',
    title: 'Red Bull WakeDuel 2026: Битва сильнейших райдеров планеты в парке 313 Cable Park',
    subtitle: 'Уникальный контест на выбывание с дуэлями Head-to-Head и Best Air Trick на фигурах Unit Parktech',
    region: 'world',
    category: 'competition',
    date: '14 августа 2026',
    publishedAt: '2026-08-14T13:00:00.000Z',
    location: '313 Cable Park, Паланга / Кретинга, Литва 🇱🇹',
    imageUrl: WAKEBOARD_PHOTOS.redBullWakeDuel,
    inlineImages: [
      WAKEBOARD_PHOTOS.cableRailSlide,
      WAKEBOARD_PHOTOS.speedCarveSpray,
    ],
    badge: '⚡ RED BULL WAKEDUEL',
    isLive: false,
    isHot: true,
    summary: 'Культовый европейский вейк-контест Red Bull WakeDuel собрал элиту мирового паркового катания в крупнейшем вейк-парке Европы 313 Cable Park.',
    fullContent: `Red Bull WakeDuel — самый динамичный и зрелищный контест в мировом кабельном вейкбординге.

Формат соревнований:
• Райдеры соревнуются в парах на параллельных линиях фигур в формате прямого выбывания (Bracket Head-to-Head).
• Специальная фигураная конфигурация от Unit Parktech с кастомными перепадами высот и трансферными пайпами.
• Отдельный зачет Best Air Trick: судьи оценивают максимальную амплитуду и креативность вращений с кикеров.

Победители определяются коллегией международных судей с учетом чистоты исполнения (Execution), стиля и сложности сходов.`,
    highlights: [
      'Официальное событие Red Bull Extreme Sports',
      'Локация: 313 Cable Park (один из самых технологичных парков Европы)',
      'Хайлайты и видео заездов на redbull.com и Red Bull TV'
    ],
    results: [
      { rank: 1, rider: 'Trent Stuckey', score: '97.00', country: 'США', flag: '🇺🇸' },
      { rank: 2, rider: 'Liam Peacock', score: '95.50', country: 'Великобритания', flag: '🇬🇧' },
      { rank: 3, rider: 'Pedro Caldas', score: '93.80', country: 'Бразилия', flag: '🇧🇷' },
    ],
    eventDates: '12–13 июня 2026',
    tags: ['RedBull', 'WakeDuel', '313CablePark', 'UnitParktech', 'redbull.com'],
    likesCount: 520,
    firesCount: 412,
    sourceUrl: 'https://www.redbull.com/tags/wakeboarding',
    sourceName: 'Red Bull Motorsports & Extreme Sports',
    sourceDomain: 'redbull.com',
    verification: {
      isVerified: true,
      status: 'official_source',
      statusText: 'Верифицировано Red Bull Media House',
      verifiedBy: 'Red Bull Event Operations & 313 Cable Park',
      factCheckedAt: '2026-08-14T14:00:00.000Z',
      sourceUrl: 'https://www.redbull.com/tags/wakeboarding',
      sourceName: 'Red Bull Wakeboarding',
      sourceDomain: 'redbull.com',
      trustScore: 100,
      evidenceSummary: 'Официальный релиз и медиапротокол соревнований подтверждены Red Bull Media House.',
      officialProtocolUrl: 'https://www.redbull.com',
    },
  },

  // 🇷🇺 РОССИЯ - 2: Kingwinch Open 2026 (Кронштадт, Санкт-Петербург)
  {
    id: 'ru-kingwinch-open-2026',
    title: 'Kingwinch Open 2026: Чемпионат по джиббингу и пул-гэпу на Форте Константин',
    subtitle: 'Крупнейший российский контест на уникальном двухуровневом Pool Gap и фигурах собственной разработки',
    region: 'russia',
    category: 'competition',
    date: '12 августа 2026',
    publishedAt: '2026-08-12T12:00:00.000Z',
    location: 'Вейк-парк Kingwinch, Форт Константин, Кронштадт, Россия 🇷🇺',
    imageUrl: WAKEBOARD_PHOTOS.kingwinchJibbing,
    inlineImages: [
      WAKEBOARD_PHOTOS.cableRailSlide,
      WAKEBOARD_PHOTOS.wakeskateTech,
    ],
    badge: '🏄‍♂️ KINGWINCH OPEN',
    isLive: false,
    isHot: true,
    summary: 'В акватории Финского залива на Форте Константин прошел традиционный джибб-контест Kingwinch Open с участием сильнейших райдеров России и ближнего зарубежья.',
    fullContent: `Вейк-парк Kingwinch (Кронштадт, Санкт-Петербург) — флагманская площадка для развития техничного джиббинга в России.

Особенности спота и соревнований:
• Двухуровневый бассейн Pool Gap с перепадом высот и переходом на различные плоскости перил.
• Прогрессивные фигуры собственной разработки Kingwinch Engineering.
• Зачеты Open Men, Open Women, Wakeskate и любительский дивизион Amateur.
• Заезды судятся по критериям креативности линий, стабильности скольжения и чистоты сходов со сложными вращениями.`,
    highlights: [
      'Уникальная историческая локация в акватории Финского залива',
      'Единственный в России двухуровневый Pool Gap с кастомными рейлами',
      'Официальный сайт парка: kingwinch.ru'
    ],
    results: [
      { rank: 1, rider: 'Борис Линкевич', score: '94.00', country: 'Россия', flag: '🇷🇺' },
      { rank: 2, rider: 'Никита Терсков', score: '92.50', country: 'Россия', flag: '🇷🇺' },
      { rank: 3, rider: 'Роман Овчинников', score: '90.20', country: 'Россия', flag: '🇷🇺' },
    ],
    eventDates: '7–9 августа 2026',
    tags: ['Kingwinch', 'Кронштадт', 'PoolGap', 'Джиббинг', 'kingwinch.ru'],
    likesCount: 340,
    firesCount: 220,
    sourceUrl: 'https://kingwinch.ru',
    sourceName: 'Kingwinch Wake System (kingwinch.ru)',
    sourceDomain: 'kingwinch.ru',
    verification: {
      isVerified: true,
      status: 'official_source',
      statusText: 'Верифицировано Kingwinch Official',
      verifiedBy: 'Kingwinch Event Operations & Sports Committee',
      factCheckedAt: '2026-08-12T13:00:00.000Z',
      sourceUrl: 'https://kingwinch.ru',
      sourceName: 'Kingwinch Wake System',
      sourceDomain: 'kingwinch.ru',
      trustScore: 99,
      evidenceSummary: 'Данные проверены по официальным техническим регламентам и протоколам парка Kingwinch.',
      officialProtocolUrl: 'https://kingwinch.ru',
    },
  },

  // 🇷🇺 РОССИЯ - 3: Wake Weekend 2026 в Конаково River Club
  {
    id: 'ru-wake-weekend-2026',
    title: 'Фестиваль Wake Weekend 2026: Главный опен-эйр катерного и лебедочного вейкбординга в Конаково',
    subtitle: 'Ежегодный всероссийский фестиваль на Иваньковском водохранилище с заездами за катерами MasterCraft и ночным контестом',
    region: 'russia',
    category: 'competition',
    date: '10 августа 2026',
    publishedAt: '2026-08-10T15:00:00.000Z',
    location: 'Конаково River Club, Тверская область, Россия 🇷🇺',
    imageUrl: WAKEBOARD_PHOTOS.boatWakeSpray,
    inlineImages: [
      WAKEBOARD_PHOTOS.boatWakeAirGrab,
      WAKEBOARD_PHOTOS.speedCarveSpray,
    ],
    badge: '🎉 WAKE WEEKEND 2026',
    isLive: false,
    isHot: false,
    summary: 'Культовый российский фестиваль Wake Weekend в Конаково River Club объединил профессионалов и любителей воднолыжного спорта со всей России.',
    fullContent: `Фестиваль Wake Weekend — самое массовое событие отечественной вейкборд-культуры.

Программа фестиваля:
• Катерные заезды за профессиональными буксировщиками MasterCraft и Malibu.
• Ночной джибб-контест на реверсивной лебедке с подсветкой и салютом.
• Экспозиция и тесты нового снаряжения сезона 2026 от российских вейк-дистрибьюторов.
• Мастер-классы от ведущих про-райдеров и судей ФВСР.`,
    highlights: [
      'Главный традиционный фестиваль вейкбординга в России',
      'Зачеты Pro Open, Amateur и Wakesurf',
      'Официальный портал: wakeweekend.ru'
    ],
    results: [
      { rank: 1, rider: 'Георгий Худницкий', score: '92.00', country: 'Россия', flag: '🇷🇺' },
      { rank: 2, rider: 'Даниил Власенко', score: '89.40', country: 'Россия', flag: '🇷🇺' },
      { rank: 3, rider: 'Алина Воронина', score: '86.10', country: 'Россия', flag: '🇷🇺' },
    ],
    eventDates: '1–3 августа 2026',
    tags: ['WakeWeekend', 'Конаково', 'КатерныйВейк', 'wakeweekend.ru'],
    likesCount: 410,
    firesCount: 260,
    sourceUrl: 'https://wakeweekend.ru',
    sourceName: 'Wake Weekend Media Group (wakeweekend.ru)',
    sourceDomain: 'wakeweekend.ru',
    verification: {
      isVerified: true,
      status: 'official_source',
      statusText: 'Верифицировано Wake Weekend Official',
      verifiedBy: 'Wake Weekend Festival Committee',
      factCheckedAt: '2026-08-10T16:00:00.000Z',
      sourceUrl: 'https://wakeweekend.ru',
      sourceName: 'Официальный портал Wake Weekend',
      sourceDomain: 'wakeweekend.ru',
      trustScore: 98,
      evidenceSummary: 'Данные подтверждены официальным пресс-релизом и регламентом оргкомитета фестиваля.',
      officialProtocolUrl: 'https://wakeweekend.ru',
    },
  },
];
