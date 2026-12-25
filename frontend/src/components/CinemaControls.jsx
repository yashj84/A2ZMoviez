import {useCallback, useEffect, useRef, useState} from "react";
import {providers} from "../services/providers";

const icons = {
    back: "M20 12H4m7-7-7 7 7 7",
    heart: "M20.8 4.9a5.45 5.45 0 0 0-7.7 0L12 6l-1.1-1.1a5.45 5.45 0 0 0-7.7 7.7L12 21l8.8-8.4a5.45 5.45 0 0 0 0-7.7Z",
    layers: "m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5",
    down: "m6 9 6 6 6-6",
    up: "m6 15 6-6 6 6",
    check: "m5 12 4 4L19 6",
    close: "M6 6l12 12M6 18 18 6"
};
function Icon({name,filled=false}){
    return <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill={filled?"currentColor":"none"} stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round"><path d={icons[name]}/></svg>;
}
const providerLabel = key => providers[key].name.replace(/\*$/,"");

function details(movie){
    const runtime=Number(movie?.runtime);
    const duration=runtime>0 ? [Math.floor(runtime/60)?Math.floor(runtime/60)+"h":"",runtime%60?runtime%60+"m":""].filter(Boolean).join(" "):"";
    return [movie?.release_date?.slice(0,4),duration,movie?.genres?.[0]?.name].filter(Boolean).join("  ·  ");
}

export default function CinemaControls({movie,title,favorite,onSave,provider,onProvider,leave}){
    const [collapsed,setCollapsed]=useState(false);
    const dialog=useRef(null);
    const bar=useRef(null);
    const timeout=useRef();
    const stop=useCallback(()=>clearTimeout(timeout.current),[]);
    const reset=useCallback(()=>{
        stop();
        if(collapsed || dialog.current?.open)return;
        timeout.current=setTimeout(()=>{
            // Keyboard and TV remote users need to see their current focus.
            if(!bar.current?.querySelector(":focus-visible"))setCollapsed(true);
        },5000);
    },[stop,collapsed]);
    useEffect(()=>{
        reset();
        return stop;
    },[reset,stop]);
    useEffect(()=>{
        function back(){
            if(dialog.current?.open)dialog.current.close();
            else leave();
        }
        window.addEventListener("movieBack",back);
        return ()=>window.removeEventListener("movieBack",back);
    },[leave]);
    useEffect(()=>{
        function reveal(){
            if(dialog.current?.open) return;
            if(document.fullscreenElement) document.exitFullscreen?.().catch(()=>{});
            if(collapsed) setCollapsed(false);
            else reset();
        }
        window.addEventListener("movieDoubleTap",reveal);
        return ()=>window.removeEventListener("movieDoubleTap",reveal);
    },[collapsed,reset]);
    const meta=details(movie);
    return <>
        {collapsed ? <button type="button" className="cinema-reveal" aria-label="Show player controls" onClick={()=>setCollapsed(false)}>
            <Icon name="down"/>
            <span className="tap-tip">Double-tap video for controls</span>
        </button> :
        <header className="cinema-bar" ref={bar} onPointerDown={reset} onKeyDown={reset} onBlur={reset}>
            <button className="cinema-icon cinema-back" aria-label="Back to browsing" onClick={leave}><Icon name="back"/></button>
            <div className="cinema-title">
                <h1 title={title}>{title}</h1>
                {meta && <p>{meta}</p>}
            </div>
            {movie && <button className="cinema-icon cinema-heart" aria-label={favorite?"Remove from My List":"Add to My List"} aria-pressed={!!favorite} onClick={onSave}><Icon name="heart" filled={favorite}/></button>}
            <button className="cinema-source" aria-label={"Provider: "+providerLabel(provider)} aria-haspopup="dialog" onClick={()=>{
                stop();
                dialog.current.showModal();
                dialog.current.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
            }}>
                <Icon name="layers"/><span>{providerLabel(provider)}</span><Icon name="down"/>
            </button>
            <span className="cinema-rule" aria-hidden="true"/>
            <button className="cinema-icon" aria-label="Hide player controls" onClick={()=>{stop();setCollapsed(true);}}><Icon name="up"/></button>
        </header>}
        <dialog className="cinema-picker" aria-labelledby="sources-title" ref={dialog} onClose={reset} onClick={event=>{
            if(event.target===dialog.current)dialog.current.close();
        }}>
            <div className="source-panel">
                <div className="source-heading"><h2 id="sources-title">Choose provider</h2>
                    <button className="cinema-icon" aria-label="Close providers" onClick={()=>dialog.current.close()}><Icon name="close"/></button>
                </div>
                <div className="source-grid">
                    {Object.keys(providers).map(key=><button key={key} aria-pressed={provider===key} onClick={()=>{
                        onProvider(key);
                        dialog.current.close();
                    }}>{providerLabel(key)}{provider===key && <Icon name="check"/>}</button>)}
                </div>
            </div>
        </dialog>
    </>;
}
