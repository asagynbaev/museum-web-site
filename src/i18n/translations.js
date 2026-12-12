/**
 * UI-тексты для трёх языков: русский (ru), кыргызский (ky), английский (en).
 *
 * Переводы смысловые, а не буквальные: поэтичные формулировки описаний залов
 * и манифеста адаптированы под каждый язык. Кыргызский текст желательно отдать
 * на финальную вычитку носителю — особенно образные фразы.
 *
 * Строки с выделенным словом (<em>) хранятся сегментами: [{ t }, { t, em: true }].
 */

const ru = {
  code: 'ru',
  brandSub: 'Парк высоких технологий · КР',

  nav: { halls: 'Залы', visit: 'Визит', contacts: 'Контакты', tickets: 'Билеты' },

  closed: {
    badge: 'Скоро',
    text: 'Музей ещё не открыт для посетителей — мы заканчиваем подготовку залов. Дату открытия объявим в Instagram.',
    cta: 'Мы в Instagram',
  },

  hero: {
    eyebrow: 'Парк высоких технологий · Бишкек',
    title: [
      [{ t: 'Память,' }],
      [{ t: 'написанная ' }, { t: 'светом', em: true }],
    ],
    sub:
      'Иммерсивный музей из семи залов, где древние образы Кыргызстана — ' +
      'петроглифы, барс, беркут, Ысык-Көл — оживают в цифровом свете.',
    scrollcue: 'Пройти семь залов',
  },

  manifesto: {
    lead: [
      { t: 'От наскальных знаков ' },
      { t: 'Саймалуу-Таша', em: true },
      { t: ' до искусственного интеллекта — семь пространств, собранных из света, воды и движения.' },
    ],
    body1:
      'Это не выставка, на которую смотрят. Музей реагирует на каждого, кто входит: ' +
      'проекции текут под ногами, рисунки оживают на стенах, отражения уходят в бесконечность.',
    body2:
      'Каждый зал — отдельный мир со своим светом, цветом и ритмом. ' +
      'Путь длиной примерно в час ведёт от истоков до будущего.',
    stats: ['Залов', 'Минут пути', 'Проекция'],
  },

  hall: { zone: 'Зал' },

  halls: {
    hall1: {
      name: 'Эволюция',
      alt: 'Большой зал',
      desc:
        'С первого шага вас окружает живая материя. Реки света текут по полу и стенам, ' +
        'вспыхивают звёздными полями и снова сворачиваются в первичный хаос. ' +
        'Зал дышит и меняет цвет вместе с вами.',
      specs: ['360° проекция', 'пол и стены', 'генеративный свет'],
    },
    hall2: {
      name: 'Портал',
      alt: 'Коридор',
      desc:
        'Узкий коридор из света — переход между мирами. Неоновые линии уводят в глубину, ' +
        'медленно меняют цвет и растворяют само ощущение стен. ' +
        'Здесь вы оставляете прошлый зал позади.',
      specs: ['переход', 'свет + дым', 'смена цвета'],
    },
    hall3: {
      name: 'Зеркало',
      alt: 'Күзгү',
      desc:
        'Тысячи светящихся сфер отражают друг друга до бесконечности. Вы стоите внутри ' +
        'отражения, у которого нет дна, — и не сразу понимаете, где заканчиваетесь вы ' +
        'и начинается свет.',
      specs: ['бесконечное отражение', 'зеркальные сферы'],
    },
    hall4: {
      name: 'Животные Красной книги Кыргызстана',
      alt: 'Узнавайте редких животных. Берегите природу.',
      desc:
        'Познакомьтесь со снежным барсом, маралом и другими редкими животными из Красной книги ' +
        'Кыргызстана. Ваш рисунок оживёт в цифровом пространстве и напомнит, почему важно ' +
        'сохранять природу.',
      specs: ['интерактив', 'дополненная реальность', 'сканирование рисунка'],
    },
    hall5: {
      name: 'Иссык-Куль',
      alt: 'Ысык-Көл',
      desc:
        'Вода приходит в зал. Волны и водопады стекают по поверхностям, лёд дышит холодом, ' +
        'свет колышется как на дне озера. ' +
        'Священное море Кыргызстана — на расстоянии вытянутой руки.',
      specs: ['вода и лёд', 'проекция на 4 стены'],
    },
    hall6: {
      name: 'AkylAI',
      alt: 'Искусственный интеллект',
      desc:
        'Лицо, собранное из тысяч точек света, смотрит на вас и отвечает. Здесь технологии ' +
        'обретают голос — и говорят по-кыргызски. Точка, где наследие встречается с будущим.',
      specs: ['живой портрет', 'голосовой ИИ', 'кыргызский язык'],
    },
    hall7: {
      name: 'Цветы',
      alt: 'Гүлдөр',
      desc:
        'Гигантские цветы раскрываются вокруг, бабочки поднимаются в воздух, барсёнок спит ' +
        'среди лепестков. Зал, из которого не хочется уходить, — ' +
        'и которым заканчивается путешествие.',
      specs: ['сад света', 'интерактивные бабочки'],
    },
  },

  visit: {
    title: [{ t: 'Спланируйте ' }, { t: 'визит', em: true }],
    whereH: 'Где',
    whereBig: 'Парк высоких технологий',
    whereCity: 'Бишкек, Кыргызская Республика',
    address: 'просп. Чуй, 265/1, здание ПВТ',
    openMap: 'Открыть в 2ГИС',
    hoursH: 'Часы работы',
    days: [
      ['Вторник — Пятница', '10:00–20:00'],
      ['Суббота — Воскресенье', '10:00–21:00'],
      ['Понедельник', 'выходной'],
      ['Сеансы', 'каждый час, 10:00–19:00'],
    ],
    ticketsH: 'Билеты',
    pricePending: '— сом',
    closedNote: 'Продажа билетов приостановлена до официального открытия.',
    buy: 'Купить билет',
    route: 'Построить маршрут',
    duration: 'Длительность · ~60 мин · 7 залов',
  },

  checkout: {
    eyebrow: 'Билеты',
    close: 'Закрыть',
    som: 'сом',
    tariffs: {
      adult: 'Взрослый',
      reduced: 'Детский / студент',
      family: 'Семейный (2+2)',
      voucher: 'Сертификат',
      test: 'Тест (1 сом)',
    },

    whenTitle: 'Когда придёте?',
    whenHint: 'Вход по сеансам каждый час. Внутри можно оставаться сколько угодно.',
    dateLabel: 'Дата',
    timeLabel: 'Время входа',
    prevMonth: 'Предыдущий месяц',
    nextMonth: 'Следующий месяц',
    pickDate: 'Выберите день в календаре',
    noSlots: 'На этот день сеансов нет',
    slotOpen: 'свободно',
    slotFew: 'осталось {n}',
    slotFull: 'мест нет',
    slotPast: 'прошёл',
    next: 'Дальше',
    visitLabel: 'Сеанс',
    change: 'Изменить',
    seatsLeft: 'В этом сеансе осталось мест: {n}',
    entryNote: 'Вход с {from} до {until}',
    weekdaysShort: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
    weekdays: ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'],
    months: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'],
    monthsOf: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
    dateFmt: '{wd}, {d} {m}',

    cartTitle: 'Сколько вас будет?',
    minus: 'Убрать',
    plus: 'Добавить',
    emailLabel: 'E-mail',
    emailPlaceholder: 'you@example.com',
    emailHint: 'На этот адрес придёт билет с QR-кодом',
    total: 'Итого',
    pay: 'Перейти к оплате',
    creating: 'Создаём QR…',

    qrTitle: 'Отсканируйте QR',
    qrHint: 'Камерой телефона или приложением вашего банка — оплата пройдёт через KICB.',
    qrProcessingTitle: 'Платёж обрабатывается',
    qrProcessingHint: 'Не закрывайте окно — банк подтверждает операцию.',
    qrAlt: 'QR-код для оплаты',
    openApp: 'Открыть приложение банка',
    statusWaiting: 'Ожидаем оплату',
    statusProcessing: 'Подтверждаем',
    expiresIn: 'QR действителен ещё',
    cancel: 'Отменить оплату',

    doneTitle: 'Билет ваш',
    doneHint: 'Мы отправили его на {email}. Покажите QR на входе — распечатывать не нужно.',
    ticketCode: 'Код билета',
    doneCta: 'Готово',

    errorTitle: 'Что-то пошло не так',
    retry: 'Попробовать снова',
    errors: {
      create: 'Не удалось создать оплату. Попробуйте ещё раз.',
      network: 'Нет связи с сервером. Проверьте интернет.',
      bank: 'Банк временно недоступен. Попробуйте через минуту.',
      throttled: 'Слишком много попыток. Подождите пару минут.',
      declined: 'Платёж не прошёл — деньги не списаны.',
      expired: 'Время на оплату вышло. Создайте новый QR.',
      lost: 'Заказ не найден. Начните заново.',
      unavailable: 'Онлайн-касса пока недоступна. Билеты можно купить на входе в музей.',
      slotFull: 'Пока вы выбирали, места в этом сеансе закончились. Выберите другое время.',
      slotClosed: 'Продажа на этот сеанс уже закрыта. Выберите другое время.',
      schedule: 'Не удалось загрузить расписание. Обновите страницу.',
    },
  },

  footer: {
    colMuseum: 'Музей',
    linkHalls: 'Залы',
    linkVisit: 'Визит',
    linkTickets: 'Билеты',
    linkGroups: 'Группам и школам',
    groupsNote: 'Экскурсии для групп и сотрудничество — пишите на events@htp.kg',
    groupsSubject: 'Группа / сотрудничество',
    colContacts: 'Контакты',
    bottom1: '© 2026 Парк высоких технологий Кыргызской Республики',
    bottom2: 'Свет · Вода · Память · Технология',
  },

  ticket: {
    eyebrow: 'Билет',
    checking: 'Проверяем билет…',
    validTitle: 'Билет действителен',
    validNote: 'Покажите этот экран на входе. Билет действителен на одно посещение.',
    familyNote:
      'Билет на несколько человек. На входе показывайте QR по одному разу на каждого — ' +
      'не нужно проходить всей группой за один показ.',
    unknownTitle: 'Билет не найден',
    unknownNote: 'Такого билета нет или он не оплачен. Проверьте код в письме.',
    errorTitle: 'Не удалось проверить',
    errorNote: 'Нет связи с сервером. Обновите страницу через минуту.',
    seats: 'Мест',
    entries: 'Прошло',
    paid: 'Оплачено',
    paidAt: 'Дата оплаты',
    visit: 'Сеанс',
    entry: 'Вход',
    toSite: 'На сайт музея',
  },

  bars: {
    eyebrow: 'AI-гид музея',
    title: 'Поговорите с Кокуро',
    lead: 'Спросите голосом о залах, билетах и часах работы — по-русски, по-кыргызски, по-английски или по-японски.',
    start: 'Начать разговор',
    stop: 'Завершить',
    starting: 'Подключаемся…',
    loading: 'Кокуро просыпается…',
    loadError: 'Не удалось загрузить Кокуро. Обновите страницу.',
    listening: 'Кокуро слушает — говорите',
    waking: 'Секунду…',
    sayName: 'Чтобы начать разговор, скажите «Кокуро»',
    tapToWake: 'Коснитесь экрана, чтобы включить звук, и скажите «Кокуро»',
    reconnecting: 'Восстанавливаем связь…',
    micDenied: 'Нет доступа к микрофону. Разрешите его для этого сайта в настройках браузера.',
    error: 'Связь прервалась. Попробуйте ещё раз.',
    toSite: 'На сайт музея',
  },

  loader: { intro: 'Вступление', hero: 'Память, написанная светом' },

  rail: { caption: 'Маршрут' },

  backToTop: 'Наверх',
  carousel: { slide: 'Слайд' },

  a11y: { openMenu: 'Открыть меню', closeMenu: 'Закрыть меню' },
  meta: {
    title: 'AI Museum · Парк высоких технологий КР',
    description:
      'Иммерсивный музей из семи залов, где древние образы Кыргызстана — петроглифы, ' +
      'барс, беркут, Ысык-Көл — оживают в цифровом свете.',
  },
};

const ky = {
  code: 'ky',
  brandSub: 'Жогорку технологиялар паркы · КР',

  nav: { halls: 'Залдар', visit: 'Баруу', contacts: 'Байланыш', tickets: 'Билеттер' },

  closed: {
    badge: 'Жакында',
    text: 'Музей азырынча конокторду кабыл алган жок — залдарды даярдоону аяктап жатабыз. Ачылуу күнүн Instagram аркылуу жарыялайбыз.',
    cta: 'Instagram барак',
  },

  hero: {
    eyebrow: 'Жогорку технологиялар паркы · Бишкек',
    title: [
      [{ t: 'Эс-тутум —' }],
      [{ t: 'жарык', em: true }, { t: ' менен жазылган' }],
    ],
    sub:
      'Кыргызстандын байыркы образдары — петроглифтер, илбирс, бүркүт, Ысык-Көл — ' +
      'санарип жарыгында кайра жанданган жети залдуу иммерсивдик музей.',
    scrollcue: 'Жети залды кыдырып чыгыңыз',
  },

  manifesto: {
    lead: [
      { t: '' },
      { t: 'Саймалуу-Таштын', em: true },
      { t: ' аска сүрөттөрүнөн жасалма интеллектке чейин — жарыктан, суудан жана кыймылдан курулган жети мейкиндик.' },
    ],
    body1:
      'Бул жөн гана карап турган көргөзмө эмес. Музей ичине кирген ар бир адамга жооп берет: ' +
      'буттун астында проекциялар агып, дубалдарда сүрөттөр тирилип, чагылышуулар түбөлүккө созулат.',
    body2:
      'Ар бир зал — өзүнүн жарыгы, түсү жана ыргагы бар өзүнчө дүйнө. ' +
      'Болжол менен бир сааттык жол башаттан келечекке алып барат.',
    stats: ['Зал', 'Мүнөт жол', 'Проекция'],
  },

  hall: { zone: 'Зал' },

  halls: {
    hall1: {
      name: 'Эволюция',
      alt: 'Чоң зал',
      desc:
        'Биринчи кадамдан баштап сизди тирүү материя курчап турат. Жарык дарыялары пол менен ' +
        'дубалдарды бойлой агып, жылдыздуу талааларга айланып, кайра алгачкы башаламандыкка оролот. ' +
        'Зал сиз менен бирге дем алып, түсүн өзгөртөт.',
      specs: ['360° проекция', 'пол жана дубалдар', 'генеративдик жарык'],
    },
    hall2: {
      name: 'Портал',
      alt: 'Коридор',
      desc:
        'Жарыкка бөлөнгөн коридор сизди башка дүйнөгө алып барат. Неон сызыктары түсүн ' +
        'өзгөртүп, алдыга жетелейт. Бул жерден мурунку залды артта калтырып, жаңы дүйнөгө ' +
        'кадам таштайсыз.',
      specs: ['өтмө', 'жарык + түтүн', 'түс алмашуу'],
    },
    hall3: {
      name: 'Күзгү',
      alt: 'Чагылышуу',
      desc:
        'Миңдеген жаркыраган шарлар бири-бирин чексиздикке чейин чагылдырат. Сиз түбү жок ' +
        'чагылышуунун ичинде турасыз — жана өзүңүз кайда бүтүп, жарык кайдан башталганын ' +
        'дароо түшүнбөйсүз.',
      specs: ['чексиз чагылышуу', 'күзгү шарлар'],
    },
    hall4: {
      name: 'Кыргызстандын Кызыл китебине кирген жаныбарлар',
      alt: 'Сейрек жаныбарларды таанып, жаратылышты коргойлу!',
      desc:
        'Кызыл китептеги сейрек жаныбарлар менен таанышыңыз. Сиз боёгон сүрөт санарипте ' +
        'жанданып, жаратылышты сактоонун маанисин эске салат.',
      specs: ['интерактив', 'толукталган чындык', 'сүрөттү сканерлөө'],
    },
    hall5: {
      name: 'Ысык-Көл',
      alt: 'Ыйык деңиз',
      desc:
        'Залга суу толот. Толкундар менен шаркыратмалар беттерден агып, муз салкын дем алат, ' +
        'жарык көлдүн түбүндөгүдөй термелет. ' +
        'Кыргызстандын ыйык деңизи — кол сунса жете турган жерде.',
      specs: ['суу жана муз', '4 дубалга проекция'],
    },
    hall6: {
      name: 'AkylAI',
      alt: 'Жасалма интеллект',
      desc:
        'Миңдеген жарык чекиттеринен түзүлгөн жүз сизге карап, жооп берет. Бул жерде технология ' +
        'үн табат — жана кыргызча сүйлөйт. Мурас келечек менен жолуккан чекит.',
      specs: ['тирүү портрет', 'үн ИИ', 'кыргыз тили'],
    },
    hall7: {
      name: 'Гүлдөр',
      alt: 'Гүл бакча',
      desc:
        'Айланада алп гүлдөр ачылат, көпөлөктөр абага көтөрүлөт, илбирстин баласы ' +
        'желекчелердин арасында уктайт. Чыгыңыз келбеген зал — ' +
        'жана саякат ушуну менен аяктайт.',
      specs: ['жарык бакча', 'интерактивдүү көпөлөктөр'],
    },
  },

  visit: {
    title: [{ t: 'Барууну', em: true }, { t: ' пландаштырыңыз' }],
    whereH: 'Кайда',
    whereBig: 'Жогорку технологиялар паркы',
    whereCity: 'Бишкек, Кыргыз Республикасы',
    address: 'Чүй проспекти, 265/1, ЖТП имараты',
    openMap: '2ГИСтен ачуу',
    hoursH: 'Иштөө убактысы',
    days: [
      ['Шейшемби — Жума', '10:00–20:00'],
      ['Ишемби — Жекшемби', '10:00–21:00'],
      ['Дүйшөмбү', 'дем алыш'],
      ['Сеанстар', 'ар саат, 10:00–19:00'],
    ],
    ticketsH: 'Билеттер',
    pricePending: '— сом',
    closedNote: 'Билет сатуу расмий ачылганга чейин токтотулду.',
    buy: 'Билет сатып алуу',
    route: 'Маршрут түзүү',
    duration: 'Узактыгы · ~60 мүнөт · 7 зал',
  },

  checkout: {
    eyebrow: 'Билеттер',
    close: 'Жабуу',
    som: 'сом',
    tariffs: {
      adult: 'Чоңдор',
      reduced: 'Балдар / студент',
      family: 'Үй-бүлөлүк (2+2)',
      voucher: 'Сертификат',
      test: 'Тест (1 сом)',
    },

    whenTitle: 'Качан келесиз?',
    whenHint: 'Кирүү ар саат сайын сеанс менен. Ичинде каалаганча калсаңыз болот.',
    dateLabel: 'Күнү',
    timeLabel: 'Кирүү убактысы',
    prevMonth: 'Мурунку ай',
    nextMonth: 'Кийинки ай',
    pickDate: 'Календардан күндү тандаңыз',
    noSlots: 'Бул күнгө сеанс жок',
    slotOpen: 'бош',
    slotFew: '{n} орун калды',
    slotFull: 'орун жок',
    slotPast: 'өттү',
    next: 'Андан ары',
    visitLabel: 'Сеанс',
    change: 'Өзгөртүү',
    seatsLeft: 'Бул сеанста калган орун: {n}',
    entryNote: 'Кирүү убактысы: {from}–{until}',
    weekdaysShort: ['Дш', 'Шш', 'Шр', 'Бш', 'Жм', 'Иш', 'Жк'],
    weekdays: ['жекшемби', 'дүйшөмбү', 'шейшемби', 'шаршемби', 'бейшемби', 'жума', 'ишемби'],
    months: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'],
    monthsOf: ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'],
    dateFmt: '{d}-{m}, {wd}',

    cartTitle: 'Канчооңуз болосуз?',
    minus: 'Азайтуу',
    plus: 'Кошуу',
    emailLabel: 'E-mail',
    emailPlaceholder: 'you@example.com',
    emailHint: 'Билет QR коду менен ушул дарекке келет',
    total: 'Жалпы',
    pay: 'Төлөөгө өтүү',
    creating: 'QR түзүлүүдө…',

    qrTitle: 'QR кодду скандаңыз',
    qrHint: 'Телефондун камерасы же банк колдонмоңуз менен — төлөм KICB аркылуу өтөт.',
    qrProcessingTitle: 'Төлөм иштелүүдө',
    qrProcessingHint: 'Терезени жаппаңыз — банк операцияны ырастап жатат.',
    qrAlt: 'Төлөм үчүн QR код',
    openApp: 'Банк колдонмосун ачуу',
    statusWaiting: 'Төлөмдү күтүүдө',
    statusProcessing: 'Ырасталууда',
    expiresIn: 'QR дагы жарактуу',
    cancel: 'Төлөмдү жокко чыгаруу',

    doneTitle: 'Билет сиздики',
    doneHint: 'Аны {email} дарегине жөнөттүк. Кирүүдө QR кодду көрсөтүңүз — басып чыгаруунун кажети жок.',
    ticketCode: 'Билеттин коду',
    doneCta: 'Даяр',

    errorTitle: 'Бир жерден ката кетти',
    retry: 'Кайра аракет кылуу',
    errors: {
      create: 'Төлөмдү түзүү мүмкүн болбоду. Кайра аракет кылыңыз.',
      network: 'Сервер менен байланыш жок. Интернетти текшериңиз.',
      bank: 'Банк убактылуу жеткиликсиз. Бир мүнөттөн кийин аракет кылыңыз.',
      throttled: 'Аракет өтө көп болду. Бир нече мүнөт күтө туруңуз.',
      declined: 'Төлөм өткөн жок — акча алынган жок.',
      expired: 'Төлөө убактысы бүттү. Жаңы QR түзүңүз.',
      lost: 'Буйрутма табылган жок. Кайра баштаңыз.',
      unavailable: 'Онлайн-касса азырынча иштебейт. Билеттерди музейдин кире беришинен алсаңыз болот.',
      slotFull: 'Сиз тандап жатканда бул сеанстагы орундар бүтүп калды. Башка убакытты тандаңыз.',
      slotClosed: 'Бул сеанска сатуу жабылды. Башка убакытты тандаңыз.',
      schedule: 'Расписаниени жүктөө мүмкүн болбоду. Баракты жаңыртыңыз.',
    },
  },

  footer: {
    colMuseum: 'Музей',
    linkHalls: 'Залдар',
    linkVisit: 'Баруу',
    linkTickets: 'Билеттер',
    linkGroups: 'Топтор жана мектептер',
    groupsNote: 'Топтук экскурсиялар жана кызматташуу боюнча events@htp.kg дарегине жазыңыз',
    groupsSubject: 'Топ / кызматташуу',
    colContacts: 'Байланыш',
    bottom1: '© 2026 Кыргыз Республикасынын Жогорку технологиялар паркы',
    bottom2: 'Жарык · Суу · Эс-тутум · Технология',
  },

  ticket: {
    eyebrow: 'Билет',
    checking: 'Билет текшерилүүдө…',
    validTitle: 'Билет жарактуу',
    validNote: 'Кирүүдө ушул экранды көрсөтүңүз. Билет бир жолу баруу үчүн жарактуу.',
    familyNote:
      'Билет бир нече адамга жарактуу. Кирүүдө QR кодду ар бир адамга өзүнчө бир жолудан ' +
      'көрсөтүңүз — баары бирге бир көрсөтүүдө өтпөйт.',
    unknownTitle: 'Билет табылган жок',
    unknownNote: 'Мындай билет жок же төлөнгөн эмес. Каттагы кодду текшериңиз.',
    errorTitle: 'Текшерүү мүмкүн болбоду',
    errorNote: 'Сервер менен байланыш жок. Бир мүнөттөн кийин баракты жаңыртыңыз.',
    seats: 'Орун',
    entries: 'Өттү',
    paid: 'Төлөндү',
    paidAt: 'Төлөм күнү',
    visit: 'Сеанс',
    entry: 'Кирүү',
    toSite: 'Музей сайтына',
  },

  bars: {
    eyebrow: 'Музейдин AI-гиди',
    title: 'Кокуро менен сүйлөшүңүз',
    lead: 'Залдар, билеттер жана иш убактысы тууралуу үн менен сураңыз — кыргызча, орусча, англисче же японча.',
    start: 'Сүйлөшүүнү баштоо',
    stop: 'Аяктоо',
    starting: 'Туташууда…',
    loading: 'Кокуро ойгонуп жатат…',
    loadError: 'Кокурону жүктөө мүмкүн болбоду. Баракты жаңыртыңыз.',
    listening: 'Кокуро угуп жатат — сүйлөңүз',
    waking: 'Бир секунд…',
    sayName: 'Сүйлөшүүнү баштоо үчүн «Кокуро» деңиз',
    tapToWake: 'Үндү күйгүзүү үчүн экранга тийиңиз жана «Кокуро» деңиз',
    reconnecting: 'Байланыш калыбына келтирилүүдө…',
    micDenied: 'Микрофонго уруксат жок. Браузердин жөндөөлөрүнөн бул сайтка уруксат бериңиз.',
    error: 'Байланыш үзүлдү. Кайра аракет кылыңыз.',
    toSite: 'Музейдин сайтына',
  },

  loader: { intro: 'Кириш', hero: 'Жарык менен жазылган эс-тутум' },

  rail: { caption: 'Маршрут' },

  backToTop: 'Жогору',
  carousel: { slide: 'Слайд' },

  a11y: { openMenu: 'Менюну ачуу', closeMenu: 'Менюну жабуу' },
  meta: {
    title: 'AI Museum · Жогорку технологиялар паркы КР',
    description:
      'Кыргызстандын байыркы образдары — петроглифтер, илбирс, бүркүт, Ысык-Көл — ' +
      'санарип жарыгында тирилген жети залдуу иммерсивдик музей.',
  },
};

const en = {
  code: 'en',
  brandSub: 'High Technology Park · KR',

  nav: { halls: 'Halls', visit: 'Visit', contacts: 'Contacts', tickets: 'Tickets' },

  closed: {
    badge: 'Soon',
    text: "The museum hasn't opened to visitors yet — we're putting the final touches on the halls. We'll announce the opening date on Instagram.",
    cta: 'Follow on Instagram',
  },

  hero: {
    eyebrow: 'High Technology Park · Bishkek',
    title: [
      [{ t: 'Memory,' }],
      [{ t: 'written in ' }, { t: 'light', em: true }],
    ],
    sub:
      'An immersive museum of seven halls, where the ancient images of Kyrgyzstan — ' +
      'petroglyphs, the snow leopard, the golden eagle, Ysyk-Köl — come alive in digital light.',
    scrollcue: 'Walk the seven halls',
  },

  manifesto: {
    lead: [
      { t: 'From the rock carvings of ' },
      { t: 'Saimaluu-Tash', em: true },
      { t: ' to artificial intelligence — seven spaces built from light, water and motion.' },
    ],
    body1:
      'This is not an exhibition you simply look at. The museum responds to everyone who enters: ' +
      'projections flow beneath your feet, drawings come alive on the walls, reflections stretch into infinity.',
    body2:
      'Each hall is a separate world with its own light, colour and rhythm. ' +
      'A journey of about an hour leads from the origins to the future.',
    stats: ['Halls', 'Minutes', 'Projection'],
  },

  hall: { zone: 'Hall' },

  halls: {
    hall1: {
      name: 'Evolution',
      alt: 'Main Hall',
      desc:
        'From your first step, living matter surrounds you. Rivers of light flow across the floor ' +
        'and walls, flare into starfields and fold back into primordial chaos. ' +
        'The hall breathes and shifts colour with you.',
      specs: ['360° projection', 'floor & walls', 'generative light'],
    },
    hall2: {
      name: 'Portal',
      alt: 'Corridor',
      desc:
        'A narrow corridor of light — a passage between worlds. Neon lines draw you into the depth, ' +
        'slowly shift colour and dissolve the very sense of walls. ' +
        'Here you leave the previous hall behind.',
      specs: ['passage', 'light + haze', 'colour shift'],
    },
    hall3: {
      name: 'Mirror',
      alt: 'Küzgü',
      desc:
        'Thousands of glowing spheres reflect one another into infinity. You stand inside a ' +
        'reflection that has no bottom — and cannot tell at once where you end and the light begins.',
      specs: ['infinite reflection', 'mirror spheres'],
    },
    hall4: {
      name: "Animals of Kyrgyzstan's Red Data Book",
      alt: 'Discover Rare Wildlife. Protect Our Natural Heritage.',
      desc:
        'Meet the snow leopard, maral deer, and other rare animals. Watch your colored drawing ' +
        'come to life in a digital world and discover why protecting wildlife matters.',
      specs: ['interactive', 'augmented reality', 'drawing scan'],
    },
    hall5: {
      name: 'Issyk-Kul',
      alt: 'Ysyk-Köl',
      desc:
        'Water enters the hall. Waves and waterfalls run down the surfaces, ice breathes cold, ' +
        'light ripples as on a lake bed. ' +
        'The sacred sea of Kyrgyzstan — within arm’s reach.',
      specs: ['water & ice', 'projection on 4 walls'],
    },
    hall6: {
      name: 'AkylAI',
      alt: 'Artificial intelligence',
      desc:
        'A face made of thousands of points of light looks at you and answers. Here technology ' +
        'finds a voice — and speaks Kyrgyz. The point where heritage meets the future.',
      specs: ['living portrait', 'voice AI', 'Kyrgyz language'],
    },
    hall7: {
      name: 'Flowers',
      alt: 'Güldör',
      desc:
        'Giant flowers open all around, butterflies rise into the air, a snow-leopard cub sleeps ' +
        'among the petals. A hall you don’t want to leave — and the one that ends the journey.',
      specs: ['garden of light', 'interactive butterflies'],
    },
  },

  visit: {
    title: [{ t: 'Plan your ' }, { t: 'visit', em: true }],
    whereH: 'Where',
    whereBig: 'High Technology Park',
    whereCity: 'Bishkek, Kyrgyz Republic',
    address: 'Chuy Ave, 265/1, HTP building',
    openMap: 'Open in 2GIS',
    hoursH: 'Opening hours',
    days: [
      ['Tuesday — Friday', '10:00–20:00'],
      ['Saturday — Sunday', '10:00–21:00'],
      ['Monday', 'closed'],
      ['Time slots', 'hourly, 10:00–19:00'],
    ],
    ticketsH: 'Tickets',
    pricePending: '— som',
    closedNote: 'Ticket sales are paused until the official opening.',
    buy: 'Buy a ticket',
    route: 'Get directions',
    duration: 'Duration · ~60 min · 7 halls',
  },

  checkout: {
    eyebrow: 'Tickets',
    close: 'Close',
    som: 'som',
    tariffs: {
      adult: 'Adult',
      reduced: 'Child / student',
      family: 'Family (2+2)',
      voucher: 'Gift voucher',
      test: 'Test (1 som)',
    },

    whenTitle: 'When are you coming?',
    whenHint: 'Entry by hourly time slots. Once inside, stay as long as you like.',
    dateLabel: 'Date',
    timeLabel: 'Entry time',
    prevMonth: 'Previous month',
    nextMonth: 'Next month',
    pickDate: 'Pick a day in the calendar',
    noSlots: 'No time slots on this day',
    slotOpen: 'available',
    slotFew: '{n} left',
    slotFull: 'sold out',
    slotPast: 'passed',
    next: 'Next',
    visitLabel: 'Time slot',
    change: 'Change',
    seatsLeft: 'Seats left in this slot: {n}',
    entryNote: 'Entry from {from} to {until}',
    weekdaysShort: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
    weekdays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    monthsOf: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    dateFmt: '{wd}, {d} {m}',

    cartTitle: 'How many of you?',
    minus: 'Remove',
    plus: 'Add',
    emailLabel: 'E-mail',
    emailPlaceholder: 'you@example.com',
    emailHint: 'Your ticket with a QR code goes to this address',
    total: 'Total',
    pay: 'Continue to payment',
    creating: 'Creating QR…',

    qrTitle: 'Scan the QR',
    qrHint: 'With your phone camera or your banking app — payment runs through KICB.',
    qrProcessingTitle: 'Payment is processing',
    qrProcessingHint: 'Keep this window open — the bank is confirming the transaction.',
    qrAlt: 'Payment QR code',
    openApp: 'Open banking app',
    statusWaiting: 'Waiting for payment',
    statusProcessing: 'Confirming',
    expiresIn: 'QR valid for',
    cancel: 'Cancel payment',

    doneTitle: 'The ticket is yours',
    doneHint: 'We sent it to {email}. Show the QR at the entrance — no need to print it.',
    ticketCode: 'Ticket code',
    doneCta: 'Done',

    errorTitle: 'Something went wrong',
    retry: 'Try again',
    errors: {
      create: 'Could not start the payment. Please try again.',
      network: 'No connection to the server. Check your internet.',
      bank: 'The bank is temporarily unavailable. Try again in a minute.',
      throttled: 'Too many attempts. Please wait a couple of minutes.',
      declined: 'The payment did not go through — you were not charged.',
      expired: 'The payment window has closed. Create a new QR.',
      lost: 'Order not found. Please start over.',
      unavailable: 'Online ticketing is not available yet. Tickets can be bought at the museum entrance.',
      slotFull: 'The seats in this slot ran out while you were choosing. Please pick another time.',
      slotClosed: 'Sales for this slot have closed. Please pick another time.',
      schedule: 'Could not load the schedule. Refresh the page.',
    },
  },

  footer: {
    colMuseum: 'Museum',
    linkHalls: 'Halls',
    linkVisit: 'Visit',
    linkTickets: 'Tickets',
    linkGroups: 'Groups & schools',
    groupsNote: 'Group visits and partnerships — write to events@htp.kg',
    groupsSubject: 'Group visit / partnership',
    colContacts: 'Contacts',
    bottom1: '© 2026 High Technology Park of the Kyrgyz Republic',
    bottom2: 'Light · Water · Memory · Technology',
  },

  ticket: {
    eyebrow: 'Ticket',
    checking: 'Checking the ticket…',
    validTitle: 'Ticket is valid',
    validNote: 'Show this screen at the entrance. Valid for a single visit.',
    familyNote:
      'This ticket admits several people. At the entrance, scan the QR once per person — ' +
      'not once for the whole group.',
    unknownTitle: 'Ticket not found',
    unknownNote: 'No such ticket, or it has not been paid. Check the code in your email.',
    errorTitle: 'Could not verify',
    errorNote: 'No connection to the server. Refresh the page in a minute.',
    seats: 'Seats',
    entries: 'Entered',
    paid: 'Paid',
    paidAt: 'Payment date',
    visit: 'Time slot',
    entry: 'Entry',
    toSite: 'To the museum site',
  },

  bars: {
    eyebrow: 'Museum AI guide',
    title: 'Talk to Kokuro',
    lead: 'Ask about the halls, tickets and opening hours by voice — in English, Russian, Kyrgyz or Japanese.',
    start: 'Start talking',
    stop: 'End',
    starting: 'Connecting…',
    loading: 'Kokuro is waking up…',
    loadError: 'Could not load Kokuro. Please refresh the page.',
    listening: 'Listening — go ahead',
    waking: 'One moment…',
    sayName: 'To start talking, say “Kokuro”',
    tapToWake: 'Tap the screen to turn on sound, then say “Kokuro”',
    reconnecting: 'Reconnecting…',
    micDenied: 'No microphone access. Allow it for this site in your browser settings.',
    error: 'The connection dropped. Please try again.',
    toSite: 'Museum website',
  },

  loader: { intro: 'Intro', hero: 'Memory written in light' },

  rail: { caption: 'Route' },

  backToTop: 'Top',
  carousel: { slide: 'Slide' },

  a11y: { openMenu: 'Open menu', closeMenu: 'Close menu' },
  meta: {
    title: 'AI Museum · High Technology Park KR',
    description:
      'An immersive museum of seven halls where the ancient images of Kyrgyzstan — ' +
      'petroglyphs, the snow leopard, the golden eagle, Ysyk-Köl — come alive in digital light.',
  },
};

export const translations = { ru, ky, en };
export const LANGS = [
  { code: 'ru', label: 'RU' },
  { code: 'ky', label: 'KG' },
  { code: 'en', label: 'EN' },
];
