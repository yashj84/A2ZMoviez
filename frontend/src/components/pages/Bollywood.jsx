import {useEffect,useState} from 'react';
import {useSearchParams} from 'react-router-dom';
import {getBollywoodMedia} from '../../services/api';
import {genres} from '../../services/genres';
import {tvGenres,sections} from '../../services/bollywood';
import MovieCard from '../MovieCard';
import TVCard from '../TVCard';
import '../../css/Home.css';
import {describeError,recordCatalogCount,recordDiagnostic} from '../../services/catalogDiagnostics';
import {CatalogErrorNotice} from '../CatalogDiagnostics';
import '../../css/Bollywood.css';

const labels={trending:'Trending this week',popular:'Popular',latest:'Latest releases',top:'Top rated'};
const years=Array.from({length:new Date().getFullYear()-1930+1},(_,i)=>new Date().getFullYear()-i);
export default function Bollywood(){
  const [params,setParams]=useSearchParams();
  const type=params.get('type')==='tv'?'tv':'movie';
  const section=sections.includes(params.get('section'))?params.get('section'):'popular';
  const genre=params.get('genre')||'',year=params.get('year')||'',sort=params.get('sort')||'';
  const page=Math.min(500,Math.max(1,parseInt(params.get('page'),10)||1));
  const [data,setData]=useState(null),[error,setError]=useState(false),[retry,setRetry]=useState(0);
  const requestKey=JSON.stringify([type,section,genre,year,sort,page,retry]);
  const ready=data?.key===requestKey;
  const result=ready?data.result:null;
  const failed=ready&&error;
  const total=Math.max(1,Math.min(500,result?.total_pages||1));
  function change(values){
    const next=new URLSearchParams(params);
    for(const [key,value] of Object.entries({page:1,...values})) value?next.set(key,String(value)):next.delete(key);
    setParams(next);
  }
  useEffect(()=>{
    let active=true;
    getBollywoodMedia(type,{section,genre,year,sort,page}).then(result=>{
      if(active){setError(false);setData({key:requestKey,result});}
    }).catch(err=>{if(active){setError(describeError(err,type==='tv'?'bollywood-tv':'bollywood-movie'));setData({key:requestKey,result:null});}});
    return ()=>{active=false;};
  },[type,section,genre,year,sort,page,retry,requestKey]);
  useEffect(()=>{
    if(!ready||failed||!result)return;
    const frame=requestAnimationFrame(()=>{
      const cards=[...document.querySelectorAll("#bollywood-catalog .movie-grid .Movie-card")];
      const laidOut=cards.filter(card=>card.offsetWidth>0&&card.offsetHeight>0).length;
      const area=type==='tv'?'bollywood-tv':'bollywood-movie';
      recordCatalogCount(area,result.results.length,result.results.length,cards.length,laidOut);
      if(result.results.length&&(cards.length!==result.results.length||laidOut!==cards.length))recordDiagnostic('RENDER-002',area);
    });
    return ()=>cancelAnimationFrame(frame);
  },[ready,failed,result,type]);
  const date=type==='movie'?'primary_release_date':'first_air_date';
  const changePage=p=>{change({page:p});document.getElementById('bollywood-catalog')?.scrollIntoView({block:'start'});};
  return <div className="home bollywood">
    <div className="browse-toolbar"><h1>Bollywood</h1><div className="bollywood-tabs" role="group" aria-label="Bollywood media type">
      <button className={type==='movie'?'selected':''} aria-pressed={type==='movie'} onClick={()=>change({type:'movie',genre:'',sort:''})}>Movies</button>
      <button className={type==='tv'?'selected':''} aria-pressed={type==='tv'} onClick={()=>change({type:'tv',genre:'',sort:''})}>Shows</button>
    </div></div>
    <div className="bollywood-tabs bollywood-sections" role="group" aria-label="Catalog category">{sections.map(s=><button key={s} className={s===section?'selected':''} aria-pressed={s===section} onClick={()=>change({section:s,sort:''})}>{labels[s]}</button>)}</div>
    <div className="bollywood-filters">
      <label>Genre<select value={genre} onChange={e=>change({genre:e.target.value})}><option value="">All genres</option>{(type==='tv'?tvGenres:genres).map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label>
      <label>Year<select value={year} onChange={e=>change({year:e.target.value})}><option value="">All years</option>{years.map(y=><option key={y}>{y}</option>)}</select></label>
      <label>Sort<select value={sort} disabled={section==='trending'} onChange={e=>change({sort:e.target.value})}><option value="">Category default</option><option value="popularity.desc">Popularity</option><option value="vote_average.desc">Rating</option><option value={date+'.desc'}>Newest first</option><option value={date+'.asc'}>Oldest first</option></select></label>
    </div>
    <section id="bollywood-catalog" className="catalog"><div className="section-header"><h2>{labels[section]} · {type==='tv'?'Shows':'Movies'}</h2></div>
    {!ready?<div className="movie-grid" aria-busy="true" aria-label="Loading titles">{Array.from({length:10},(_,i)=><div className="skeleton-card" key={i}><div/><span/></div>)}</div>:failed?<CatalogErrorNotice error={error} onRetry={()=>setRetry(i=>i+1)}/>:result.results.length?<div className="movie-grid">{result.results.map(item=>type==='tv'?<TVCard key={item.id} tv={item}/>:<MovieCard key={item.id} movie={item}/>)}</div>:<div className="empty-state"><h3>No titles on this page</h3><p>Try another page or change your filters.</p></div>}
    {ready&&!failed&&<div className="pagination"><button disabled={page===1} onClick={()=>changePage(page-1)}>‹ Previous</button><span>Page {page} of {total}</span><button disabled={page>=total} onClick={()=>changePage(page+1)}>Next ›</button></div>}
    </section>
  </div>;
}

