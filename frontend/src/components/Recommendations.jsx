import {useEffect,useMemo,useState} from "react";
import useWatchHistory from "../hooks/useWatchHistory";
import {getRecommendations} from "../services/api";
import {rankRecommendations} from "../services/recommendations";
import {mediaKey} from "../services/watchHistory";
import MovieCard from "./MovieCard";
import TVCard from "./TVCard";

const cache=new Map();
export default function Recommendations(){
    const history=useWatchHistory();
    const seeds=useMemo(()=>history.filter(x=>Number(x.progress)>=5).slice(0,5),[history]);
    const seedKey=JSON.stringify(seeds.map(x=>({id:x.id,media_type:x.media_type,title:x.title||x.name,genre_ids:x.genre_ids||[]})));
    const [groups,setGroups]=useState([]);
    const [loading,setLoading]=useState(false);
    const [retry,setRetry]=useState(0);
    const [failed,setFailed]=useState(false);
    useEffect(()=>{
        const selected=JSON.parse(seedKey);
        if(!selected.length)return;
        const controller=new AbortController();
        async function fetchAll(){
            setLoading(true);setFailed(false);
            const result=await Promise.allSettled(selected.map(async seed=>{
                const key=mediaKey(seed);
                const cached=cache.get(key);
                if(cached&&Date.now()-cached.at<30*60*1000)return cached.items;
                const items=await getRecommendations(seed.media_type,seed.id,controller.signal);
                cache.set(key,{items,at:Date.now()});
                return items;
            }));
            if(controller.signal.aborted)return;
            setGroups(result.map(x=>x.status==="fulfilled"?x.value:[]));
            setFailed(result.every(x=>x.status==="rejected"));
            setLoading(false);
        }
        fetchAll();return()=>controller.abort();
    },[seedKey,retry]);
    const recommendations=useMemo(()=>rankRecommendations(seeds,groups,history),[seeds,groups,history]);
    if(!seeds.length)return null;
    return <section className="recommendations">
        <div className="section-header"><div><h2>Recommended for you</h2><p className="recommendation-subtitle">Based on what you've watched</p></div></div>
        {loading?<div className="recommendation-row" aria-busy="true">{Array.from({length:6},(_,i)=><div className="skeleton-card" key={i}><div/><span/></div>)}</div>:
         failed?<div className="recommendation-empty">Recommendations unavailable. <button className="resume-action" onClick={()=>setRetry(i=>i+1)}>Try again</button></div>:
         !recommendations.length?<p className="recommendation-empty">No new matches yet. Watch more titles to discover recommendations.</p>:
         <div className="recommendation-row">{recommendations.map(({item,because})=><div className="recommendation-item" key={mediaKey(item)}>{item.media_type==="tv"?<TVCard tv={item}/>:<MovieCard movie={item}/>}<p className="recommendation-reason" title={`Because you watched ${because}`}>Because you watched {because}</p></div>)}</div>}
    </section>;
}
