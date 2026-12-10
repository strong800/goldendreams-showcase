"use client";
import {useEffect, useRef, useState} from "react";
import gsap from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";
import {Theme} from "./data";

const frames = ["nemchinovka-park-23","turandot-26","nemchinovka-park-18","turandot-28","nemchinovka-park-20","nemchinovka-park-22","turandot-19","nemchinovka-park-19","nemchinovka-park-17","turandot-16"];
const captions = ["Встреча в парке","В залах Турандота","Караоке","Концерт","Танцпол","У замка","Праздничный банкет","Прогулка в парке","Игровая зона","Под куполом Турандота"];
const reelOrder = [0,2,1,4,5,3,7,6,8,9];
const frame = (i:number) => "/photos/"+frames[i]+".webp";

function Foil({theme}:{theme:Theme}){
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const el=canvas.current;
    const ctx=el?.getContext("2d");
    if(!ctx||!el||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const host=el.parentElement!;
    let raf=0, w=0,h=0,active=false;
    const pieces=Array.from({length:theme==="story"?22:42},()=>({
      x:Math.random(),y:Math.random(),size:2+Math.random()*7,
      rotation:Math.random()*6.28, speed:0.018+Math.random()*.045
    }));
    const ro=new ResizeObserver(()=>{
      const d=Math.min(2,devicePixelRatio);
      w=host.clientWidth;h=host.clientHeight;
      el.width=w*d;el.height=h*d;ctx.setTransform(d,0,0,d,0,0);
    });
    ro.observe(host);
    function draw(ms:number){
      const t=ms/1000;
      ctx!.clearRect(0,0,w,h);
      pieces.forEach(p=>{
        const angle=p.rotation+t*p.speed*30;
        const x=p.x*w+Math.sin(angle*.48)*32;
        const y=((p.y+t*p.speed)%1)*h;
        ctx!.save();
        ctx!.translate(x,y);
        ctx!.rotate(angle*.75);
        ctx!.globalAlpha=.32+.43*Math.abs(Math.sin(angle));
        ctx!.fillStyle=theme==="night"?"#dceaff":Math.cos(angle)>0?"#d8a64d":"#fff2cd";
        if(theme==="story"){ctx!.beginPath();ctx!.arc(0,0,p.size*.21,0,Math.PI*2);ctx!.fill();}
        else ctx!.fillRect(0,0,p.size*Math.cos(angle)*.48,p.size*1.35);
        ctx!.restore();
      });
      if(active)raf=requestAnimationFrame(draw);
    }
    const io=new IntersectionObserver(([entry])=>{
      active=entry.isIntersecting;
      cancelAnimationFrame(raf);
      if(active)raf=requestAnimationFrame(draw);
    });
    io.observe(el);
    return ()=>{active=false;cancelAnimationFrame(raf);io.disconnect();ro.disconnect();};
  },[theme]);
  return <canvas aria-hidden ref={canvas}/>;
}

export function Cover({theme,season,onGallery}:{theme:Theme;season:string;onGallery:()=>void}){
  const host=useRef<HTMLElement>(null);
  const year=season==="next"?"2028":"2027";
  const gallery=season==="gallery";
  const story=theme==="story";
  const lines=gallery?["Фото","и видео"]:story?["До","рассвета"]:theme==="gold"?["Выпускной",year]:["Выпускной","вечер"];
  useEffect(()=>{
    if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    gsap.registerPlugin(ScrollTrigger);
    const el=host.current!;
    const media=el.querySelector<HTMLElement>(".cover-photo")!;
    const ctx=gsap.context(()=>{
      gsap.timeline({defaults:{ease:"power3.out"}})
        .from(".cover-photo img",{scale:1.13,duration:1.7},0)
        .from(".line-in",{yPercent:106,rotate:3,stagger:.13,duration:1.05},0)
        .from(".cover-kicker,.cover-action,.cover-edge",{opacity:0,y:18,stagger:.1,duration:.65},.24);
      const scrollTrigger={trigger:el,start:"top top",end:"bottom top",scrub:.6};
      gsap.to(media,{yPercent:18,scale:1.09,ease:"none",scrollTrigger});
      gsap.to(".cover-words",{yPercent:story?32:-16,opacity:.08,ease:"none",scrollTrigger});
    },el);
    const move=(e:PointerEvent)=>{
      if(e.pointerType!=="mouse")return;
      const b=el.getBoundingClientRect();
      el.style.setProperty("--px",((e.clientX-b.left)/b.width*100)+"%");
      el.style.setProperty("--py",((e.clientY-b.top)/b.height*100)+"%");
    };
    el.addEventListener("pointermove",move);
    return ()=>{el.removeEventListener("pointermove",move);ctx.revert();};
  },[story,season]);
  return <section className="cover" ref={host}>
    <div className="cover-photo"><img fetchPriority="high" src={theme==="gold"?"/photos/gold-wide.webp":"/photos/"+theme+".webp"} alt=""/></div>
    <div className="cover-light"/><Foil theme={theme}/>
    <div className="cover-words">
      <div className="cover-kicker">{story?"Выпускной "+year+"   /   11 класс":theme==="night"?"11 класс   /   Июнь "+year:"11 класс"} <span/> Москва и область</div>
      <h1>{lines.map((text,i)=><span className="line-mask" key={i}><span className="line-in">{text}</span></span>)}</h1>
      <p className="cover-intro">«Золотые Мечты» организуют выпускные для 11-х классов в Москве и области с 2006 года. Подбираем площадку и проводим весь вечер: банкет, шоу и встречу рассвета.</p>
      <div className="cover-action">
        <a className="button primary" href={gallery?(story?"#archive":"/"+theme+"/archive/"):"#venues"}>{gallery?"Фото и видео":"Выбрать площадку"}</a>
        <button className="reel-button" onClick={onGallery}><span className="stack">{[1,2,4].map(i=><img key={i} src={frame(i)} alt=""/>)}</span>Как это было</button>
      </div>
    </div>
    <div className="cover-edge"><a href="#program">20:30 <span/> Рассвет</a><a href="#calculator">Рассчитать на класс</a></div>
  </section>;
}

export function Album({theme}:{theme:Theme}){
  const [index,setIndex]=useState(0);
  const dialog=useRef<HTMLDialogElement>(null);
  const wall=useRef<HTMLElement>(null);
  const track=useRef<HTMLDivElement>(null);
  const [edges,setEdges]=useState({start:true,end:false});
  function moveReel(direction:number){
    const viewport=track.current;
    const card=viewport?.querySelector("button");
    if(!viewport||!card)return;
    const step=card.offsetWidth+parseFloat(getComputedStyle(viewport).columnGap);
    viewport.scrollBy({
      left:direction*step,
      behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"
    });
  }
  useEffect(()=>{
    const viewport=track.current!;
    const update=()=>setEdges({
      start:viewport.scrollLeft<=2,
      end:viewport.scrollLeft+viewport.clientWidth>=viewport.scrollWidth-2
    });
    const observer=new ResizeObserver(update);
    observer.observe(viewport);
    viewport.addEventListener("scroll",update,{passive:true});
    return ()=>{
      observer.disconnect();
      viewport.removeEventListener("scroll",update);
    };
  },[]);
  const open=(i:number)=>{setIndex(reelOrder.indexOf(i));dialog.current?.showModal();};
  function next(delta:number){setIndex(i=>(i+delta+frames.length)%frames.length);}
  useEffect(()=>{
    const el=wall.current!;
    if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const ctx=gsap.context(()=>{
      gsap.from(".count em",{yPercent:105,duration:.95,stagger:.1,ease:"power3.out",scrollTrigger:{trigger:el,start:"top 82%",once:true}});
    },el);
    return ()=>ctx.revert();
  },[]);
  return <section className="reel" ref={wall} id="memories">
    <div className="reel-top container"><h2>Как это <i>было</i></h2>
      <div className="reel-controls">
        <a href={theme==="story"?"#archive":"/"+theme+"/archive/"} className="textlink">Все фото и видео</a>
        <div className="reel-arrows">
          <button type="button" aria-label="Листать фото назад" aria-controls="reel-track" disabled={edges.start} onClick={()=>moveReel(-1)}>←</button>
          <button type="button" aria-label="Листать фото вперёд" aria-controls="reel-track" disabled={edges.end} onClick={()=>moveReel(1)}>→</button>
        </div>
      </div>
    </div>
    <div className="reel-track" id="reel-track" ref={track} role="group" aria-label="Лента фотографий выпускных" data-lenis-prevent-horizontal>
      {reelOrder.map(i=><button type="button" key={i} onClick={()=>open(i)}><img loading="lazy" src={frame(i)} alt={captions[i]}/></button>)}
    </div>
    <div className="count container">{[["20","лет вместе"],["60 000+","выпускников"],["1 500","школ"]].map(([n,label])=><div key={n}><strong><em>{n}</em></strong>{label}</div>)}</div>
    <dialog ref={dialog} className="viewer" aria-label="Фото выпускного" data-lenis-prevent onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close();}} onKeyDown={e=>{if(e.key==="ArrowLeft")next(-1);if(e.key==="ArrowRight")next(1);}}>
      <button className="close" aria-label="Закрыть фото" onClick={()=>dialog.current?.close()}>×</button>
      <img key={index} src={frame(reelOrder[index])} alt={captions[reelOrder[index]]}/>
      <div><button aria-label="Предыдущий кадр" onClick={()=>next(-1)}>←</button><span>{captions[reelOrder[index]]} · {index+1}/{frames.length}</span><button aria-label="Следующий кадр" onClick={()=>next(1)}>→</button></div>
    </dialog>
  </section>;
}
