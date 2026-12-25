import { useState, useEffect, useLayoutEffect, useCallback } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import "../../css/MovieDetails.css";
import { providers, resolveProvider } from "../../services/providers";
import { getMovieDetails } from "../../services/api";
import { useMovieContex } from "../../context/MovieContext";
import { getSaved,recordProgress } from "../../services/watchHistory";
import { android, nativeAndroid } from "../../services/android";
import CinemaControls from "../CinemaControls";
import PlaybackFrame from "../PlaybackFrame";

export default function MovieDetails(){
    const {id}=useParams();
    return <MoviePage key={id} id={id}/>;
}

function MoviePage({id}){
    const navigate=useNavigate();
    const item=useLocation().state?.item;
    const [selectedProvider,setSelectedProvider]=useState(()=>{
        let preference;
        try { preference=localStorage.getItem('movie-provider:'+id); } catch { /* Storage unavailable. */ }
        return resolveProvider(preference, getSaved("movie",id)?.provider);
    });
    const [movie,setMovie]=useState(()=>String(item?.id)===id?item:getSaved("movie",id));
    const [error,setError]=useState(false);
    const {addToFavorites,removeFavorites,isFavorites}=useMovieContex();
    const leave=useCallback(()=>{
        // An embedded provider can add its own history entries. Return to the app route directly.
        const last=window.history.state?.usr?.returnTo;
        if(last && /^\/(?:favorites|random|bollywood)?(?:\?|$)/.test(last))navigate(last,{replace:true});
        else if(window.history.state?.idx>0)navigate(-1);
        else navigate("/",{replace:true});
    },[navigate]);
    useLayoutEffect(()=>{
        if(!nativeAndroid)return;
        document.documentElement.classList.add('in-cinema');
        android.orientation({landscape:true,movie:true}).catch(()=>{});
        return ()=>{
            document.documentElement.classList.remove('in-cinema');
            android.orientation({landscape:false}).catch(()=>{});
        };
    },[]);
    useEffect(()=>{
        let active=true;
        getMovieDetails(id).then(data=>{if(active){if(data?.id)setMovie(data);else setError(true);}}).catch(()=>{if(active)setError(true);});
        return()=>{active=false;};
    },[id]);
    const favorite=movie && isFavorites(movie.id);
    const playerUrl=providers[selectedProvider].movie(id);
    function chooseProvider(p){
        setSelectedProvider(p);
        try{localStorage.setItem('movie-provider:'+id,p);}catch{ /* storage unavailable */ }
    }
    const picker=<select aria-label="Provider" id="movie-provider" value={selectedProvider} onChange={e=>chooseProvider(e.target.value)}>{Object.entries(providers).map(([key,value])=><option key={key} value={key}>{value.name.replace(/\*$/,'')}</option>)}</select>;
    const title=movie?.title || (error?"Movie":"Loading…");
    const toggleFavorite=()=>favorite?removeFavorites(movie.id):addToFavorites({...movie,media_type:"movie"});
    const save=movie&&<button className={`details-favorite-btn ${favorite?"active":""}`} aria-label={favorite?"Remove from My List":"Add to My List"} aria-pressed={!!favorite} onClick={toggleFavorite}>{favorite?"♥":"♡"}</button>;
    const video=<PlaybackFrame key={playerUrl} title="Movie Player" src={playerUrl} saved={getSaved("movie",id)} identity={{id,type:"movie"}} onProgress={status=>recordProgress({metadata:movie,type:"movie",provider:selectedProvider,...status})}/>;
    if(!nativeAndroid)return <div className="movie-details">
        <div className="details-header"><h2>{title}</h2>{save}</div>
        {video}
        <div className="controls"><div className="control"><label htmlFor="movie-provider">Provider</label>{picker}</div></div>
    </div>;
    return <section className="cinema" aria-label="Movie player">
        <div className="cinema-screen">{video}</div>
        <CinemaControls movie={movie} title={title} favorite={favorite} onSave={toggleFavorite}
            provider={selectedProvider} onProvider={chooseProvider} leave={leave}/>
    </section>;
}
