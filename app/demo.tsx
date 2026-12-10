"use client";
import {useEffect,useRef,useState} from "react";
import type {FormEvent,ReactNode} from "react";
import {Cover,Album} from "./cover";
import gsap from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";
import Lenis from "lenis";
import {archive,labels,max,photo,review,source,tel,tg,types,venues} from "./data";
import type {Theme} from "./data";

type Venue = typeof venues[number];
type ModalName = "apply"|"compare"|"venue"|"slides"|"contest"|"photos"|"share"|"video";
const rub = (n:number) => new Intl.NumberFormat("ru-RU").format(n) + " ₽";
const sampleStatuses = ["Есть места","Осталось мало","Мест нет","Есть места"];
const program = [["20:30","Встреча гостей","Фотосессии, анимация и первые танцы."],["21:30","Праздничный банкет","Ужин, банкетная рассадка и обслуживание."],["23:00","Основная программа","Кавер-группа, диджей, танцевальное шоу и конкурс бала."],["04:00","Встреча рассвета","Финал ночи и прощание со школой."]];
const rules = [["Гардероб","Сменную одежду и обувь можно сдать в пакетах."],["Лекарства","При досмотре передайте лекарства сопровождающему или предъявите подтверждение от родителей, заверенное сопровождающим."],["На входе","Алкоголь, еду и напитки, стеклянные и острые предметы проносить нельзя. Полный список есть в памятке."]];
const phases = [["Договор и аванс","Согласуйте условия оплаты и количество билетов."],["До 31 мая","Подайте имена участников конкурса и фотографии для школьного ролика."],["Перед выпускным","Раздайте выпускникам памятку и уточните время сбора у организаторов."],["После выпускного","По памятке фото появятся через две недели, а видео — с 15 августа. Скачивание доступно 30 дней."]];
const history = [["2006","Первые выпускные «Золотые Мечты»"],["2010","Нюша, Noize MC, 5’sta Family"],["2012","Макс Барских, Loc-Dog"],["2019","Тима Белорусских, Bumble Beezy"],["2020","Немчиновка, 5 и 6 августа. Егор Шип"],["2026","Немчиновка-парк и Турандот. Фото и видео в архиве"]];
function Heading({over,title,children}:{over?:string;title:string;children?:ReactNode}){
  return <div className="section-head" data-reveal>{over&&<p className="eyebrow">{over}</p>}<h2>{title}</h2>{children}</div>;
}

export function Demo({theme,page}:{theme:Theme;page?:string}){
  const one=theme==="story", root="/"+theme+"/";
  const pageVenue=venues.find(v=>v.id===page);
  const [picked,setPicked]=useState<Venue>(pageVenue||venues[0]);
  const [modal,setModal]=useState<ModalName|null>(null);
  const [slide,setSlide]=useState(0), [moment,setMoment]=useState(0);
  const [year,setYear]=useState<number>(2026), [archiveVenue,setArchiveVenue]=useState("");
  const [regional,setRegional]=useState(false),[month,setMonth]=useState("june");
  const [exampleDates,setExampleDates]=useState(false), [chosenDate,setChosenDate]=useState("");
  const [season,setSeason]=useState<"sales"|"gallery"|"next">("sales");
  const [graduates,setGraduates]=useState(25),[adults,setAdults]=useState(3),[months,setMonths]=useState(5);
  const [ticket,setTicket]=useState(24000),[adultTicket,setAdultTicket]=useState(16000);
  const [notice,setNotice]=useState(""), [fileStatus,setFileStatus]=useState(""), [filesValid,setFilesValid]=useState(false);
  const [sharedUrl,setSharedUrl]=useState(""),[sharedText,setSharedText]=useState("");
  const [menu,setMenu]=useState(false);
  const [variants,setVariants]=useState(false);
  const shell=useRef<HTMLDivElement>(null), dialog=useRef<HTMLDialogElement>(null);
  const free=Math.min(Math.floor(graduates/10),adults);
  const total=graduates*ticket+(adults-free)*adultTicket;
  const monthly=Math.ceil(total/Math.max(graduates,1)/Math.max(months,1));
  const section=(where:string)=>root+"#"+where;
  const goto=(p:string)=>one?section(p):root+p+"/";

  useEffect(()=>{
    const q=new URLSearchParams(location.search);
    const v=venues.find(x=>x.id===q.get("place"));
    if(v)setPicked(v);
    function loadNumber(k:string,min:number,max:number,fn:(n:number)=>void){
      const raw=q.get(k);
      if(raw===null)return;
      const n=Number(raw);
      if(Number.isInteger(n)&&n>=min&&n<=max)fn(n);
    }
    loadNumber("g",1,500,setGraduates); loadNumber("a",0,500,setAdults);
    loadNumber("m",1,24,setMonths); loadNumber("t",0,150000,setTicket); loadNumber("at",0,150000,setAdultTicket);
  },[]);
  useEffect(()=>{
    if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    gsap.registerPlugin(ScrollTrigger);
    const lenis=new Lenis({autoRaf:true,anchors:false});
    lenis.on("scroll",ScrollTrigger.update);
    const context=gsap.context(()=>{
      if(!page){
        gsap.from(".venue-card",{clipPath:"inset(0 0 100% 0)",stagger:.09,duration:.85,ease:"power3.out",scrollTrigger:{trigger:".venue-grid",start:"top 92%",once:true}});
      }
      gsap.utils.toArray<HTMLElement>("[data-photo]").forEach(el=>{
        gsap.fromTo(el,{yPercent:-6},{yPercent:6,ease:"none",scrollTrigger:{trigger:el.parentElement,start:"top bottom",end:"bottom top",scrub:.6}});
      });
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach(el=>{
        if(el.getBoundingClientRect().top<innerHeight*0.9)return;
        gsap.from(el,{y:30,opacity:0,duration:0.7,ease:"power2.out",scrollTrigger:{trigger:el,start:"top 94%",once:true},clearProps:"transform,opacity"});
      });
    },shell);
    return ()=>{context.revert();lenis.destroy();};
  },[]);
  useEffect(()=>{
    const node=dialog.current;
    if(!node)return;
    if(modal&&!node.open){node.showModal();}
    if(!modal&&node.open)node.close();
    document.body.classList.toggle("dialog-open",Boolean(modal));
    return ()=>{document.body.classList.remove("dialog-open");};
  },[modal]);

  function open(type:ModalName, venue?:Venue){
    if(venue){setPicked(venue);if(venue.id!==picked.id)setChosenDate("");}
    setNotice("");setSlide(0);setFileStatus("");setFilesValid(false);setModal(type);
  }
  function share(venue:Venue,withCalc=false){
    const params=new URLSearchParams({place:venue.id,g:String(graduates),a:String(adults),m:String(months),t:String(ticket),at:String(adultTicket)});
    const link=location.origin+(withCalc?root+"?"+params.toString()+"#calculator":one?root+"#"+venue.id:root+venue.id+"/");
    setSharedUrl(link);
    setSharedText(withCalc?venue.title+" · пример расчёта на "+graduates+" выпускников: "+rub(total)+" · "+rub(monthly)+" с семьи в месяц":venue.title+" · Выпускной «Золотые Мечты»");
    open("share",venue);
  }
  async function copy(){
    try{await navigator.clipboard.writeText(sharedText+"\n"+sharedUrl);setNotice("Скопировано. Теперь можно вставить в чат.");}
    catch{setNotice("Выделите ссылку и скопируйте вручную.");}
  }
  function downloadCalendar(){
    const dates=[["20270531","До 31 мая: конкурс и фото для школьного ролика"],["20270815","Проверить публикацию видео с выпускного"]];
    const data=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Golden Dreams//RU",...dates.flatMap(([date,title])=>["BEGIN:VEVENT","UID:"+date+"-goldendreams-demo","DTSTAMP:20261210T120000Z","DTSTART;VALUE=DATE:"+date,"SUMMARY:"+title,"END:VEVENT"]),"END:VCALENDAR"].join("\r\n");
    const url=URL.createObjectURL(new Blob([data],{type:"text/calendar;charset=utf-8"}));
    const a=document.createElement("a");a.href=url;a.download="goldendreams-2027.ics";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();setNotice("Поля проверены. В режиме показа данные остаются в браузере.");}
  async function checkFiles(list:FileList|null){
    setFilesValid(false);
    if(!list?.length){setFileStatus("");return;}
    if(list.length>5){setFileStatus("Можно выбрать до пяти фотографий.");return;}
    try{
      const dimensions=await Promise.all(Array.from(list).map(async file=>{
        if(file.type!=="image/jpeg")return false;
        const b=await createImageBitmap(file);const ok=b.width>=1280&&b.height>=1200;b.close();return ok;
      }));
      if(dimensions.every(Boolean)){setFilesValid(true);setFileStatus("Все фотографии подходят.");}
      else setFileStatus("Нужны JPEG размером не менее 1280 × 1200 пикселей.");
    }catch{setFileStatus("Не удалось прочитать одну из фотографий.");}
  }
  function reserve(venue:Venue){open("apply",venue);}
  function calculate(venue:Venue){
    if(page&&!one){location.href=root+"?place="+venue.id+"#calculator";return;}
    setPicked(venue);
    setModal(null);
    requestAnimationFrame(()=>document.getElementById("calculator")?.scrollIntoView());
  }
  const action = (text="Оставить заявку",venue?:Venue)=><button className="button primary" onClick={()=>open("apply",venue)}>{text}</button>;

  function venuesSection(){
    return <section className="container section" id="venues">
      <div className="venue-heading"><Heading title="Площадки"/><button className="button secondary" onClick={()=>open("compare")}>Сравнить площадки</button></div>
      <div className="venue-grid">{venues.map(v=><article id={one?v.id:undefined} key={v.id} className="venue-card">
        <a href={one?"#"+v.id:root+v.id+"/"} onClick={one?e=>{e.preventDefault();open("venue",v);}:undefined}>
          <div className="venue-image"><img src={photo(v)} alt={v.title} loading="lazy"/><img className="alternate" src={photo(v,1)} alt="" loading="lazy"/><span>{v.area}</span></div>
          <div className="venue-caption"><div><h3>{v.title}</h3><p>{v.accent}</p></div><span className="view-venue">Подробнее</span></div>
        </a></article>)}</div>
      <a className="calendar-link" href="#calendar">Даты и наличие мест</a>
    </section>;
  }
  function nightProgram(){
    return <section className="experience" id="program">
      <div className="container night-script">
      <div className={"scene scene-"+moment} key={moment}>
        <img src={"/photos/"+["nemchinovka-park-23","turandot-19","nemchinovka-park-20","story"][moment]+".webp"} alt="" loading="lazy"/>
      </div>

        <p className="eyebrow">Программа вечера</p>
        <div className="script-copy" key={moment} aria-live="polite">
          <h2>{program[moment][1]}</h2><p>{program[moment][2]}</p>
        </div>
        <div className="chapters">{program.map(([time,title],i)=><button aria-pressed={moment===i} key={time} onClick={()=>setMoment(i)}><b>{time}</b><span>{title}</span></button>)}</div>
        <small>Время зависит от площадки</small>
      </div>
    </section>;
  }
  function calendar(){
    return <section className="container section" id="calendar">
      <Heading over="ВЫПУСКНОЙ 2027" title="Даты и места"/>
      <div className="calendar panel">
        <div className="toolbar"><b>Лето 2027</b><div className="segments"><button aria-pressed={month==="june"} onClick={()=>setMonth("june")}>Июнь</button><button aria-pressed={month==="july"} onClick={()=>setMonth("july")}>Июль</button></div></div>
        <label className="example-toggle"><input type="checkbox" checked={exampleDates} onChange={e=>{setExampleDates(e.target.checked);if(!e.target.checked)setChosenDate("");}}/> Показать пример дат и наличия</label>
        {venues.map((v,i)=>{
          const day=month==="june"?25+i:1+i;
          const date=day+" "+(month==="june"?"июня":"июля");
          return <div key={v.id} className="calendar-row"><img src={photo(v)} loading="lazy" alt=""/>
            <div><strong>{v.title}</strong><small>{v.area}</small></div>
            {exampleDates?<span className={"status sample-"+i}><b>{date}</b> · {sampleStatuses[i]} <small>Пример</small></span>:<span className="status">Даты {month==="june"?"июня":"июля"} уточняются</span>}
            {exampleDates&&i!==2?<button className="textlink" onClick={()=>{calculate(v);setChosenDate(date);}}>Выбрать дату</button>:<button className="textlink" onClick={()=>reserve(v)}>Уточнить места</button>}
          </div>;
        })}
      </div>
    </section>;
  }
  function calc(){
    return <section className="container section" id="calculator"><Heading over="ДЛЯ РОДИТЕЛЬСКОГО КОМИТЕТА" title="Расчёт на класс"/>
      <div className="calc panel"><div className="calc-fields">
        <p className="tag">Демонстрационные тарифы · цены 2027 уточняются</p>
        <label>Площадка<select value={picked.id} onChange={e=>{setPicked(venues.find(v=>v.id===e.target.value)!);setChosenDate("");}}>{venues.map(v=><option key={v.id} value={v.id}>{v.title}</option>)}</select></label>
        <div className="form-grid">
          {([[graduates,setGraduates,"Выпускников",1,500],[adults,setAdults,"Сопровождающих",0,500],[ticket,setTicket,"Билет выпускника, ₽",0,150000],[adultTicket,setAdultTicket,"Билет взрослого, ₽",0,150000],[months,setMonths,"Месяцев для сбора",1,24]] as [number,(n:number)=>void,string,number,number][]).map(([v,set,label,min,max])=><label key={label}>{label}<input type="number" min={min} max={max} value={v} onChange={e=>set(Math.max(min,Math.min(max,Number(e.target.value))))}/></label>)}
          <label>Дата<select value={chosenDate} onChange={e=>setChosenDate(e.target.value)}><option value="">Уточняется</option>{chosenDate&&<option value={chosenDate}>{chosenDate} · пример</option>}</select></label>
        </div>
        <p className="small">{free} сопровождающих бесплатно по правилу «1 на 10». {picked.transfer?"Трансфер туда и обратно указан в бонусах площадки.":"Условия трансфера уточняются."}</p>
      </div><div className="calc-summary">
        <div className="estimate-img"><img key={picked.id} src={photo(picked,2)} loading="lazy" alt=""/><span>{picked.title}</span></div><p>Ориентир на весь класс</p><strong>{rub(total)}</strong><hr/>
        <div><span>В пересчёте на выпускника</span><b>{rub(Math.ceil(total/graduates))}</b></div>
        <div><span>В месяц с семьи</span><b>{rub(monthly)}</b></div>
        <p className="small">Равными взносами за {months} мес. График оплаты по договору уточняется.</p>
        <button className="button light" onClick={()=>share(picked,true)}>Отправить в чат</button>
        <button className="button outline-light" onClick={()=>open("slides",picked)}>Материалы для собрания</button>
      </div></div></section>;
  }
  function safety(){
    return <section className="container section safety" id="safety">
      <Heading over="БЕЗОПАСНОСТЬ И ДОКУМЕНТЫ" title="Вопросы безопасности"/><div className="safety-photo"><img src="/photos/nemchinovka-park-22.webp" loading="lazy" alt="Выпускники у замка"/></div>
      <div className="three">{[["Вход","Контроль и досмотр на входе. Выпускной проходит без алкоголя."],["На площадке","Работают служба безопасности и медицинские работники. Меры зависят от площадки."],["Отъезд","Уйти раньше можно со взрослым по согласованию с ответственным за группу."]].map(([t,d])=><article className="panel info" key={t}><h3>{t}</h3><p>{d}</p></article>)}</div>
      <div className="row"><a className="button secondary" href="/docs/memo.pdf" target="_blank">Памятка выпускника</a><a href={source+"/docs/"} target="_blank" rel="noreferrer" className="textlink">Документы компании</a></div>
    </section>;
  }
  function parents(){
    return <section className="container section" id="parents">
      <Heading over="ПОДГОТОВКА К ВЫПУСКНОМУ" title="Родкомитету"/><div className="parents-photo"><img src="/photos/nemchinovka-park-19.webp" loading="lazy" alt="Выпускники в парке"/></div>
      <div className="parent-grid"><div className="panel info"><h3>План подготовки</h3><ol className="tasks">{phases.map(([t,d])=><li key={t}><b>{t}</b><p>{d}</p></li>)}</ol><button className="button secondary" onClick={downloadCalendar}>Добавить сроки в календарь ↓</button></div>
        <div className="panel info"><h3>Материалы от школы</h3><p>До 31 мая отправьте участников конкурса и до пяти JPEG-фотографий для школьного ролика.</p><div className="row"><button className="button secondary" onClick={()=>open("contest")}>Принц и Принцесса</button><button className="button secondary" onClick={()=>open("photos")}>Фото для ролика</button></div><h3 className="minor">Памятка выпускника</h3>{rules.map(([t,d])=><details key={t}><summary>{t}</summary><p>{d}</p></details>)}</div></div>
    </section>;
  }
  function gallery(){
    return <section className="container section" id="archive">
      <Heading over="АРХИВ ВЫПУСКНЫХ" title="Фото и видео"><p>Выберите сезон и площадку. Для новых публикаций действует окно скачивания 30 дней по памятке организатора.</p></Heading>
      <div className="row"><div className="segments">{[2026,2025,2024,2023].map(y=><button key={y} aria-pressed={y===year} onClick={()=>{setYear(y);setArchiveVenue("");}}>{y}</button>)}</div><select aria-label="Фильтр по площадке" value={archiveVenue} onChange={e=>setArchiveVenue(e.target.value)}><option value="">Все площадки</option>{archive.filter(row=>row[0]===year).map(row=><option key={row[1]}>{row[1]}</option>)}</select></div>
      <div className="gallery-grid">{archive.filter(r=>r[0]===year&&(!archiveVenue||r[1]===archiveVenue)).map(([y,name,date,id])=>{
        const venue=venues.find(v=>v.title===name);
        return <a key={name} className="panel archive-card" href={source+(id?"/news/detail.php?ID="+id:"/news/")} target="_blank" rel="noreferrer"><img src={venue?photo(venue,1):"/photos/event.webp"} alt="" loading="lazy"/><div><span className="eyebrow">{date} · {y}</span><h3>{name}</h3></div></a>;
      })}</div>
    </section>;
  }
  function story(){
    return <section className="container section" id="history"><Heading over="ИСТОРИЯ ПРОЕКТА" title="Двадцать лет выпускных"><p>«Золотые Мечты» проводят выпускные с 2006 года. По данным компании, в них участвовали более 60 000 выпускников из 1 500 школ.</p></Heading><div className="history-photo"><img data-photo src="/photos/turandot-28.webp" alt="Сцена выпускного" loading="lazy"/></div><div className="chronicle">{history.map(([y,t])=><article key={y}><b>{y}</b><p>{t}</p></article>)}</div><a className="textlink" href={source+"/actions/"} target="_blank" rel="noreferrer">Архив мероприятий</a></section>;
  }
  function faq(){
    return <section className="container section faq" id="faq"><Heading title="Вопросы родителей"/>
      <div><a className="review panel" href={review} target="_blank" rel="noreferrer"><span>Яндекс Карты</span><strong>Отзывы о «Золотых Мечтах»</strong></a>
      {[["Можно приехать родителям?","У Symphony Hall предусмотрен отдельный зал. Условия для взрослых уточняйте для выбранной площадки."],["До которого часа идёт праздник?","Основная программа на сцене заканчивается около 04:00. Время рассвета и отъезда смотрите в расписании площадки."],["Что входит в билет?","Банкет, концертно-развлекательная программа и фото- и видеосъёмка. Бонусы и активности зависят от площадки."],["Как уйти раньше?","В сопровождении взрослого и по согласованию с ответственным за группу."],["Что делать с лекарствами и сменной обувью?",rules[1][1]+" "+rules[0][1]],["Как узнать условия оплаты и возврата?","Запросите актуальные условия договора у организатора."]].map(([t,d])=><details key={t}><summary>{t}</summary><p>{d}</p></details>)}</div>
    </section>;
  }
  function venueDetails(v:Venue){
    return <><div className="venue-detail">
      <div className="detail-media"><img key={slide} src={photo(v,slide%v.imgs.length)} alt={v.title}/><div className="photo-nav"><button onClick={()=>setSlide((slide+v.imgs.length-1)%v.imgs.length)} aria-label="Предыдущая фотография">←</button><span>{slide%v.imgs.length+1} / {v.imgs.length}</span><button onClick={()=>setSlide((slide+1)%v.imgs.length)} aria-label="Следующая фотография">→</button></div></div>
      <div className="detail-text"><p className="eyebrow">{v.area} · {v.metro}</p><h2>{v.title}</h2><p>{v.intro}</p><a className="textlink map-link" href={"https://yandex.ru/maps/?text="+encodeURIComponent(v.title+" "+v.address)} target="_blank" rel="noreferrer">{v.address}</a>
      {v.id==="nemchinovka-park"&&<><div className="segments region"><button onClick={()=>setRegional(false)} aria-pressed={!regional}>Школы Москвы</button><button onClick={()=>setRegional(true)} aria-pressed={regional}>Школы области</button></div><p className="small">Даты и наличие мест для школ {regional?"области":"Москвы"} уточняются.</p></>}
      <div className="row">{action("Уточнить места",v)}<button className="button secondary" onClick={()=>calculate(v)}>Рассчитать</button></div></div></div>
      <div className="details-grid"><article className="info panel"><img className="bonus-img" loading="lazy" src={photo(v,2)} alt=""/><h3>Всё включено</h3><ul><li>Праздничный банкет</li><li>Кавер-группа, ведущий и диджей</li><li>{v.activity}</li><li>Фото и видео со всего вечера</li></ul></article><article className="info panel"><img className="bonus-img" loading="lazy" src={photo(v,3)} alt=""/><h3>Условия для класса</h3><ul><li>{v.end}</li><li>1 сопровождающий бесплатно на 10 выпускников</li><li>Ленты и колокольчики в подарок</li>{v.transfer&&<li>Трансфер туда и обратно в подарок</li>}</ul></article></div>
      <div className="row">{v.menu&&<a className="button secondary" target="_blank" href={"/docs/"+v.menu}>Меню 2026 года</a>}{v.video&&<a className="button secondary" target="_blank" rel="noreferrer" href={"https://youtu.be/"+v.video}>Видео площадки</a>}<button className="button secondary" onClick={()=>share(v)}>Поделиться площадкой</button><button className="button secondary" onClick={()=>open("slides",v)}>Презентация для родителей</button></div></>;
  }
  return <div ref={shell} className={"demo "+theme}>
    <button className="concept" aria-expanded={variants} onClick={()=>setVariants(!variants)}>{variants?"Закрыть ×":"Варианты"}</button>
    <div className={"switcher"+(variants?" visible":"")}><a href="/">TAMGA <span> / КОНЦЕПЦИИ</span></a><div>{types.map((t,i)=><a key={t} aria-current={theme===t?"page":undefined} href={"/"+t+"/"}><span>0{i+1}</span> {labels[t]}</a>)}</div><label>Сезон <select aria-label="Режим главной" value={season} onChange={e=>{setSeason(e.target.value as typeof season);window.scrollTo(0,0);}}><option value="sales">Бронирование</option><option value="gallery">Фото и видео</option><option value="next">Следующий год</option></select></label></div>
    <header className="site-header"><a className="brand" href={root}><span className="brand-star">✦</span><span>Золотые <i>Мечты</i></span></a>
      <button className="burger" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?"Закрыть":"Меню"}</button>
      <nav className={menu?"expanded":""} onClick={()=>setMenu(false)} aria-label="Разделы сайта"><a href={section("venues")}>Площадки</a><a href={section("program")}>Программа</a><a href={goto("parents")}>Родкомитету</a><a href={goto("archive")}>Фото и видео</a></nav>
      <a className="header-phone" href="tel:+79166511467">{tel}</a><button className="header-cta" onClick={()=>open("apply",pageVenue)}>Заявка</button></header>
    <main>
      {!page&&<><Cover theme={theme} season={season} onGallery={()=>document.querySelector("#memories")?.scrollIntoView()}/>
        {one&&nightProgram()}{venuesSection()}{!one&&nightProgram()}
        <Album theme={theme}/>{calendar()}{calc()}{safety()}{one&&<>{parents()}{gallery()}{story()}</>}{faq()}</>}
      {pageVenue&&<><section className="container section inner"><a className="textlink back" href={section("venues")}>Все площадки</a>{venueDetails(pageVenue)}</section>{nightProgram()}{safety()}</>}
      {page==="parents"&&<>{parents()}{faq()}</>}
      {page==="safety"&&<>{safety()}{faq()}</>}
      {page==="archive"&&gallery()}
      {page==="history"&&story()}
      <section className="contact" id="contacts"><img data-photo className="end-photo" src="/photos/dawn.webp" alt="" loading="lazy"/><div className="container contact-inner"><div><p className="eyebrow">ВЫПУСКНОЙ «ЗОЛОТЫЕ МЕЧТЫ»</p><h2>Выберите вечер<br/>для вашего класса</h2></div><div className="contact-actions">{action("Оставить заявку",pageVenue)}<a href="tel:+79166511467">{tel}</a><div className="row"><a href={max} target="_blank" rel="noreferrer">MAX</a><a href={tg} target="_blank" rel="noreferrer">Telegram</a></div></div></div></section>
    </main>
    <footer className="container site-footer"><a className="brand" href={root}>✦ Золотые <i>Мечты</i></a><div><a href={goto("history")}>История</a><a href={goto("safety")}>Безопасность</a><a href="tel:+74956234952">Офис</a><a href="tel:+79253051695">Просмотр площадок</a><a href={source+"/location/politika-konfidentsialnosti.php"}>Политика конфиденциальности</a></div></footer>
    <div className="mobile-contact"><a href="tel:+79166511467">Позвонить</a><a href={tg} target="_blank" rel="noreferrer">Написать</a></div>
    <dialog aria-label="Инструменты выпускного" ref={dialog} onClose={()=>setModal(null)} onClick={e=>{if(e.target===e.currentTarget)setModal(null);}}>
      {modal&&<div data-lenis-prevent className={"dialog-body "+(modal==="compare"||modal==="venue"||modal==="slides"?"wide":"")}>
        <button className="close" aria-label="Закрыть" onClick={()=>setModal(null)}>×</button>
        {modal==="venue"&&venueDetails(picked)}
        {modal==="compare"&&<><h2>Сравнение площадок</h2><div className="table-scroll"><table><thead><tr><th>Условия</th>{venues.map(v=><th key={v.id}>{v.title}</th>)}</tr></thead><tbody>
          {([["Где",v=>v.area],["Метро",v=>v.metro],["Особенность",v=>v.accent],["Активности",v=>v.activity],["Родители",v=>v.parents],["Завершение",v=>v.end],["Трансфер",v=>v.transfer?"В подарок":"Уточнить"],["Цена и вместимость",()=> "Уточнить"]] as [string,(v:Venue)=>string][]).map(([k,f])=><tr key={k}><th>{k}</th>{venues.map(v=><td key={v.id}>{f(v)}</td>)}</tr>)}
          <tr><th>Расчёт</th>{venues.map(v=><td key={v.id}><button className="textlink" onClick={()=>calculate(v)}>Выбрать</button></td>)}</tr>
        </tbody></table></div></>}
        {modal==="slides"&&<div className="printable"><p className="eyebrow">МАТЕРИАЛЫ РОДИТЕЛЬСКОГО СОБРАНИЯ · ПРИМЕР</p><h2>{picked.title}</h2><img className="slide-image" src={photo(picked)} alt={picked.title}/><p>{picked.intro}</p><div className="details-grid"><div><h3>{rub(total)}</h3><p>Пример расчёта на {graduates} выпускников и {adults} сопровождающих. При равном сборе {rub(monthly)} в месяц с семьи.</p></div><div><h3>Программа и безопасность</h3><p>Банкет, концерт, съёмка, служба безопасности. Актуальные условия оплаты и даты подтвердит организатор.</p></div></div><button className="button primary no-print" onClick={()=>window.print()}>Сохранить в PDF</button></div>}
        {modal==="share"&&<><h2>В чат родителей</h2><div className="share-card"><img src={photo(picked)} alt=""/><p>{sharedText}</p></div><label>Ссылка<input readOnly value={sharedUrl} onFocus={e=>e.currentTarget.select()}/></label><div className="row"><button className="button primary" onClick={copy}>Скопировать</button><a className="button secondary" target="_blank" rel="noreferrer" href={"https://t.me/share/url?url="+encodeURIComponent(sharedUrl)+"&text="+encodeURIComponent(sharedText)}>Telegram</a><a className="button secondary" target="_blank" rel="noreferrer" href={"https://wa.me/?text="+encodeURIComponent(sharedText+" "+sharedUrl)}>WhatsApp</a></div></>}
        {modal==="video"&&<><h2>Выпускной «Золотые Мечты»</h2><a href="https://youtu.be/28MsTBgBkEs" target="_blank" rel="noreferrer">Смотреть ролик</a></>}
        {modal==="apply"&&<><h2>Заявка на выпускной</h2><p>Демонстрация формы</p><form onSubmit={submit}><div className="form-grid"><label>Школа и город<input required placeholder="Москва, школа…"/></label><label>Число выпускников<input type="number" min="1" defaultValue={graduates} required/></label><label>Площадка<select value={picked.id} onChange={e=>setPicked(venues.find(v=>v.id===e.target.value)!)}>{venues.map(v=><option key={v.id} value={v.id}>{v.title}</option>)}</select></label><label>Телефон<input type="tel" required placeholder="+7" minLength={10}/></label><label>Ответить в<select><option>MAX</option><option>Telegram</option><option>По телефону</option></select></label></div><button className="button primary">Проверить заявку</button></form></>}
        {modal==="contest"&&<><h2>Принц и Принцесса</h2><p>По одному участнику и участнице от школы. Срок подачи 31 мая.</p><form onSubmit={submit}><div className="form-grid"><label>Номер договора<input required/></label><label>Номер школы<input required/></label><label>Имя и фамилия участницы с ударением<input required/></label><label>Имя и фамилия участника с ударением<input required/></label><label>Площадка<select>{venues.map(v=><option key={v.id}>{v.title}</option>)}</select></label></div><button className="button primary">Проверить данные</button></form></>}
        {modal==="photos"&&<><h2>Фото для школьного ролика</h2><p>До пяти JPEG-файлов, каждый не меньше 1280 × 1200. Срок подачи 31 мая.</p><form onSubmit={submit}><div className="form-grid"><label>Номер договора<input required/></label><label>Номер школы<input required/></label><label>Площадка<select>{venues.map(v=><option key={v.id}>{v.title}</option>)}</select></label></div><label>Фотографии<input type="file" accept="image/jpeg" multiple required onChange={e=>checkFiles(e.target.files)}/></label><p role="status">{fileStatus}</p><button className="button primary" disabled={!filesValid}>Проверить данные</button></form></>}
        {notice&&<p className="notice" role="status">{notice}</p>}
      </div>}
    </dialog>
  </div>;
}
