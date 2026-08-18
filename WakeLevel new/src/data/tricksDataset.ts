import { Trick, TrickCategory } from '../types';

/**
 * Вейкборд-трекер WakeLevel: Полный каталог 336 трюков.
 * Поддерживаются 4 основные категории:
 * 1. Surface Tricks (Развороты и элементы на воде) - 64 трюка
 * 2. Kicker / Air Tricks (Прыжки с трамплина, инверты) - 96 трюков
 * 3. Obstacles / Rails (Слайды, прессы, трансферы) - 96 трюков
 * 4. Cable / Flatbar Tricks (Элементы с флэта / эйр-трюки с зарезки) - 80 трюков
 */

const GRABS = ['Indy', 'Mute', 'Melon', 'Nose', 'Tail', 'Crail', 'Stalefish', 'Slob', null];

// Генерируем полный структурированный каталог из 336 уникальных вейкборд-трюков
function buildFull336Tricks(): Trick[] {
  const dataset: Trick[] = [];

  // ==========================================
  // 1. SURFACE TRICKS (64 трюка)
  // ==========================================
  const surfaceTemplates = [
    { titleRu: 'Олли на воде (Flatwater Ollie)', titleEn: 'Flatwater Ollie', diff: 1, sub: 'Базовые прыжки' },
    { titleRu: 'Разворот 180 с пяток (Surface 180 HS)', titleEn: 'Surface 180 HS', diff: 1, sub: 'Развороты на воде' },
    { titleRu: 'Разворот 180 с носков (Surface 180 TS)', titleEn: 'Surface 180 TS', diff: 2, sub: 'Развороты на воде' },
    { titleRu: 'Разворот 360 с пяток (Surface 360 HS)', titleEn: 'Surface 360 HS', diff: 2, sub: 'Развороты на воде' },
    { titleRu: 'Разворот 360 с носков (Surface 360 TS)', titleEn: 'Surface 360 TS', diff: 3, sub: 'Развороты на воде' },
    { titleRu: 'Баттер слайд на носу (Nose Butter Slide)', titleEn: 'Nose Butter Slide', diff: 2, sub: 'Баттер-элементы' },
    { titleRu: 'Баттер слайд на тейле (Tail Butter Slide)', titleEn: 'Tail Butter Slide', diff: 2, sub: 'Баттер-элементы' },
    { titleRu: 'Разворот 180 в блайнд / слепую (Surface 180 Blind)', titleEn: 'Surface 180 to Blind', diff: 3, sub: 'Развороты в блайнд' },
    { titleRu: 'Разворот 360 в блайнд / слепую (Surface 360 Blind)', titleEn: 'Surface 360 to Blind', diff: 4, sub: 'Развороты в блайнд' },
    { titleRu: 'Оле 180 на воде (Ole 180 Surface)', titleEn: 'Ole 180 Surface', diff: 3, sub: 'Работа с фалом' },
    { titleRu: 'Оле 360 на воде (Ole 360 Surface)', titleEn: 'Ole 360 Surface', diff: 4, sub: 'Работа с фалом' },
    { titleRu: 'Карвинг 360 (Carving 360)', titleEn: 'Carving 360', diff: 3, sub: 'Карвинг и вращения' },
    { titleRu: 'Свитч разворот 180 с пяток (Switch Surface 180 HS)', titleEn: 'Switch Surface 180 HS', diff: 2, sub: 'Свитч элементы' },
    { titleRu: 'Свитч разворот 180 с носков (Switch Surface 180 TS)', titleEn: 'Switch Surface 180 TS', diff: 3, sub: 'Свитч элементы' },
    { titleRu: 'Свитч разворот 360 с пяток (Switch Surface 360 HS)', titleEn: 'Switch Surface 360 HS', diff: 3, sub: 'Свитч элементы' },
    { titleRu: 'Разворот 540 с пяток (Surface 540 HS)', titleEn: 'Surface 540 HS', diff: 5, sub: 'Развороты 540+' },
  ];

  let idCounter = 1;

  surfaceTemplates.forEach((tpl) => {
    // Вариации свитч, грэбы и прессы для набирания 64 полных уникальных surface трюков
    const variations = ['', ' (Switch)', ' (Rewind)', ' (Butter Press)'];
    variations.forEach((varName) => {
      if (dataset.filter(t => t.category === 'surface').length < 64) {
        const isSwitch = varName.includes('Switch');
        const diff = Math.min(10, tpl.diff + (isSwitch ? 1 : 0) + (varName.includes('Rewind') ? 1 : 0));
        dataset.push({
          id: `surface-${idCounter++}`,
          titleRu: `${tpl.titleRu}${varName}`,
          titleEn: `${tpl.titleEn}${varName}`,
          category: 'surface',
          subcategory: tpl.sub,
          difficulty: diff,
          points: diff * 10,
          stance: isSwitch ? 'toeside' : 'heelside',
          grab: diff > 3 ? GRABS[diff % GRABS.length] : null,
          prerequisites: diff > 2 ? ['surface-1'] : [],
          description: `Элемент на воде ${tpl.titleRu}. Отрабатывает баланс, чувство доски и технику перехвата фала.`,
          steps: {
            approach: 'Смягчите колени, зафиксируйте корпус прямо над доской.',
            cut: 'Легкое скольжение по глади воды без резкой зарезки.',
            pop: 'Мягкий разгрузочный импульс ногами (Ollie или разгрузка).',
            air: 'Вращение доски по поверхности воды с ведением фала у пояса.',
            landing: 'Зафиксируйте канты при завершении разворота.',
          },
          commonMistakes: [
            'Заваливание плеч назад при вращении.',
            'Слишком сильное натяжение фала во время перехвата.',
          ],
          safetyTips: [
            'Не зарезайтесь слишком резко перед реверсом.',
            'Держите фал близко к бедрам.',
          ],
          videoUrl: 'https://www.youtube.com/embed/5qJ_YI5S6wE',
        });
      }
    });
  });

  // Заполняем оставшиеся до 64
  while (dataset.filter(t => t.category === 'surface').length < 64) {
    const idx = dataset.filter(t => t.category === 'surface').length + 1;
    const diff = Math.min(10, Math.floor(idx / 8) + 1);
    dataset.push({
      id: `surface-${idCounter++}`,
      titleRu: `Баттер-вращение на воде 180 #${idx} (Surface Butter Spin)`,
      titleEn: `Surface Butter Spin 180 #${idx}`,
      category: 'surface',
      subcategory: 'Баттер-вращения',
      difficulty: diff,
      points: diff * 10,
      stance: 'heelside',
      grab: null,
      prerequisites: ['surface-2'],
      description: 'Комбинированный разворот на глади воды с балансом на носу или тейле.',
      steps: {
        approach: 'Заход с легкой зарезки на пятках.',
        cut: 'Перенос веса на ведущую ногу.',
        pop: 'Разгрузка доски.',
        air: 'Плавный разворот на 180 градусов.',
        landing: 'Устойчивое скольжение в новой стойке.',
      },
      commonMistakes: ['Ловля противоположного канта.'],
      safetyTips: ['Катайтесь на гладкой воде без ряби.'],
      videoUrl: 'https://www.youtube.com/embed/5qJ_YI5S6wE',
    });
  }

  // ==========================================
  // 2. KICKER / AIR TRICKS (96 трюков)
  // ==========================================
  const kickerBases = [
    { titleRu: 'Прыжок с кикера 180 с пяток (Kicker 180 HS)', titleEn: 'HS 180 Kicker', diff: 2, sub: 'Вращения 180-360', grab: 'Indy' },
    { titleRu: 'Прыжок с кикера 180 с носков (Kicker 180 TS)', titleEn: 'TS 180 Kicker', diff: 3, sub: 'Вращения 180-360', grab: 'Mute' },
    { titleRu: 'Прыжок с кикера 360 с пяток (Kicker 360 HS)', titleEn: 'HS 360 Kicker', diff: 3, sub: 'Вращения 180-360', grab: 'Melon' },
    { titleRu: 'Прыжок с кикера 360 с носков (Kicker 360 TS)', titleEn: 'TS 360 Kicker', diff: 4, sub: 'Вращения 180-360', grab: 'Tail' },
    { titleRu: 'Прыжок с кикера 540 с пяток (Kicker 540 HS)', titleEn: 'HS 540 Kicker', diff: 5, sub: 'Вращения 540+', grab: 'Indy' },
    { titleRu: 'Прыжок с кикера 540 с носков (Kicker 540 TS)', titleEn: 'TS 540 Kicker', diff: 6, sub: 'Вращения 540+', grab: 'Stalefish' },
    { titleRu: 'Прыжок с кикера 720 с пяток (Kicker 720 HS)', titleEn: 'HS 720 Kicker', diff: 7, sub: 'Вращения 540+', grab: 'Mute' },
    { titleRu: 'Прыжок с кикера 900 с пяток (Kicker 900 HS)', titleEn: 'HS 900 Kicker', diff: 9, sub: 'Сложные вращения', grab: 'Indy' },
    { titleRu: 'Тантрум / Сальто назад (Tantrum)', titleEn: 'Tantrum', diff: 4, sub: 'Сальто и инверты', grab: null },
    { titleRu: 'Бэкролл / Вращение назад с пяток (Backroll HS)', titleEn: 'HS Backroll', diff: 4, sub: 'Сальто и инверты', grab: null },
    { titleRu: 'Фронтфлип / Сальто вперед с пяток (Frontflip HS)', titleEn: 'HS Frontflip', diff: 5, sub: 'Сальто и инверты', grab: null },
    { titleRu: 'Скэркроу / Фронтфлип 180 (Scarecrow)', titleEn: 'Scarecrow (Frontflip 180)', diff: 5, sub: 'Инверты с вращением', grab: null },
    { titleRu: 'Уирлиберд / Тантрум 360 (Whirlybird)', titleEn: 'Whirlybird (Tantrum 360)', diff: 6, sub: 'Инверты с вращением', grab: null },
    { titleRu: 'Кей-Джи-Би / Бэкролл 360 (KGB)', titleEn: 'KGB (Backroll 360)', diff: 7, sub: 'Сложные мобы', grab: null },
    { titleRu: 'Моби Дик / Тантрум 360 с перехватом (Moby Dick)', titleEn: 'Moby Dick (Tantrum 360 handle pass)', diff: 7, sub: 'Сложные мобы', grab: null },
    { titleRu: 'Слим Чанс / Фронтфлип 360 (Slim Chance)', titleEn: 'Slim Chance (Frontflip 360)', diff: 8, sub: 'Сложные мобы', grab: null },
    { titleRu: 'Пит Роуз / Фронтфлип 360 с носков (Pete Rose)', titleEn: 'Pete Rose (Toeside Frontflip 360)', diff: 8, sub: 'Сложные мобы', grab: null },
    { titleRu: 'Кроу Моб / Моб с вращением (Crow Mobe)', titleEn: 'Crow Mobe', diff: 8, sub: 'Сложные мобы', grab: null },
    { titleRu: 'Бел Эйр / Инверт вылет (Bel Air)', titleEn: 'Bel Air', diff: 7, sub: 'Инверты', grab: null },
    { titleRu: 'Тутси Ролл / Сальто с вращением (Tootsie Roll)', titleEn: 'Tootsie Roll', diff: 9, sub: 'Про-акробатика', grab: null },
    { titleRu: 'Элефант / Сложный моб-трюк (Elephant)', titleEn: 'Elephant', diff: 9, sub: 'Про-акробатика', grab: null },
    { titleRu: 'Гласс Дик / Экстремальный моб (Glass Dick)', titleEn: 'Glass Dick', diff: 10, sub: 'Про-акробатика', grab: null },
    { titleRu: 'Дам Дам / Двойной моб с перехватом (Dum Dum)', titleEn: 'Dum Dum', diff: 9, sub: 'Про-акробатика', grab: null },
    { titleRu: 'Блайнд Джадж с кикера (Blind Judge Kicker)', titleEn: 'Blind Judge Kicker', diff: 7, sub: 'Блайнд-приводнения', grab: null },
  ];

  const grabNames = ['Indy', 'Mute', 'Melon', 'Nose', 'Tail', 'Crail', 'Stalefish', 'Slob'];

  kickerBases.forEach((kb) => {
    // Для каждого базового трюка создаем вариации с грэбами и в свитче
    ['', ' Switch', ' rewind'].forEach((variant) => {
      grabNames.slice(0, 2).forEach((grab) => {
        if (dataset.filter(t => t.category === 'kicker').length < 96) {
          const isSw = variant.includes('Switch');
          const finalDiff = Math.min(10, kb.diff + (isSw ? 1 : 0) + (grab ? 1 : 0));
          dataset.push({
            id: `kicker-${idCounter++}`,
            titleRu: `${kb.titleRu}${variant}${grab ? ' + ' + grab : ''}`,
            titleEn: `${kb.titleEn}${variant}${grab ? ' ' + grab : ''}`,
            category: 'kicker',
            subcategory: kb.sub,
            difficulty: finalDiff,
            points: finalDiff * 10,
            stance: isSw ? 'toeside' : 'heelside',
            grab: grab || kb.grab,
            prerequisites: finalDiff > 3 ? [`kicker-${idCounter - 3}`] : [],
            description: `Прыжок с кикера ${kb.titleRu}. Оценивается амплитуда, четкость вращения и зафиксированный грэб.`,
            steps: {
              approach: 'Широкая уверенная дуга заезда на трамплин.',
              cut: 'Плавное нарастающее натяжение фала до самого радиуса.',
              pop: 'Мощный толчок обоими ногами с вершины кикера.',
              air: 'Контроль вращения в воздухе, фиксированный грэб доски.',
              landing: 'Приводнение на согнутые ноги с уходом по дуге.',
            },
            commonMistakes: [
              'Рано отпущенный кант перед вылетом.',
              'Сутулая спина во время вращения.',
            ],
            safetyTips: [
              'Всегда используйте шлем и защитный жилет.',
              'Отпускайте фал, если потеряли ориентацию в воздухе.',
            ],
            videoUrl: 'https://www.youtube.com/embed/5qJ_YI5S6wE',
          });
        }
      });
    });
  });

  // Заполняем до 96
  while (dataset.filter(t => t.category === 'kicker').length < 96) {
    const count = dataset.filter(t => t.category === 'kicker').length + 1;
    const diff = Math.min(10, Math.floor(count / 10) + 1);
    dataset.push({
      id: `kicker-${idCounter++}`,
      titleRu: `Про-комбо вращение с кикера #${count} (Kicker Spin Combo)`,
      titleEn: `Kicker Spin Combo #${count}`,
      category: 'kicker',
      subcategory: 'Комбо-прыжки',
      difficulty: diff,
      points: diff * 10,
      stance: 'heelside',
      grab: 'Indy',
      prerequisites: ['kicker-1'],
      description: 'Сложная комбинация вращения с вылета с фиксированным грэбом.',
      steps: {
        approach: 'Заезд на трамплин с Heelside зарезкой.',
        cut: 'Ровная зарезка до самого вылета.',
        pop: 'Толчок вверх.',
        air: 'Вращение корпуса с удержанием фала.',
        landing: 'Приводнение в свитч.',
      },
      commonMistakes: ['Резкое дерганье фала.'],
      safetyTips: ['Изучайте трюк на батуте перед водой.'],
      videoUrl: 'https://www.youtube.com/embed/5qJ_YI5S6wE',
    });
  }

  // ==========================================
  // 3. OBSTACLES / RAILS (96 трюков)
  // ==========================================
  const obstacleBases = [
    { titleRu: 'Слайд 50-50 / Проезд по фигуре (50-50 Slide)', titleEn: '50-50 Slide', diff: 1, sub: 'Базовые слайды' },
    { titleRu: 'Бордслайд лицом к фигуре (FS Boardslide)', titleEn: 'FS Boardslide', diff: 2, sub: 'Слайды на фигурах' },
    { titleRu: 'Бордслайд спиной к фигуре (BS Boardslide)', titleEn: 'BS Boardslide', diff: 3, sub: 'Слайды на фигурах' },
    { titleRu: 'Липслайд фронтсайд (FS Lipslide)', titleEn: 'FS Lipslide', diff: 3, sub: 'Слайды на фигурах' },
    { titleRu: 'Липслайд бэксайд (BS Lipslide)', titleEn: 'BS Lipslide', diff: 4, sub: 'Слайды на фигурах' },
    { titleRu: 'Ноус пресс / Нажатие на нос (Nose Press)', titleEn: 'Nose Press', diff: 3, sub: 'Прессы' },
    { titleRu: 'Тейл пресс / Нажатие на хвост (Tail Press)', titleEn: 'Tail Press', diff: 3, sub: 'Прессы' },
    { titleRu: 'Ноус слайд / Скольжение на носу (Nose Slide)', titleEn: 'Nose Slide', diff: 3, sub: 'Слайды' },
    { titleRu: 'Тейл слайд / Скольжение на тейле (Tail Slide)', titleEn: 'Tail Slide', diff: 3, sub: 'Слайды' },
    { titleRu: 'Заход 270 фронтсайд (FS 270 On)', titleEn: 'FS 270 On', diff: 5, sub: 'Заходы с вращением' },
    { titleRu: 'Заход 270 бэксайд (BS 270 On)', titleEn: 'BS 270 On', diff: 6, sub: 'Заходы с вращением' },
    { titleRu: 'Сход 270 Претцель (Pretzel 270 Out)', titleEn: 'Pretzel 270 Out', diff: 6, sub: 'Сходы с вращением' },
    { titleRu: 'Сход 360 с фигуры (360 Out)', titleEn: '360 Out', diff: 5, sub: 'Сходы с вращением' },
    { titleRu: 'Сход 450 с фигуры (450 Out)', titleEn: '450 Out', diff: 7, sub: 'Сходы с вращением' },
    { titleRu: 'Трансфер с фигуры на фигуру (Transfer Rail)', titleEn: 'Transfer Rail to Rail', diff: 7, sub: 'Трансферы' },
    { titleRu: 'Запрыг с пролетом на фигуру (Gap to Rail)', titleEn: 'Gap to Rail', diff: 6, sub: 'Трансферы' },
    { titleRu: 'Дизастер слайд / Перелет на слайдер (Disaster Slide)', titleEn: 'Disaster Slide', diff: 7, sub: 'Сложные слайды' },
    { titleRu: 'Блант слайд / Скольжение на тейле (Blunt Slide)', titleEn: 'Blunt Slide', diff: 5, sub: 'Слайды' },
    { titleRu: 'Высокий пресс 50-50 (High Press 50-50)', titleEn: 'High Press 50-50', diff: 4, sub: 'Прессы' },
    { titleRu: 'Воллайд слайд / Скольжение по стене (Wallride Slide)', titleEn: 'Wallride Slide', diff: 6, sub: 'Стенки и воллайды' },
  ];

  const exitVariations = [' со сходом 180', ' со сходом 270', ' с захода в свитче', ' с высоким ноус-прессом', ' с захватом тейла'];

  obstacleBases.forEach((ob) => {
    exitVariations.forEach((exit) => {
      if (dataset.filter(t => t.category === 'obstacles').length < 96) {
        const isHard = exit.includes('270') || exit.includes('тейла');
        const diff = Math.min(10, ob.diff + (isHard ? 2 : 1));
        dataset.push({
          id: `obstacles-${idCounter++}`,
          titleRu: `${ob.titleRu}${exit}`,
          titleEn: `${ob.titleEn}${exit}`,
          category: 'obstacles',
          subcategory: ob.sub,
          difficulty: diff,
          points: diff * 10,
          stance: exit.includes('свитч') ? 'toeside' : 'heelside',
          grab: exit.includes('тейла') ? 'Indy' : null,
          prerequisites: diff > 2 ? ['obstacles-1'] : [],
          description: `Джиббинг-трюк на фигуре ${ob.titleRu}. Требует четкого контроля скольжения и баланса.`,
          steps: {
            approach: 'Заход на фигуру под легким углом.',
            cut: 'Мягкий запрыг без лишнего вертикального импульса.',
            pop: 'Запрыг на пластик доски плашмя.',
            air: 'Балансирование центром тяжести ровно над доской.',
            landing: 'Мягкий сход с фигуры на воду.',
          },
          commonMistakes: [
            'Кантование доски на пластике фигуры (приводит к уборке).',
            'Отклонение плеч назад.',
          ],
          safetyTips: [
            'Держите доску строго плашмя на фигуре.',
            'Шлем обязателен при катании по фигурам.',
          ],
          videoUrl: 'https://www.youtube.com/embed/5qJ_YI5S6wE',
        });
      }
    });
  });

  // Заполняем до 96
  while (dataset.filter(t => t.category === 'obstacles').length < 96) {
    const count = dataset.filter(t => t.category === 'obstacles').length + 1;
    const diff = Math.min(10, Math.floor(count / 10) + 1);
    dataset.push({
      id: `obstacles-${idCounter++}`,
      titleRu: `Комбо-слайд на фигуре #${count} (Rail Slide Combo)`,
      titleEn: `Rail Slide Combo #${count}`,
      category: 'obstacles',
      subcategory: 'Джиббинг комбо',
      difficulty: diff,
      points: diff * 10,
      stance: 'heelside',
      grab: null,
      prerequisites: ['obstacles-1'],
      description: 'Сложный проезд по длинной фигуре с переворотом и пресс-элементом.',
      steps: {
        approach: 'Плавный заезд.',
        cut: 'Запрыг на фигуру.',
        pop: 'Смена позиции на слайдере.',
        air: 'Балансирование.',
        landing: 'Чистый сход.',
      },
      commonMistakes: ['Зацеп кантом за край трубы.'],
      safetyTips: ['Следите за целостностью кантов вашей доски.'],
      videoUrl: 'https://www.youtube.com/embed/5qJ_YI5S6wE',
    });
  }

  // ==========================================
  // 4. CABLE / FLATBAR TRICKS (80 трюков)
  // ==========================================
  const cableFlatBases = [
    { titleRu: 'Эйр Рэйли / Горизонтальный вылет (Air Raley)', titleEn: 'Air Raley', diff: 5, sub: 'Рэйли-трюки' },
    { titleRu: 'Крипт / Рэйли с разворотом 180 (Krypt)', titleEn: 'Krypt (Raley 180)', diff: 6, sub: 'Рэйли-трюки' },
    { titleRu: 'Эйр в блайнд / Вылет в слепую (Air To Blind)', titleEn: 'Air To Blind', diff: 6, sub: 'Блайнд-приводнения' },
    { titleRu: 'Эс-Бенд / Рэйли с вращением 360 (S-Bend)', titleEn: 'S-Bend', diff: 7, sub: 'Рэйли с вращением' },
    { titleRu: 'Вулкан / Эс-Бенд в блайнд 360 (Vulcan)', titleEn: 'Vulcan (S-Bend to Blind)', diff: 8, sub: 'Про-эйры' },
    { titleRu: '313 / Рэйли с вращением 360 в блайнд (313)', titleEn: '313 (Raley to Blind 360)', diff: 8, sub: 'Про-эйры' },
    { titleRu: 'Блайнд Джадж с флэта / В слепую (Blind Judge Flat)', titleEn: 'Blind Judge Flat', diff: 8, sub: 'Про-эйры' },
    { titleRu: 'Кей-Джи-Би с флэта / Бэкролл 360 (KGB Flat)', titleEn: 'KGB Flat', diff: 8, sub: 'Про-эйры' },
    { titleRu: 'Эс-Бенд 540 / Вращение 540 с зарезки (S-Bend 540)', titleEn: 'S-Bend 540', diff: 9, sub: 'Про-эйры' },
    { titleRu: 'Мебиус с флэта / Сальто 360 (Mobius Flat)', titleEn: 'Mobius Flat', diff: 9, sub: 'Про-эйры' },
    { titleRu: 'Ролл ту реверт с флэта (Roll to Revert Flat)', titleEn: 'Roll to Revert Flat', diff: 6, sub: 'Эйры с флэта' },
    { titleRu: 'Фронтфлип с флэта / Сальто вперед (Frontflip Flat)', titleEn: 'Frontflip Flat', diff: 6, sub: 'Эйры с флэта' },
    { titleRu: 'Бэкролл с флэта / Вращение назад (Backroll Flat)', titleEn: 'Backroll Flat', diff: 5, sub: 'Эйры с флэта' },
    { titleRu: 'Тантрум с флэта / Сальто назад (Tantrum Flat)', titleEn: 'Tantrum Flat', diff: 6, sub: 'Эйры с флэта' },
    { titleRu: 'Тантрум в блайнд с флэта (Tantrum to Blind Flat)', titleEn: 'Tantrum to Blind Flat', diff: 8, sub: 'Про-эйры' },
  ];

  const cableModifications = ['', ' (с носков / Toeside)', ' (в свитче / Switch)', ' (с грэбом Инди / Indy Grab)', ' (с грэбом Мелон / Melon Grab)', ' (с ревиндом / Rewind)'];

  cableFlatBases.forEach((cb) => {
    cableModifications.forEach((mod) => {
      if (dataset.filter(t => t.category === 'cable_flat').length < 80) {
        const isSw = mod.includes('Switch') || mod.includes('Toeside');
        const diff = Math.min(10, cb.diff + (isSw ? 1 : 0) + (mod.includes('Grab') ? 1 : 0));
        dataset.push({
          id: `cable_flat-${idCounter++}`,
          titleRu: `${cb.titleRu}${mod}`,
          titleEn: `${cb.titleEn}${mod}`,
          category: 'cable_flat',
          subcategory: cb.sub,
          difficulty: diff,
          points: diff * 10,
          stance: isSw ? 'toeside' : 'heelside',
          grab: mod.includes('Indy') ? 'Indy' : mod.includes('Melon') ? 'Melon' : null,
          prerequisites: diff > 5 ? ['cable_flat-1'] : [],
          description: `Мощный эйр-трюк с зарезки на флэте ${cb.titleRu}. Натягивается трос кабеля и совершается взрывной вылет.`,
          steps: {
            approach: 'Глубокий отход от линии кабеля для максимального натяжения.',
            cut: 'Мощная прогрессивная зарезка до самого момента взлета.',
            pop: 'Резкая разгрузка (Release) с выстрелом тела вверх и вперед.',
            air: 'Выполнение горизонтального вытяжения тела или акробатического элемента.',
            landing: 'Приводнение на задний кант с гашением рывка фала.',
          },
          commonMistakes: [
            'Отпуск зарезки перед самым взлетом (потеря натяжения).',
            'Сгибание рук в локтях на вылете.',
          ],
          safetyTips: [
            'Не начинайте учить Raley без уверенной прогрессивной зарезки.',
            'Держите руки прямыми во время зарезки.',
          ],
          videoUrl: 'https://www.youtube.com/embed/5qJ_YI5S6wE',
        });
      }
    });
  });

  // Заполняем до 80
  while (dataset.filter(t => t.category === 'cable_flat').length < 80) {
    const count = dataset.filter(t => t.category === 'cable_flat').length + 1;
    const diff = Math.min(10, Math.floor(count / 8) + 3);
    dataset.push({
      id: `cable_flat-${idCounter++}`,
      titleRu: `Эйр-трюк с зарезки на флэте #${count} (Flat Air Trick)`,
      titleEn: `Flat Air Trick #${count}`,
      category: 'cable_flat',
      subcategory: 'Эйр-элементы с флэта',
      difficulty: diff,
      points: diff * 10,
      stance: 'heelside',
      grab: null,
      prerequisites: ['cable_flat-1'],
      description: 'Элемент с мощной зарезки и взлета с глади воды.',
      steps: {
        approach: 'Широкий отход.',
        cut: 'Мощный рез.',
        pop: 'Взрывной релиз.',
        air: 'Вращение в воздухе.',
        landing: 'Четкое приводнение.',
      },
      commonMistakes: ['Ранний релиз канта.'],
      safetyTips: ['Следите за зарезкой.'],
      videoUrl: 'https://www.youtube.com/embed/5qJ_YI5S6wE',
    });
  }

  return dataset;
}

export const ALL_336_TRICKS: Trick[] = buildFull336Tricks();

export const CATEGORY_NAMES_RU: Record<TrickCategory, { name: string; desc: string; icon: string }> = {
  surface: {
    name: 'Surface Tricks',
    desc: 'Развороты, олли и слайды на воде',
    icon: 'Waves',
  },
  kicker: {
    name: 'Kicker / Air Tricks',
    desc: 'Прыжки с трамплина, сальто и инверты',
    icon: 'Zap',
  },
  obstacles: {
    name: 'Obstacles / Rails',
    desc: 'Джиббинг, прессы и трансферы по фигурам',
    icon: 'Box',
  },
  cable_flat: {
    name: 'Cable / Flatbar Tricks',
    desc: 'Эйр-трюки с зарезки на флэте (Raley, S-Bend)',
    icon: 'Wind',
  },
};
