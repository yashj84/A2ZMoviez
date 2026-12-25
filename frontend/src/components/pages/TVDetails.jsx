import { useParams, useSearchParams } from "react-router-dom";
import { useEffect,useState } from "react";
import "../../css/MovieDetails.css";
import { getTVDetails,getSeasonDetails } from "../../services/api";
import { providers, resolveProvider } from "../../services/providers";
import { useMovieContex } from "../../context/MovieContext";
import { getSaved,getEpisodeSaved,recordProgress,nextEpisode,isFinished } from "../../services/watchHistory";
import PlaybackFrame from "../PlaybackFrame";
import useWatchHistory from "../../hooks/useWatchHistory";

export default function TVDetails(){const {id}=useParams();const [params]=useSearchParams();return <TVPage key={id+":"+params.toString()} id={id} requestedSeason={params.get("s")} requestedEpisode={params.get("e")}/>;}
const positive=value=>Number.isInteger(Number(value))&&Number(value)>0?Number(value):null;
function TVPage({id,requestedSeason,requestedEpisode}){
    const [initial]=useState(()=>getSaved("tv",id));
    const [season,setSeason]=useState(()=>positive(requestedSeason)||initial?.nextEpisode?.season||initial?.season||1);
    const [episode,setEpisode]=useState(()=>positive(requestedEpisode)||initial?.nextEpisode?.episode||initial?.episode||1);
    const [selectedProvider,setSelectedProvider]=useState(()=>resolveProvider(getEpisodeSaved(initial,season,episode)?.provider, initial?.provider));
    const [tv,setTV]=useState(null);
    const [seasonData,setSeasonData]=useState(null);
    const [error,setError]=useState(false);
    const [seasonError,setSeasonError]=useState(false);
    const [autoNext,setAutoNext]=useState(true);
    const [countdown,setCountdown]=useState(null);
    const [refresh,setRefresh]=useState(0);
    const {addToFavorites,removeFavorites,isFavorites}=useMovieContex();
    const watchHistory=useWatchHistory();
    const currentSaved=watchHistory.find(item=>item.media_type==="tv"&&String(item.id)===String(id));
    const seasons=tv?.seasons||[];
    const episodes=seasonData?.season===season?seasonData.episodes:[];
    const next=nextEpisode(season,episode,episodes,seasons);
    const nextSeason=next?.season;const nextNumber=next?.episode;

    useEffect(()=>{
        let active=true;
        getTVDetails(id).then(data=>{if(active){if(data?.id)setTV(data);else setError(true);}}).catch(()=>{if(active)setError(true);});
        return()=>{active=false;};
    },[id]);
    useEffect(()=>{
        let active=true;
        getSeasonDetails(id,season).then(data=>{if(active){setSeasonError(!Array.isArray(data.episodes));setSeasonData({season,episodes:data.episodes||[]});}}).catch(()=>{if(active){setSeasonError(true);setSeasonData({season,episodes:[]});}});
        return()=>{active=false;};
    },[id,season]);
    function changeEpisode(target){
        if(!target)return;
        setCountdown(null);setSeasonError(false);setSeason(target.season);setEpisode(target.episode);setRefresh(n=>n+1);
    }
    useEffect(()=>{
        if(countdown===null||!autoNext||!nextSeason||!nextNumber)return;
        const target={season:nextSeason,episode:nextNumber};
        const timer=setTimeout(()=>{
            if(countdown<=1){setSeason(target.season);setEpisode(target.episode);setCountdown(null);setSeasonError(false);setRefresh(n=>n+1);}
            else setCountdown(n=>n-1);
        },1000);
        return()=>clearTimeout(timer);
    },[countdown,autoNext,nextSeason,nextNumber]); // primitive episode dependencies keep the timer stable
    const favorite=tv&&isFavorites(tv.id);
    if(error)return <div className="empty-state">Could not load this series.</div>;
    if(!tv)return <div className="loading">Loading…</div>;
    const playerUrl=providers[selectedProvider].tv(id,season,episode);
    const saved=getEpisodeSaved(currentSaved,season,episode);
    return <div className="tv-details">
        <div className="details-header"><div><h2>{tv.name}</h2><p className="episode-caption">Season {season} · Episode {episode}{episodes.find(e=>e.episode_number===episode)?.name?` · ${episodes.find(e=>e.episode_number===episode).name}`:""}</p></div>
            <button className={`details-favorite-btn ${favorite?"active":""}`} aria-label="Toggle favorite" aria-pressed={!!favorite} onClick={()=>favorite?removeFavorites(tv.id):addToFavorites({...tv,media_type:"tv"})}>{favorite?"♥":"♡"}</button>
        </div>
        <PlaybackFrame key={playerUrl+":"+refresh} title="TV Player" src={playerUrl} saved={saved} identity={{id,type:"tv",season,episode}} onProgress={status=>recordProgress({metadata:tv,type:"tv",provider:selectedProvider,season,episode,next,...status})} onEnded={()=>{if(autoNext&&next)setCountdown(5);}}/>
        <div className="episode-actions">
            <label className="auto-next-toggle"><input type="checkbox" checked={autoNext} onChange={e=>{setAutoNext(e.target.checked);setCountdown(null);}}/> Auto-play next episode</label>
            {next&&<button className="hero-watch-btn" onClick={()=>changeEpisode(next)}>Next episode · S{next.season} E{next.episode} ›</button>}
        </div>
        {countdown!==null&&next&&<div className="resume-banner" role="status"><span>Next episode starts in {countdown}s</span><button className="resume-action" onClick={()=>setCountdown(null)}>Cancel</button><button className="resume-action" onClick={()=>changeEpisode(next)}>Play now</button></div>}
        <div className="controls">
            <div className="control"><label htmlFor="season">Season</label><select id="season" value={season} onChange={e=>changeEpisode({season:Number(e.target.value),episode:1})}>{!seasons.some(s=>s.season_number===season)&&<option value={season}>Season {season}</option>}{seasons.filter(s=>s.season_number>0).map(s=><option key={s.id} value={s.season_number}>Season {s.season_number}</option>)}</select></div>
            <div className="control"><label htmlFor="episode">Episode</label><select id="episode" value={episode} onChange={e=>changeEpisode({season,episode:Number(e.target.value)})}>{!episodes.some(e=>e.episode_number===episode)&&<option value={episode}>Episode {episode}</option>}{episodes.map(e=><option key={e.id} value={e.episode_number}>Episode {e.episode_number}{isFinished(getEpisodeSaved(currentSaved,season,e.episode_number)||{})?" ✓":""}</option>)}</select>{seasonError&&<small className="episode-caption">Episode list unavailable.</small>}</div>
            <div className="control"><label htmlFor="tv-provider">Provider</label><select id="tv-provider" value={selectedProvider} onChange={e=>{setCountdown(null);setSelectedProvider(e.target.value);}}>{Object.entries(providers).map(([key,value])=><option key={key} value={key}>{value.name}</option>)}</select></div>
        </div>
    </div>;
}
