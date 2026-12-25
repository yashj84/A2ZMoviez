import { Link } from "react-router-dom";
import useWatchHistory from "../hooks/useWatchHistory";
import { isFinished,removeHistory,timeLabel } from "../services/watchHistory";
import "../css/WatchHistory.css";

function HistoryRow({title,items,completed}){
    if(!items.length)return null;
    return <section className="watch-history"><div className="watch-history-header"><h2>{title}</h2></div>
        <div className="history-carousel">{items.slice(0,20).map(item=>{
            const name=item.title||item.name||"Untitled";
            const progress=Math.max(0,Math.min(Number(item.progress)||0,100));
            const next=item.media_type==="tv"&&isFinished(item)?item.nextEpisode:null;
            const destination=item.media_type==="tv"?`/tv/${item.id}?s=${next?.season||item.season||1}&e=${next?.episode||item.episode||1}`:`/movie/${item.id}`;
            const subtitle=next?`Next · S${next.season} E${next.episode}`:completed?(item.media_type==="tv"?"Last episode watched":"Completed"):item.media_type==="tv"?`S${item.season||1} E${item.episode||1} · ${Math.round(progress)}%`:`${Math.round(progress)}% watched`;
            return <article className="history-card" key={`${item.media_type}-${item.id}`}>
                <Link className="history-link tv-focusable" to={destination} state={{item,returnTo:window.location.pathname+window.location.search}}>
                    <div className="history-poster">{item.poster_path?<img src={`https://image.tmdb.org/t/p/w342${item.poster_path}`} alt="" loading="lazy" decoding="async"/>:<span className="poster-placeholder">{name}</span>}
                        <div className="history-overlay" aria-hidden="true">▶</div>
                        {completed?<span className="history-done">✓</span>:!next&&progress>0&&<div className="watch-progress" role="progressbar" aria-label={`${name} watched`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><div className="watch-progress-bar" style={{width:`${progress}%`}}/></div>}
                    </div>
                    <div className="history-info"><h3>{name}</h3><p>{subtitle}</p>{!completed&&!next&&Number.isFinite(item.currentTime)&&<p>Resume at {timeLabel(item.currentTime)}</p>}</div>
                </Link>
                <button type="button" className="delete-history-btn" aria-label={`Remove ${name} from history`} onClick={()=>removeHistory(item)}>×</button>
            </article>;
        })}</div>
    </section>;
}
export default function WatchHistory(){
    const history=useWatchHistory();
    const finished=history.filter(x=>isFinished(x)&&!(x.media_type==="tv"&&x.nextEpisode));
    const unfinished=history.filter(x=>!finished.includes(x));
    return <><HistoryRow title="Continue watching" items={unfinished}/><HistoryRow title="Recently completed" items={finished} completed/></>;
}
