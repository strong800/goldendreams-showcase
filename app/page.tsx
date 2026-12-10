import {labels,types} from "./data";
export default function Home() {
  const images = ["/photos/gold-wide.webp","/photos/night.webp","/photos/story.webp"];
  return <main className="showcase"><header><p>ТАМГА / ДИЗАЙН-КОНЦЕПЦИИ</p><span>ВЫПУСКНОЙ 2027</span></header>
    <div className="show-title"><p>ТРИ ВАРИАНТА САЙТА</p><h1>Золотые <br/><i>Мечты</i></h1><p className="show-intro">Организация выпускных для 11-х классов в Москве и области. Площадка, банкет и программа до рассвета.</p></div>
    <div className="show-grid">{types.map((id,i) => <a href={"/"+id+"/"} key={id}><div className="show-img" style={{backgroundImage:"url("+images[i]+")"}}/><div className="show-card"><div><small>{i===2?"Одностраничник":"Многостраничник"}</small><h2>{labels[id]}</h2></div><span className="view-concept">Открыть</span></div></a>)}</div>
  </main>;
}
