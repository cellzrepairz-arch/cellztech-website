import type { SiteLanguage } from './site-copy';

const en = {
  eyebrow: 'Cellz Repairz · Chicago, IL', first: 'Phone repair', second: 'in Chicago.',
  intro: 'A cracked screen, a battery that won’t last, or a phone that won’t turn on? Tell us what happened. We’ll confirm the price and timing before we start.',
  start: 'Start a repair', services: 'What can we help you with?',
  links: [
    ['Device repairs', 'Phones, tablets, computers and consoles'],
    ['Shop phones', 'Unlocked phones and setup help'],
    ['Ultra Mobile', 'Prepaid plans and number transfers'],
    ['Xfinity Prepaid', 'Home internet, XB6-A and refills'],
    ['Sell a phone', 'Check your buyback price'],
    ['Accessories', 'Cases, chargers and screen protection']
  ],
  finder: 'What needs fixing?', guide: 'Choose your device and the problem. Then pick a time to bring it in.',
  device: 'Device', issue: 'What’s wrong?', next: 'Continue', all: 'Explore all repairs',
  unsure: 'Unsure? Choose “Other” and describe what you’ve noticed.',
  why: 'How it works', steps: [
    ['Tell us what happened', 'Select a model and a preferred drop-off window. Include any symptoms you’ve noticed.'],
    ['Get a quote', 'We check parts, timing and price with you. Some devices need an in-store inspection first.'],
    ['Bring it in', 'After we confirm your visit, bring your device to 3412 N Harlem Ave, Suite A.']
  ],
  visit: 'Visit CellzTech', directions: 'Get directions',
  ultra: 'Keep your number. Switch to Ultra Mobile.', ultraBody: 'Bring your unlocked phone to our Chicago shop. We’ll check compatibility, compare prepaid plans and help you transfer your number.',
  ultraHelp: 'Ask about plans', sim: 'SIM or eSIM', simBody: 'Ask about in-store pickup, shipping or eSIM setup for a compatible phone.',
  closedOffer: 'That promotion has ended. Ask us about current plans and pricing below.',
  hours: 'Mon–Fri 11–7 · Sat 11–3', price: 'We confirm today’s price, fees and renewal terms before activation.'
};
export const shop: Record<SiteLanguage, typeof en> = {
  en,
  pl: {
    eyebrow: 'Cellz Repairz · Chicago, IL', first: 'Naprawa telefonów', second: 'w Chicago.',
    intro: 'Pęknięty ekran, słaba bateria, a może telefon się nie włącza? Opisz problem. Przed naprawą potwierdzimy cenę i termin.',
    start: 'Zgłoś naprawę', services: 'W czym możemy pomóc?',
    links: [['Naprawy', 'Telefony, tablety, komputery i konsole'], ['Kup telefon', 'Odblokowane telefony i konfiguracja'], ['Ultra Mobile', 'Plany prepaid i przenoszenie numeru'], ['Xfinity Prepaid', 'Internet domowy, XB6-A i doładowania'], ['Sprzedaj telefon', 'Sprawdź wycenę skupu'], ['Akcesoria', 'Etui, ładowarki i szkła ochronne']],
    finder: 'Co wymaga naprawy?', guide: 'Wybierz urządzenie i rodzaj usterki, a następnie dogodny termin wizyty.',
    device: 'Urządzenie', issue: 'Co się dzieje?', next: 'Dalej', all: 'Zobacz wszystkie naprawy',
    unsure: 'Nie wiesz, co się stało? Wybierz ostatnią opcję i opisz objawy.',
    why: 'Jak to działa', steps: [
      ['Opisz problem', 'Wybierz model i dogodny termin dostarczenia sprzętu. Opisz objawy.'],
      ['Poznaj wycenę', 'Potwierdzimy dostępność części, termin i cenę. Czasami potrzebne są oględziny w serwisie.'],
      ['Przynieś urządzenie', 'Po potwierdzeniu wizyty przyjdź do nas na 3412 N Harlem Ave, lokal A.']
    ],
    visit: 'Odwiedź CellzTech', directions: 'Wyznacz trasę',
    ultra: 'Zachowaj numer. Przejdź do Ultra Mobile.', ultraBody: 'Przynieś odblokowany telefon do naszego sklepu w Chicago. Sprawdzimy zgodność, porównamy plany prepaid i pomożemy przenieść numer.',
    ultraHelp: 'Zapytaj o plany', sim: 'SIM lub eSIM', simBody: 'Zapytaj o odbiór karty w sklepie, wysyłkę lub konfigurację eSIM w zgodnym telefonie.',
    closedOffer: 'Ta promocja się zakończyła. Poniżej możesz zapytać o aktualne plany i ceny.',
    hours: 'Pon.–pt. 11–19 · Sob. 11–15', price: 'Przed aktywacją potwierdzimy aktualną cenę, opłaty i warunki odnowienia.'
  },
  es: {
    eyebrow: 'Cellz Repairz · Chicago, IL', first: 'Reparación de celulares', second: 'en Chicago.',
    intro: '¿Se rompió la pantalla, dura poco la batería o no enciende el teléfono? Cuéntanos qué pasó. Confirmaremos el precio y el plazo antes de empezar.',
    start: 'Solicitar reparación', services: '¿Cómo podemos ayudarte?',
    links: [['Reparaciones', 'Celulares, tabletas, computadoras y consolas'], ['Comprar un celular', 'Teléfonos desbloqueados y configuración'], ['Ultra Mobile', 'Planes prepagados y portabilidad'], ['Xfinity Prepaid', 'Internet en casa, XB6-A y recargas'], ['Vender un celular', 'Calcula su valor'], ['Accesorios', 'Fundas, cargadores y protectores']],
    finder: '¿Qué necesitas reparar?', guide: 'Elige tu dispositivo y el problema. Después, elige cuándo traerlo.',
    device: 'Dispositivo', issue: '¿Qué problema tiene?', next: 'Continuar', all: 'Ver todas las reparaciones',
    unsure: 'Si tienes dudas, elige la última opción y describe lo que ocurre.',
    why: 'Cómo funciona', steps: [
      ['Cuéntanos qué pasó', 'Elige el modelo y cuándo prefieres traerlo. Describe los síntomas.'],
      ['Recibe un presupuesto', 'Confirmaremos las piezas, el plazo y el precio. Algunos equipos requieren una revisión en la tienda.'],
      ['Trae tu dispositivo', 'Una vez confirmada la visita, tráelo a 3412 N Harlem Ave, local A.']
    ],
    visit: 'Visita CellzTech', directions: 'Cómo llegar',
    ultra: 'Cambia a Ultra Mobile y conserva tu número.', ultraBody: 'Trae tu celular desbloqueado a nuestra tienda en Chicago. Revisaremos la compatibilidad, compararemos planes prepagados y te ayudaremos a transferir tu número.',
    ultraHelp: 'Consultar planes', sim: 'SIM o eSIM', simBody: 'Pregunta por la recogida en tienda, el envío o la configuración de una eSIM en un teléfono compatible.',
    closedOffer: 'Esa promoción terminó. Consulta los planes y precios actuales a continuación.',
    hours: 'Lun–vie 11–19 · Sáb 11–15', price: 'Antes de activar, confirmamos el precio actual, los cargos y las condiciones de renovación.'
  },
  uk: {
    eyebrow: 'Cellz Repairz · Чикаго, Іллінойс', first: 'Ремонт телефонів', second: 'у Чикаго.',
    intro: 'Тріснув екран, швидко розряджається акумулятор чи телефон не вмикається? Розкажіть, що сталося. Ми узгодимо ціну й терміни до початку ремонту.',
    start: 'Замовити ремонт', services: 'Чим можемо допомогти?',
    links: [['Ремонт', 'Телефони, планшети, комп’ютери й консолі'], ['Купити телефон', 'Розблоковані телефони й налаштування'], ['Ultra Mobile', 'Передплачені тарифи й перенесення номера'], ['Xfinity Prepaid', 'Домашній інтернет, XB6-A і поповнення'], ['Продати телефон', 'Дізнайтеся вартість'], ['Аксесуари', 'Чохли, зарядні пристрої та захисне скло']],
    finder: 'Що потрібно відремонтувати?', guide: 'Виберіть пристрій і несправність, а потім зручний час для візиту.',
    device: 'Пристрій', issue: 'Що сталося?', next: 'Далі', all: 'Усі види ремонту',
    unsure: 'Якщо не знаєте причину, виберіть останній варіант і опишіть проблему.',
    why: 'Як це працює', steps: [
      ['Опишіть проблему', 'Виберіть модель і зручний час, щоб принести пристрій. Опишіть несправність.'],
      ['Отримайте оцінку', 'Узгодимо наявність деталей, терміни й ціну. Іноді потрібен огляд у майстерні.'],
      ['Принесіть пристрій', 'Після підтвердження візиту чекаємо на вас за адресою 3412 N Harlem Ave, офіс A.']
    ],
    visit: 'Завітайте до CellzTech', directions: 'Як дістатися',
    ultra: 'Переходьте до Ultra Mobile зі своїм номером.', ultraBody: 'Принесіть розблокований телефон до нашого магазину в Чикаго. Ми перевіримо сумісність, порівняємо передплачені тарифи й допоможемо перенести номер.',
    ultraHelp: 'Запитати про тарифи', sim: 'SIM або eSIM', simBody: 'Запитайте про самовивіз, доставку чи налаштування eSIM для сумісного телефона.',
    closedOffer: 'Цю акцію завершено. Нижче можна запитати про чинні тарифи й ціни.',
    hours: 'Пн–пт 11–19 · Сб 11–15', price: 'Перед активацією підтвердимо актуальну ціну, збори й умови продовження.'
  }
};
