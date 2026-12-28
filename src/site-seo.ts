import { siteCopy, type SiteLanguage } from './site-copy';
import { market } from './market-copy';
import { shop } from './shop-copy';
export const SITE_ORIGIN = 'https://cellztech.com';
export const SEO_IMAGE = `${SITE_ORIGIN}/iphone-stock.webp`;
export const publicSeoPages: Record<string, { title: string; description: string }> = {
  '/': { title: siteCopy.en.seo.homeTitle, description: siteCopy.en.seo.homeDescription },
  '/ultra-mobile': { title: siteCopy.en.seo.ultraTitle, description: siteCopy.en.seo.ultraDescription },
  '/shop': { title: 'Shop Phones & Accessories for Chicago Pickup | CellzTech', description: market.en.intro },
  '/repair-status': { title: 'Check Your Repair Status | CellzTech Chicago', description: shop.en.statusHelp },
  '/repairs': { title: 'iPhone, Samsung & Tablet Repair in Chicago | CellzTech', description: 'Screen, battery, charging port and back glass repairs in Chicago. Visit Cellz Repairz on N Harlem Ave or request a repair. We confirm price and timing first.' },
  '/book-repair': { title: 'Request a Phone Repair in Chicago | CellzTech', description: 'Tell CellzTech your device, repair issue and preferred drop-off time. Our Chicago team confirms parts, price and availability before your repair.' },
  '/ultra-sim': { title: 'Ultra Mobile SIM & Activation Help in Chicago | CellzTech', description: 'Ask about Ultra Mobile plans, SIM pickup, shipping or eSIM at CellzTech. Compare eligible offers and get local help transferring your number.' },
  '/xfinity-prepaid': { title: 'Xfinity Prepaid Internet in Chicago | CellzTech', description: 'Get local help with Xfinity Prepaid Internet at CellzTech, 3412 N Harlem Ave, Chicago. Ask about the XB6-A Wi-Fi gateway and setup.' },
  '/buyback': { title: 'Sell Your Phone | CellzTech Chicago', description: 'Explore phone buyback options with CellzTech in Chicago. Get a quote and find out what your device may be worth.' },
  '/phones': { title: 'Used & Unlocked Phones in Chicago | CellzTech', description: 'Explore used and unlocked phone options at CellzTech on N Harlem Ave in Chicago. Contact the store for current stock and setup help.' },
  '/accessories': { title: 'Phone Cases, Chargers & Accessories | CellzTech Chicago', description: 'Find phone cases, chargers, cables and screen protection at CellzTech in Chicago. Ask our local team about accessories for your device.' },
  '/about': { title: 'About Cellz Repairz & CellzTech | Chicago', description: 'Meet your local Chicago destination for phone repair, wireless plans, phone sales and accessories. CellzTech is operated by Cellz Repairz LLC.' },
  '/contact': { title: 'Contact Cellz Repairz | N Harlem Ave, Chicago', description: 'Visit Cellz Repairz at 3412 N Harlem Ave, STE A, Chicago, IL 60634. Call 773-413-7489. Open Monday–Friday 11–7 and Saturday 11–3.' }
};
type SeoMetadata = { title: string; description: string };
// Every public service route has its own translated metadata. Do not fall back to
// older marketing copy that describes booking features as future work.
const translatedSeoPages: Record<Exclude<SiteLanguage, 'en'>, Record<string, SeoMetadata>> = {
  pl: {
    '/repairs': { title: 'Naprawa iPhone, Samsung i tabletów w Chicago | CellzTech', description: 'Naprawa ekranów, baterii, gniazd ładowania i tylnego szkła w Chicago. Odwiedź Cellz Repairz przy N Harlem Ave lub zgłoś naprawę. Najpierw potwierdzamy cenę i termin.' },
    '/book-repair': { title: 'Zgłoś naprawę telefonu w Chicago | CellzTech', description: 'Podaj model urządzenia, opisz problem i wybierz preferowany termin oddania go do CellzTech. Przed naprawą potwierdzimy dostępność części, cenę i termin.' },
    '/ultra-sim': { title: 'Ultra Mobile: karty SIM i pomoc z aktywacją | CellzTech Chicago', description: 'Zapytaj o plany Ultra Mobile, odbiór lub wysyłkę karty SIM oraz eSIM. Porównaj dostępne oferty i uzyskaj pomoc z przeniesieniem numeru w CellzTech w Chicago.' },
    '/xfinity-prepaid': { title: 'Internet Xfinity Prepaid w Chicago | CellzTech', description: 'Pomoc z internetem Xfinity Prepaid w CellzTech, 3412 N Harlem Ave, Chicago. Zapytaj o modem XB6-A z routerem Wi-Fi i jego konfigurację.' },
    '/buyback': { title: 'Sprzedaj swój telefon | CellzTech Chicago', description: 'Sprawdź możliwości sprzedaży telefonu w CellzTech w Chicago. Poproś o wycenę i dowiedz się, ile może być warte Twoje urządzenie.' },
    '/phones': { title: 'Telefony używane i bez blokady operatora | CellzTech Chicago', description: 'Sprawdź telefony używane i bez blokady operatora w CellzTech przy N Harlem Ave w Chicago. Zapytaj o dostępne modele i pomoc z konfiguracją.' },
    '/accessories': { title: 'Etui, ładowarki i akcesoria do telefonów | CellzTech Chicago', description: 'Etui, ładowarki, kable i ochrona ekranu w CellzTech w Chicago. Zapytaj nas o akcesoria pasujące do Twojego urządzenia.' },
    '/about': { title: 'O Cellz Repairz i CellzTech | Chicago', description: 'Poznaj lokalny sklep i serwis w Chicago: naprawa telefonów, plany komórkowe, telefony i akcesoria. CellzTech jest marką Cellz Repairz LLC.' },
    '/contact': { title: 'Kontakt z Cellz Repairz | N Harlem Ave, Chicago', description: 'Odwiedź Cellz Repairz: 3412 N Harlem Ave, STE A, Chicago, IL 60634. Telefon: 773-413-7489. Poniedziałek–piątek 11:00–19:00, sobota 11:00–15:00.' }
  },
  es: {
    '/repairs': { title: 'Reparación de iPhone, Samsung y tabletas en Chicago | CellzTech', description: 'Reparación de pantallas, baterías, puertos de carga y cristal trasero en Chicago. Visita Cellz Repairz en N Harlem Ave o solicita una reparación. Confirmamos el precio y el plazo antes de empezar.' },
    '/book-repair': { title: 'Solicita una reparación de teléfono en Chicago | CellzTech', description: 'Indica tu dispositivo, el problema y cuándo prefieres llevarlo a CellzTech. Nuestro equipo de Chicago confirma las piezas, el precio y la disponibilidad antes de la reparación.' },
    '/ultra-sim': { title: 'SIM de Ultra Mobile y ayuda para activar | CellzTech Chicago', description: 'Consulta planes de Ultra Mobile, recogida o envío de SIM y opciones de eSIM. Compara ofertas y recibe ayuda para transferir tu número en CellzTech, Chicago.' },
    '/xfinity-prepaid': { title: 'Internet Xfinity Prepaid en Chicago | CellzTech', description: 'Recibe ayuda con Xfinity Prepaid Internet en CellzTech, 3412 N Harlem Ave, Chicago. Consulta la disponibilidad y configuración del módem XB6-A con Wi-Fi.' },
    '/buyback': { title: 'Vende tu teléfono | CellzTech Chicago', description: 'Consulta las opciones para vender tu teléfono a CellzTech en Chicago. Solicita una cotización y averigua cuánto podría valer tu dispositivo.' },
    '/phones': { title: 'Teléfonos usados y desbloqueados en Chicago | CellzTech', description: 'Explora teléfonos usados y desbloqueados en CellzTech, N Harlem Ave, Chicago. Consulta los modelos disponibles y la ayuda para configurarlos.' },
    '/accessories': { title: 'Fundas, cargadores y accesorios | CellzTech Chicago', description: 'Encuentra fundas, cargadores, cables y protectores de pantalla en CellzTech, Chicago. Pregunta por accesorios compatibles con tu dispositivo.' },
    '/about': { title: 'Acerca de Cellz Repairz y CellzTech | Chicago', description: 'Conoce tu tienda local de Chicago para reparar teléfonos, elegir planes móviles y comprar teléfonos y accesorios. CellzTech es operado por Cellz Repairz LLC.' },
    '/contact': { title: 'Contacta a Cellz Repairz | N Harlem Ave, Chicago', description: 'Visita Cellz Repairz: 3412 N Harlem Ave, STE A, Chicago, IL 60634. Llama al 773-413-7489. Lunes a viernes, 11:00 a. m.–7:00 p. m.; sábados, 11:00 a. m.–3:00 p. m.' }
  },
  uk: {
    '/repairs': { title: 'Ремонт iPhone, Samsung і планшетів у Чикаго | CellzTech', description: 'Ремонт екранів, акумуляторів, роз’ємів заряджання та заднього скла в Чикаго. Завітайте до Cellz Repairz на N Harlem Ave або подайте заявку. Ціну й терміни підтверджуємо заздалегідь.' },
    '/book-repair': { title: 'Заявка на ремонт телефону в Чикаго | CellzTech', description: 'Вкажіть пристрій, опишіть проблему та бажаний час, коли принесете його до CellzTech. Перед ремонтом підтвердимо наявність запчастин, ціну й терміни.' },
    '/ultra-sim': { title: 'SIM-картки Ultra Mobile та допомога з активацією | CellzTech Чикаго', description: 'Запитайте про плани Ultra Mobile, самовивіз або доставку SIM-картки та eSIM. Порівняйте пропозиції й отримайте допомогу з перенесенням номера в CellzTech у Чикаго.' },
    '/xfinity-prepaid': { title: 'Інтернет Xfinity Prepaid у Чикаго | CellzTech', description: 'Допомога з інтернетом Xfinity Prepaid у CellzTech за адресою 3412 N Harlem Ave, Чикаго. Запитайте про модем XB6-A з Wi-Fi та його налаштування.' },
    '/buyback': { title: 'Продайте свій телефон | CellzTech Чикаго', description: 'Дізнайтеся про можливість продати телефон у CellzTech у Чикаго. Попросіть оцінити пристрій і дізнайтеся його орієнтовну вартість.' },
    '/phones': { title: 'Вживані телефони без блокування оператором | CellzTech Чикаго', description: 'Перегляньте вживані телефони та моделі без блокування оператором у CellzTech на N Harlem Ave в Чикаго. Запитайте про наявність і допомогу з налаштуванням.' },
    '/accessories': { title: 'Чохли, зарядні пристрої та аксесуари | CellzTech Чикаго', description: 'Чохли, зарядні пристрої, кабелі й захист екрана в CellzTech у Чикаго. Запитайте про аксесуари, сумісні з вашим пристроєм.' },
    '/about': { title: 'Про Cellz Repairz і CellzTech | Чикаго', description: 'Познайомтеся з місцевим магазином і сервісом у Чикаго: ремонт телефонів, мобільні плани, телефони й аксесуари. CellzTech працює під управлінням Cellz Repairz LLC.' },
    '/contact': { title: 'Контакти Cellz Repairz | N Harlem Ave, Чикаго', description: 'Завітайте до Cellz Repairz: 3412 N Harlem Ave, STE A, Chicago, IL 60634. Телефон: 773-413-7489. Понеділок–п’ятниця 11:00–19:00, субота 11:00–15:00.' }
  }
};
const socialImageAlt: Record<SiteLanguage,string> = {
  en: 'A blue iPhone on a dark surface', pl: 'Niebieski iPhone na ciemnym tle',
  es: 'Un iPhone azul sobre una superficie oscura', uk: 'Синій iPhone на темному тлі'
};
export function pageSeoFor(path: string, lang: SiteLanguage, fallback: SeoMetadata): SeoMetadata {
  const t = siteCopy[lang];
  if (path === '/shop') return lang==='en' ? publicSeoPages[path] : { title: market[lang].title + ' | CellzTech Chicago', description: market[lang].intro };
  if (path === '/repair-status') return { title: shop[lang].status + ' | CellzTech Chicago', description: shop[lang].statusHelp };
  if (path === '/') return { title: t.seo.homeTitle, description: t.seo.homeDescription };
  if (path === '/ultra-mobile') return { title: t.seo.ultraTitle, description: t.seo.ultraDescription };
  return (lang === 'en' ? publicSeoPages[path] : translatedSeoPages[lang][path]) || fallback;
}
export function schemaFor(path: string, lang: SiteLanguage) {
  const t=siteCopy[lang]; const url=SITE_ORIGIN+path;
  const business = { '@type':'LocalBusiness', '@id':`${SITE_ORIGIN}/#business`, name:'Cellz Repairz', alternateName:'CellzTech', legalName:'Cellz Repairz LLC', url:`${SITE_ORIGIN}/`, telephone:'+1-773-413-7489', image:SEO_IMAGE, address:{ '@type':'PostalAddress',streetAddress:'3412 N Harlem Ave STE A',addressLocality:'Chicago',addressRegion:'IL',postalCode:'60634',addressCountry:'US'}, openingHoursSpecification:[{ '@type':'OpeningHoursSpecification', dayOfWeek:['Monday','Tuesday','Wednesday','Thursday','Friday'], opens:'11:00',closes:'19:00' },{ '@type':'OpeningHoursSpecification',dayOfWeek:'Saturday',opens:'11:00',closes:'15:00'}] };
  const graph: unknown[]=[business,{ '@type':'WebPage','@id':`${url}#webpage`,url,inLanguage:lang,about:{'@id':`${SITE_ORIGIN}/#business`} }];
  if (path === '/') {
    const urls = ['/repairs','/phones','/ultra-mobile','/xfinity-prepaid','/buyback','/accessories'];
    graph.push({'@type':'ItemList',name:shop[lang].services,itemListElement:shop[lang].links.map(([name],i)=>({'@type':'ListItem',position:i+1,name,url:SITE_ORIGIN+urls[i]}))});
  }
  if (path === '/ultra-mobile') {
    graph.push({'@type':'FAQPage','@id':url+'#faq',mainEntity:[t.faq[2],t.faq[5]].map(x=>({'@type':'Question',name:x.q,acceptedAnswer:{'@type':'Answer',text:x.a}}))});
  }
  return {'@context':'https://schema.org','@graph':graph};
}
export function applySiteSeo(path: string, lang: SiteLanguage, fallback: { title:string; description:string }) {
  const data=pageSeoFor(path,lang,fallback);
  document.documentElement.lang=lang;document.title=data.title;
  const meta=(key:string,value:string,property=false)=>{let node=document.head.querySelector<HTMLMetaElement>(`meta[${property?'property':'name'}="${key}"]`);if(!node){node=document.createElement('meta');node.setAttribute(property?'property':'name',key);document.head.appendChild(node);}node.content=value;};
  meta('description',data.description);meta('og:title',data.title,true);meta('og:description',data.description,true);meta('og:url',SITE_ORIGIN+path,true);meta('og:image',SEO_IMAGE,true);meta('og:locale',({en:'en_US',pl:'pl_PL',es:'es_US',uk:'uk_UA'})[lang],true);
  meta('og:image:alt',socialImageAlt[lang],true);
  meta('twitter:title',data.title);meta('twitter:description',data.description);meta('twitter:image',SEO_IMAGE);
  meta('twitter:image:alt',socialImageAlt[lang]);
  meta('robots',path==='/admin'?'noindex, nofollow':'index, follow');
  let canonical=document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');if(!canonical){canonical=document.createElement('link');canonical.rel='canonical';document.head.appendChild(canonical);}canonical.href=SITE_ORIGIN+path;
  let schema=document.getElementById('cellztech-schema');if(!schema){schema=document.createElement('script');schema.id='cellztech-schema';schema.setAttribute('type','application/ld+json');document.head.appendChild(schema);}schema.textContent=JSON.stringify(path==='/admin'?{}:schemaFor(path,lang));
}
