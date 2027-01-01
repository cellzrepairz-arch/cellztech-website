import type { SiteLanguage } from './site-copy';

const en = {
  showAll:'Show all',less:'Show fewer',
  brand: 'CellzTech Buyback', title:'What’s your phone', accent:'worth?',
  intro:'Check your estimate here. Bring your phone to our Chicago shop for a final offer.',
  steps:['Phone','Details','Condition'], pick:'Which phone do you have?', search:'Find a model', sample:'Try “15 Pro”',
  miss:'No matching models.', other:'Can’t find your device?', more:'Other device', describe:'Brand, model, storage and condition', example:'For example, Motorola Edge 256GB with a cracked screen',
  back:'Back', reset:'Start over', next:'Continue', estimate:'Get my estimate', ask:'Ask the shop',
  all:'Any', size:'Storage', anySize:'The estimate is the same for all storage sizes.', lock:'Carrier status', unknown:'Not sure',
  unlocked:'Unlocked',locked:'Carrier locked', lockHelp:'An unlocked phone can use another carrier’s SIM. This is separate from the screen passcode.',
  color:'Phone color', colors:{silver:'Silver',glacier:'Glacier',burgundy:'Burgundy',black:'Black',standard:'Other color'},
  find:'How do I check?', findInfo:'On iPhone, open Settings → General → About for the model, capacity and carrier lock. “No SIM restrictions” means unlocked. On Android, check About phone and Storage in Settings. Ask your carrier if unsure.',
  condition:'How does it look and work?', choose:'Choose the closest match. Multiple problems or a repair warning? Choose “Other issues”.',
  grades:[
    ['Excellent','Like new, no marks, low battery cycle count. Everything works.'],
    ['Good','Light wear, original parts and no cracks. Everything works.'],
    ['Heavy wear','Deep scratches, dents or fading. No cracks or other issues.'],
    ['Cracked front glass','Only the front glass is cracked. Display and touch work.'],
    ['Screen problems','Display or touch issues only. The phone can still be tested.'],
    ['Other issues','Back glass, camera, battery, repairs, multiple issues or unsure.'],
    ['Not working','No power, untestable or for parts.']
  ],
  terms:'Final payment depends on inspection, ownership, account locks and carrier eligibility.',
  inStore:'In-store estimate', loading:'Checking your estimate…', check:'Let’s check in store', review:'We need to see this device before we can give you a price.',
  stale:'We’re refreshing our prices. Contact the shop for today’s offer.', offline:'We couldn’t check pricing. Try again or contact the shop.', retry:'Try again',
  preview:'Estimate only. We’ll confirm the price after an in-store inspection.', instant:'No IMEI or contact details needed for an estimate.',
  text:'Text the shop', copy:'Copy details', copied:'Copied', edit:'Change details', hello:'Hi Cellz Repairz, I’d like to sell this device.', call:'Call', callback:'Request a call', send:'Send request',
  name:'First name', phone:'Phone number', consent:'Cellz Repairz may contact me about this request.', sending:'Sending…', received:'Request sent. Our shop will contact you.',
  failed:'We couldn’t confirm delivery. Please call or text us.', changed:'The estimate changed. Check it before sending.', invalid:'Enter your name and a valid US phone number.',
  address:'Visit Cellz Repairz', directions:'Get directions', note:'Chicago · In person', prep:'Before you visit', tips:[
    'Back up your data and bring the phone charged so we can test it.',
    'Know how to sign out of your Apple or Google account. Never share passwords.',
    'Bring a phone you own. We check the device in person before you accept an offer.'
  ]
};

const pl: typeof en = {
  brand:'Skup telefonów w CellzTech',title:'Ile jest wart',accent:'Twój telefon?',
  intro:'Sprawdź wstępną wycenę. Ostateczną ofertę otrzymasz po sprawdzeniu telefonu w naszym sklepie w Chicago.',
  showAll:'Pokaż wszystkie',less:'Pokaż mniej',
  steps:['Telefon','Szczegóły','Stan'],pick:'Jaki masz telefon?',search:'Wyszukaj model',sample:'Wpisz np. „15 Pro”',
  miss:'Nie znaleźliśmy takiego modelu.',other:'Nie widzisz swojego urządzenia?',more:'Inne urządzenie',describe:'Marka, model, pamięć i stan',example:'Np. Motorola Edge 256GB z pękniętym ekranem',
  back:'Wstecz',reset:'Zacznij od nowa',next:'Dalej',estimate:'Sprawdź wycenę',ask:'Zapytaj w sklepie',
  all:'Dowolna',size:'Pamięć',anySize:'Wycena jest taka sama dla każdej pojemności.',lock:'Blokada operatora',unknown:'Nie wiem',
  unlocked:'Bez blokady',locked:'Z blokadą',lockHelp:'Telefon bez blokady działa z kartą SIM innego operatora. Kod blokady ekranu to osobna kwestia.',
  color:'Kolor telefonu',colors:{silver:'Srebrny',glacier:'Glacier',burgundy:'Bordowy',black:'Czarny',standard:'Inny kolor'},
  find:'Jak to sprawdzić?',findInfo:'Na iPhonie wybierz Ustawienia → Ogólne → To urządzenie. Znajdziesz tam model, pojemność i blokadę operatora. „Brak ograniczeń karty SIM” oznacza brak blokady. W Androidzie sprawdź informacje o telefonie i pamięć w ustawieniach. W razie wątpliwości zapytaj operatora.',
  condition:'Jak wygląda i działa telefon?',choose:'Wybierz najlepiej pasujący opis. Przy kilku usterkach lub komunikacie o naprawie wybierz „Inne usterki”.',
  grades:[
    ['Idealny','Jak nowy, bez śladów użycia, mało cykli baterii. Wszystko działa.'],
    ['Dobry','Drobne ślady użycia, oryginalne części, bez pęknięć. W pełni sprawny.'],
    ['Mocno zużyty','Głębokie rysy, wgniecenia lub przebarwienia. Bez pęknięć i usterek.'],
    ['Pęknięta szybka','Pękła tylko przednia szybka. Obraz i dotyk działają.'],
    ['Problemy z ekranem','Tylko usterka obrazu lub dotyku. Telefon można przetestować.'],
    ['Inne usterki','Tył, aparat, bateria, naprawy, kilka problemów lub niepewny stan.'],
    ['Nie działa','Nie włącza się, nie da się go sprawdzić lub nadaje się na części.']
  ],
  terms:'Cena zależy od oględzin, potwierdzenia własności, blokad konta i statusu u operatora.',
  inStore:'Wstępna wycena skupu',loading:'Sprawdzamy wycenę…',check:'Sprawdzimy w sklepie',review:'Przed podaniem ceny musimy obejrzeć urządzenie.',
  stale:'Aktualizujemy cennik. Skontaktuj się ze sklepem po dzisiejszą ofertę.',offline:'Nie udało się pobrać wyceny. Spróbuj ponownie lub zadzwoń.',retry:'Spróbuj ponownie',
  preview:'To wstępna wycena. Cenę potwierdzimy po sprawdzeniu telefonu w sklepie.',instant:'Do wyceny nie potrzebujemy numeru IMEI ani danych kontaktowych.',
  text:'Wyślij SMS',copy:'Kopiuj szczegóły',copied:'Skopiowano',edit:'Zmień dane',hello:'Dzień dobry, chcę sprzedać to urządzenie w Cellz Repairz.',call:'Zadzwoń',callback:'Poproś o telefon',send:'Wyślij prośbę',
  name:'Imię',phone:'Numer telefonu',consent:'Zgadzam się na kontakt ze strony Cellz Repairz w sprawie wyceny.',sending:'Wysyłanie…',received:'Wysłano. Skontaktujemy się z Tobą.',
  failed:'Nie udało się potwierdzić wysyłki. Zadzwoń lub wyślij SMS.',changed:'Wycena uległa zmianie. Sprawdź ją przed wysłaniem.',invalid:'Podaj imię i prawidłowy numer telefonu w USA.',
  address:'Odwiedź Cellz Repairz',directions:'Wyznacz trasę',note:'Chicago · W sklepie',prep:'Przed wizytą',tips:[
    'Zrób kopię zapasową danych i naładuj telefon, żebyśmy mogli go przetestować.',
    'Upewnij się, że umiesz wylogować się z konta Apple lub Google. Zachowaj hasła dla siebie.',
    'Przynieś swój własny telefon. Sprawdzimy go na miejscu, zanim zaakceptujesz ofertę.'
  ]
};

const es: typeof en = {
  brand:'Recompra en CellzTech',title:'¿Cuánto vale',accent:'tu celular?',
  intro:'Consulta un estimado. Trae el celular a nuestra tienda en Chicago para recibir la oferta final.',
  showAll:'Ver todos',less:'Ver menos',
  steps:['Celular','Detalles','Estado'],pick:'¿Qué celular tienes?',search:'Buscar modelo',sample:'Prueba con “15 Pro”',
  miss:'No encontramos ese modelo.',other:'¿No encuentras tu dispositivo?',more:'Otro dispositivo',describe:'Marca, modelo, capacidad y estado',example:'Por ejemplo, Motorola Edge 256GB con pantalla rota',
  back:'Atrás',reset:'Empezar de nuevo',next:'Continuar',estimate:'Ver mi estimado',ask:'Consultar con la tienda',
  all:'Cualquiera',size:'Almacenamiento',anySize:'El estimado es el mismo para todas las capacidades.',lock:'Bloqueo de operador',unknown:'No sé',
  unlocked:'Desbloqueado',locked:'Bloqueado',lockHelp:'Un celular desbloqueado acepta la SIM de otro operador. El código de la pantalla es algo distinto.',
  color:'Color del celular',colors:{silver:'Plateado',glacier:'Glacier',burgundy:'Borgoña',black:'Negro',standard:'Otro color'},
  find:'¿Dónde lo veo?',findInfo:'En iPhone, abre Configuración → General → Información y busca el modelo, la capacidad y el bloqueo de operador. “Sin restricciones de SIM” indica que está desbloqueado. En Android, busca Acerca del teléfono y Almacenamiento en Configuración. Si tienes dudas, consulta a tu operador.',
  condition:'¿Cómo se ve y funciona?',choose:'Elige la descripción más cercana. Si tiene varias fallas o un aviso de reparación, elige “Otros problemas”.',
  grades:[
    ['Excelente','Como nuevo, sin marcas, con pocos ciclos de batería. Todo funciona.'],
    ['Bueno','Desgaste leve, piezas originales y sin grietas. Todo funciona.'],
    ['Muy usado','Rayones profundos, abolladuras o decoloración. Sin grietas ni fallas.'],
    ['Vidrio frontal roto','Solo está roto el vidrio frontal. La imagen y el tacto funcionan.'],
    ['Falla de pantalla','Solo falla la imagen o el tacto. Se puede probar el celular.'],
    ['Otros problemas','Tapa trasera, cámara, batería, reparaciones, varias fallas o dudas.'],
    ['No funciona','No enciende, no se puede probar o solo sirve para piezas.']
  ],
  terms:'La oferta final depende de la inspección, la verificación de propiedad, los bloqueos de cuenta y el estado con el operador.',
  inStore:'Estimado en tienda', loading:'Consultando el precio…', check:'Revisión en tienda',review:'Necesitamos revisar el dispositivo para darte un precio.',
  stale:'Estamos actualizando los precios. Consúltanos para recibir la oferta de hoy.',offline:'No pudimos verificar el precio. Inténtalo de nuevo o contáctanos.',retry:'Volver a intentar',
  preview:'Es un estimado. Confirmaremos el precio después de la revisión en tienda.',instant:'Puedes ver el estimado sin dar tu IMEI ni datos de contacto.',
  text:'Enviar SMS',copy:'Copiar detalles',copied:'Copiado',edit:'Cambiar datos',hello:'Hola, Cellz Repairz. Quiero vender este dispositivo.',call:'Llamar',callback:'Pedir una llamada',send:'Enviar solicitud',
  name:'Nombre',phone:'Teléfono',consent:'Acepto que Cellz Repairz me contacte sobre esta solicitud.',sending:'Enviando…',received:'Solicitud enviada. La tienda se comunicará contigo.',
  failed:'No pudimos confirmar el envío. Llámanos o envíanos un SMS.',changed:'El estimado cambió. Revísalo antes de enviar.',invalid:'Ingresa tu nombre y un teléfono válido de EE. UU.',
  address:'Visita Cellz Repairz',directions:'Cómo llegar',note:'Chicago · En tienda',prep:'Antes de venir',tips:[
    'Haz una copia de seguridad de tus datos y trae el celular cargado para probarlo.',
    'Asegúrate de saber cerrar sesión en tu cuenta de Apple o Google. Nunca compartas tus contraseñas.',
    'Trae un celular que sea tuyo. Lo revisaremos en persona antes de que aceptes la oferta.'
  ]
};

const uk: typeof en = {
  brand:'Викуп у CellzTech',title:'Скільки коштує',accent:'ваш телефон?',
  intro:'Дізнайтеся орієнтовну ціну. Принесіть телефон у наш магазин у Чикаго, щоб отримати остаточну пропозицію.',
  showAll:'Показати всі',less:'Згорнути',
  steps:['Телефон','Деталі','Стан'],pick:'Який у вас телефон?',search:'Знайти модель',sample:'Наприклад, «15 Pro»',
  miss:'Такої моделі не знайдено.',other:'Не знайшли свій пристрій?',more:'Інший пристрій',describe:'Марка, модель, обсяг пам’яті та стан',example:'Наприклад, Motorola Edge 256GB із тріснутим екраном',
  back:'Назад',reset:'Почати спочатку',next:'Далі',estimate:'Дізнатися ціну',ask:'Запитати в магазині',
  all:'Будь-яка',size:'Пам’ять',anySize:'Оцінка однакова для всіх обсягів пам’яті.',lock:'Блокування оператором',unknown:'Не знаю',
  unlocked:'Без блокування',locked:'З блокуванням',lockHelp:'Розблокований телефон працює із SIM-карткою іншого оператора. Код блокування екрана діє окремо.',
  color:'Колір телефона',colors:{silver:'Сріблястий',glacier:'Glacier',burgundy:'Бордовий',black:'Чорний',standard:'Інший колір'},
  find:'Як перевірити?',findInfo:'На iPhone перейдіть у Параметри → Загальні → Про пристрій. Там є модель, місткість і блокування оператором. «Немає обмежень SIM» означає, що телефон розблокований. На Android перегляньте дані про телефон і пам’ять у налаштуваннях. Якщо сумніваєтеся, запитайте оператора.',
  condition:'Як виглядає і працює телефон?',choose:'Виберіть найближчий опис. Якщо є кілька несправностей або повідомлення про ремонт, виберіть «Інші проблеми».',
  grades:[
    ['Відмінний стан','Як новий, без слідів використання, мало циклів батареї. Усе працює.'],
    ['Добрий стан','Незначні сліди використання, оригінальні деталі, без тріщин. Усе працює.'],
    ['Помітний знос','Глибокі подряпини, вм’ятини або зміна кольору. Без тріщин і несправностей.'],
    ['Тріснуте скло','Тріснуло лише переднє скло. Зображення й сенсор працюють.'],
    ['Проблеми з екраном','Несправний лише дисплей або сенсор. Телефон можна перевірити.'],
    ['Інші проблеми','Задня панель, камера, батарея, ремонти, кілька несправностей або сумніви.'],
    ['Не працює','Не вмикається, не підлягає перевірці або лише на запчастини.']
  ],
  terms:'Остаточна ціна залежить від огляду, підтвердження права власності, блокувань облікового запису та статусу в оператора.',
  inStore:'Попередня оцінка',loading:'Перевіряємо ціну…',check:'Огляд у магазині',review:'Щоб назвати ціну, нам потрібно оглянути пристрій.',
  stale:'Ми оновлюємо ціни. Зверніться в магазин за сьогоднішньою пропозицією.',offline:'Не вдалося перевірити ціну. Спробуйте ще раз або зв’яжіться з нами.',retry:'Спробувати ще раз',
  preview:'Ціна орієнтовна. Ми підтвердимо її після огляду в магазині.',instant:'Для оцінки не потрібні IMEI чи ваші контактні дані.',
  text:'Написати SMS',copy:'Скопіювати дані',copied:'Скопійовано',edit:'Змінити дані',hello:'Вітаю, Cellz Repairz! Хочу продати цей пристрій.',call:'Зателефонувати',callback:'Замовити дзвінок',send:'Надіслати запит',
  name:'Ім’я',phone:'Номер телефону',consent:'Дозволяю Cellz Repairz зв’язатися зі мною щодо цього запиту.',sending:'Надсилаємо…',received:'Запит надіслано. Ми зв’яжемося з вами.',
  failed:'Не вдалося підтвердити надсилання. Зателефонуйте або надішліть SMS.',changed:'Оцінка змінилася. Перевірте її перед надсиланням.',invalid:'Вкажіть ім’я та дійсний номер телефону в США.',
  address:'Завітайте в Cellz Repairz',directions:'Прокласти маршрут',note:'Чикаго · У магазині',prep:'Перед візитом',tips:[
    'Створіть резервну копію даних і зарядіть телефон перед перевіркою.',
    'Переконайтеся, що знаєте, як вийти з облікового запису Apple або Google. Нікому не повідомляйте паролі.',
    'Приносьте лише власний телефон. Ми оглянемо його, перш ніж ви погодитеся на пропозицію.'
  ]
};
export const buyCopy:Record<SiteLanguage,typeof en> = {en,pl,es,uk};
