import React,{useEffect,useState} from 'react';
import {ArrowLeft,ArrowRight,LockKeyhole,MessageSquareText,Phone,ShieldCheck,Store} from 'lucide-react';
import type {SiteLanguage} from './site-copy';
import './customer-access.css';
import {accountText} from './account-copy';

const en={
  eyebrow:'Customer access',title:'Shop at CellzTech',intro:'Already a CellzTech customer? Verify the mobile number on your store account to see our phones, accessories and prices.',
  pickup:'Your CellzTech account',help:'New customer or changed your number? Call us.',
  login:'Sign in to shop',phone:'US mobile number',send:'Text me a code',sms:'By requesting a code, you agree to receive a one-time verification text. Message and data rates may apply.',
  pinTitle:'Check your texts',hint:'If this number matches an eligible account, you’ll receive a six-digit code. It expires in 10 minutes.',
  code:'Verification code',enter:'View inventory',again:'Change number or send again',wait:'Please wait…',
  invalid:'Enter a valid 10-digit US mobile number.',expired:'We couldn’t verify that code. Check the number, try again or call the shop.',
  demo:'Preview only. Use the example number below. No text will be sent.',test:'Your test code',demoSend:'Try test sign-in',
  verified:'Verified number ending in',out:'Sign out',loading:'Checking access…',closed:'Online sign-in is unavailable. Call the store for current inventory.',retry:'Try again',
  signedOut:'Your session has ended. Sign in again to view inventory.',failedOut:'We couldn’t confirm sign-out. Retry before leaving this device.',required:'Enter your first name.'
};
export const access:Record<SiteLanguage,typeof en>={en,pl:{
  eyebrow:'Dostęp dla klientów',title:'Zakupy w CellzTech',intro:'Jesteś już klientem CellzTech? Potwierdź numer telefonu zapisany w sklepie, aby zobaczyć dostępne telefony, akcesoria i ceny.',
  pickup:'Twoje konto CellzTech',help:'Pierwsze zakupy lub zmiana numeru? Zadzwoń do nas.',
  login:'Zaloguj się do sklepu',phone:'Numer komórkowy w USA',send:'Wyślij kod SMS',sms:'Prosząc o kod, zgadzasz się na jednorazowy SMS weryfikacyjny. Operator może naliczyć opłaty za SMS i transmisję danych.',
  pinTitle:'Sprawdź SMS-y',hint:'Jeśli numer pasuje do uprawnionego konta, otrzymasz sześciocyfrowy kod. Kod jest ważny przez 10 minut.',
  code:'Kod weryfikacyjny',enter:'Zobacz produkty',again:'Zmień numer lub wyślij ponownie',wait:'Poczekaj…',
  invalid:'Wpisz prawidłowy 10-cyfrowy numer komórkowy w USA.',expired:'Nie udało się potwierdzić kodu. Sprawdź numer, spróbuj ponownie lub zadzwoń do sklepu.',
  demo:'To jest podgląd. Użyj przykładowego numeru. Nie wyślemy SMS-a.',test:'Kod testowy',demoSend:'Przetestuj logowanie',
  verified:'Potwierdzony numer kończy się na',out:'Wyloguj się',loading:'Sprawdzamy dostęp…',closed:'Logowanie jest niedostępne. Zadzwoń, aby sprawdzić dostępność produktów.',retry:'Spróbuj ponownie',
  signedOut:'Sesja wygasła. Zaloguj się ponownie, aby zobaczyć produkty.',failedOut:'Nie udało się potwierdzić wylogowania. Spróbuj ponownie, zanim odejdziesz od urządzenia.',required:'Wpisz imię.'
},es:{
  eyebrow:'Acceso para clientes',title:'Compra en CellzTech',intro:'¿Ya eres cliente de CellzTech? Verifica el número de celular que registraste en la tienda para ver teléfonos, accesorios y precios.',
  pickup:'Tu cuenta de CellzTech',help:'¿Eres cliente nuevo o cambiaste de número? Llámanos.',
  login:'Inicia sesión para comprar',phone:'Celular de EE. UU.',send:'Enviarme un código',sms:'Al solicitar el código, aceptas recibir un SMS de verificación. Pueden aplicarse cargos por mensajes y datos.',
  pinTitle:'Revisa tus mensajes',hint:'Si el número corresponde a una cuenta con acceso, recibirás un código de seis dígitos. Vence en 10 minutos.',
  code:'Código de verificación',enter:'Ver productos',again:'Cambiar número o reenviar',wait:'Espera…',
  invalid:'Ingresa un número de celular válido de EE. UU. de 10 dígitos.',expired:'No pudimos verificar el código. Revisa tu número, inténtalo de nuevo o llámanos.',
  demo:'Vista previa. Usa el número de ejemplo. No se enviará ningún mensaje.',test:'Tu código de prueba',demoSend:'Probar el acceso',
  verified:'Número verificado terminado en',out:'Cerrar sesión',loading:'Comprobando el acceso…',closed:'El acceso en línea no está disponible. Llámanos para consultar el inventario.',retry:'Intentar de nuevo',
  signedOut:'Terminó tu sesión. Vuelve a iniciar sesión para ver el inventario.',failedOut:'No pudimos confirmar el cierre de sesión. Inténtalo de nuevo antes de dejar este dispositivo.',required:'Ingresa tu nombre.'
},uk:{
  eyebrow:'Доступ для клієнтів',title:'Покупки в CellzTech',intro:'Ви вже клієнт CellzTech? Підтвердьте номер мобільного телефону, записаний у магазині, щоб переглянути телефони, аксесуари та ціни.',
  pickup:'Ваш обліковий запис CellzTech',help:'Ви новий клієнт або змінили номер? Зателефонуйте нам.',
  login:'Увійти до магазину',phone:'Мобільний номер у США',send:'Отримати SMS із кодом',sms:'Запитуючи код, ви погоджуєтеся отримати одноразове SMS для перевірки. Оператор може стягувати плату за повідомлення та передачу даних.',
  pinTitle:'Перевірте SMS',hint:'Якщо ваш номер є в обліковому записі з доступом, ви отримаєте шестизначний код. Він дійсний 10 хвилин.',
  code:'Код перевірки',enter:'Переглянути товари',again:'Змінити номер або надіслати ще раз',wait:'Зачекайте…',
  invalid:'Введіть дійсний 10-значний мобільний номер США.',expired:'Не вдалося перевірити код. Перевірте номер, повторіть спробу або зателефонуйте в магазин.',
  demo:'Попередній перегляд. Скористайтеся тестовим номером. SMS не надсилається.',test:'Тестовий код',demoSend:'Спробувати тестовий вхід',
  verified:'Останні цифри підтвердженого номера',out:'Вийти',loading:'Перевірка доступу…',closed:'Вхід тимчасово недоступний. Зателефонуйте, щоб дізнатися про наявність товарів.',retry:'Повторити',
  signedOut:'Сеанс завершено. Увійдіть знову, щоб переглянути товари.',failedOut:'Не вдалося підтвердити вихід. Повторіть спробу, перш ніж залишити пристрій.',required:'Введіть ім’я.'
}};
const demo=import.meta.env.CT_PREVIEW || import.meta.env.DEV;
export type Entry='loading'|'closed'|'login'|'expired'|'logoutError';
export async function authRequest(action:string,body:object){
  const response=await fetch('/api/shop?action='+action,{method:'POST',credentials:'same-origin',cache:'no-store',
    headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(24000)});
  return response.ok && (await response.json()).ok===true;
}

export function CustomerAccess({lang,state,refresh,logout}:{lang:SiteLanguage;state:Entry;refresh:()=>void;logout:()=>void}){
  const c=access[lang];
  const [phone,change]=useState(demo?'312-555-0116':'');
  const [code,setCode]=useState('');
  const [sent,progress]=useState(false);
  const [busy,working]=useState(false);
  const [error,warn]=useState<'expired'|'invalid'|'closed'|null>(null);
  const [seconds,tick]=useState(0);
  useEffect(()=>{
    if(seconds<=0)return;
    const t=window.setTimeout(()=>tick(seconds-1),1000);
    return ()=>clearTimeout(t);
  },[seconds]);
  async function submit(e:React.FormEvent){
    e.preventDefault();
    if(busy||(!sent && seconds>0))return;
    const digits=phone.replace(/[ +().-]/g,'').replace(/^1(?=\d{10}$)/,'');
    if(!/^[2-9]\d{2}[2-9]\d{6}$/.test(digits)){warn('invalid');return}
    working(true);warn(null);
    try{
      if(!sent){
        if(!(import.meta.env.CT_PREVIEW || import.meta.env.DEV) && !await authRequest('send-code',{phone:digits,lang})){warn('closed');return}
        progress(true);if(!demo)tick(60);
      } else {
        const ok=(import.meta.env.CT_PREVIEW || import.meta.env.DEV) ? code==='481726' : await authRequest('verify-code',{phone:digits,code});
        if(!ok){warn('expired');return}
        refresh();
      }
    } catch {warn('closed')} finally {working(false)}
  }
  return <main id="main-content" className="mk ctPrivate">
    <div className="ctWrap ctGate">
      <section className="ctGateIntro">
        <div className="mkPin"><LockKeyhole size={17}/>{c.eyebrow}</div>
        <h1>{c.title}</h1><p>{c.intro}</p>
        <strong><Store size={19}/>{demo?accountText(lang).receipts+' · '+accountText(lang).orders:c.pickup}</strong>
      </section>
      <section className="ctGateCard">
        <span className="ctGateIcon">{sent?<MessageSquareText/>:<ShieldCheck/>}</span>
        {state==='loading'?<p role="status">{c.loading}</p>:state==='closed'||state==='logoutError'?<>
          <p role="alert">{state==='closed'?c.closed:c.failedOut}</p>
          <button className="mkBtn" onClick={state==='closed'?refresh:logout}>{c.retry}</button></>:
          <form onSubmit={submit}>
            <h2>{sent?c.pinTitle:c.login}</h2>
            {state==='expired'&&!sent&&<p role="status">{c.signedOut}</p>}
            {(import.meta.env.CT_PREVIEW || import.meta.env.DEV)&&<p className="ctTestHint">{sent?<>{c.test} <b>481726</b></>:c.demo}</p>}
            {!sent?<label>{c.phone}<input type="tel" name="phone" placeholder="(773) 555-0100" autoComplete={demo?'off':'tel-national'}
                readOnly={demo} required disabled={busy} maxLength={24} value={phone} onChange={e=>change(e.target.value)}/></label>:
              <>{!demo&&<p role="status">{c.hint}</p>}
                <label>{c.code}<input key="pin" autoFocus required name="code" type="text" inputMode="numeric" autoComplete={demo?'off':'one-time-code'}
                  placeholder="000000" maxLength={6} pattern="[0-9]{6}" disabled={busy} value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,''))}/></label></>}
            {error&&<p className="mkAlert" role="alert">{c[error]}</p>}
            <button type="submit" className="mkBtn" disabled={busy||(!sent&&seconds>0)}>
              {busy?c.wait:sent?c.enter:demo?c.demoSend:c.send}{!sent&&seconds>0?' ('+seconds+')':<ArrowRight size={18}/>}</button>
            {sent?<button type="button" className="mkLink" disabled={busy} onClick={()=>{progress(false);setCode('');warn(null)}}><ArrowLeft size={16}/>{c.again}</button>
              :!demo&&<small>{c.sms}</small>}
          </form>}
        <div className="ctGateHelp">{c.help}<a href="tel:7734137489"><Phone size={15}/>773-413-7489</a></div>
      </section>
    </div>
  </main>;
}
