import {nativeAndroid,android} from "../services/android";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { isFinished,timeLabel } from "../services/watchHistory";

// Preserve the existing embed. Only messages from this iframe and its expected origins are accepted.
export default function PlaybackFrame({src,saved,onProgress,onEnded,title,identity}) {
    const frame=useRef(null);
    useEffect(()=>{if(!nativeAndroid || identity.type==="movie")return;const rotate=()=>android.orientation({landscape:!!document.fullscreenElement}).catch(()=>{});document.addEventListener("fullscreenchange",rotate);return()=>{document.removeEventListener("fullscreenchange",rotate);android.orientation({landscape:false}).catch(()=>{})}},[identity.type]);
    const [initial]=useState(()=>saved && !isFinished(saved) ? saved : null);
    const [dismissed,setDismissed]=useState(false);
    const [status,setStatus]=useState(initial?"saved":"none");
    const state=useRef({confirmed:false,manual:false,ended:false,last:null,lastWrite:0});
    const capture=useEffectEvent((data)=>{
        const s=state.current;
        const event=data.event;
        if (data.tmdbId!=null && String(data.tmdbId)!==String(identity.id)) return;
        if (data.mediaType && data.mediaType!==identity.type) return;
        if (identity.type==="tv" && ((data.season!=null && Number(data.season)!==identity.season)||(data.episode!=null && Number(data.episode)!==identity.episode))) return;
        if (!["playerstatus","timeupdate","play","pause","seeked","ended"].includes(event)) return;
        const currentTime=Number(data.currentTime??(event==="ended"?s.last?.currentTime:NaN));
        const duration=Number(data.duration??(event==="ended"?s.last?.duration:NaN));
        if (!Number.isFinite(currentTime)||!Number.isFinite(duration)||duration<=0||currentTime<0||currentTime>duration+2) return;
        s.last={currentTime,duration};
        const prev=initial;
        const target=prev ? Math.min(duration-1,Number.isFinite(prev.currentTime)?prev.currentTime:(Number(prev.progress)||0)*duration/100):0;
        if (prev && target>5 && !s.confirmed && !s.manual) {
            if (currentTime>=target-5) { s.confirmed=true;setStatus("resumed"); }
            else {
                // Don't overwrite saved progress when a provider starts from zero.
                return;
            }
        }
        const ended=event==="ended" || currentTime>=duration-0.25;
        if (s.ended) return;
        // Limit synchronous storage writes from high frequency time updates.
        const now=Date.now();
        if(!ended && (event==="timeupdate" || event==="playerstatus") && now-s.lastWrite<1500) return;
        s.lastWrite=now;
        onProgress({currentTime,duration,ended});
        if (ended) {s.ended=true;onEnded?.();}
    });
    useEffect(()=>{
        const origin=new URL(src).origin;
        function handle(event){
            if(event.source!==frame.current?.contentWindow||event.origin!==origin||event.data?.type!=="PLAYER_EVENT")return;
            if(event.data.data && typeof event.data.data==="object") capture(event.data.data);
        }
        function poll(){frame.current?.contentWindow?.postMessage({command:"getStatus"},origin);}
        window.addEventListener("message",handle); const timer=setInterval(poll,5000);
        return ()=>{clearInterval(timer);window.removeEventListener("message",handle);};
    },[src]);
    const savedLabel=initial && (Number.isFinite(initial.currentTime)?timeLabel(initial.currentTime):`~${Math.round(initial.progress||0)}%`);
    return <>
        <iframe ref={frame} className="movie-player" src={src} frameBorder="0" sandbox={nativeAndroid ? "allow-scripts allow-same-origin allow-presentation" : undefined} allowFullScreen allow="autoplay; encrypted-media; fullscreen" title={title}/>
        {nativeAndroid && identity.type==="tv" && <button className="resume-action" onClick={()=>{if(document.fullscreenElement)document.exitFullscreen();else frame.current?.requestFullscreen().catch(()=>{});}}>Fullscreen / rotate</button>}
        {initial && !dismissed && status!=="none" && <div className="resume-banner">
            <span><strong>{status==="resumed"?"Resumed":"Saved position"} {savedLabel}</strong>{status!=="resumed" && <small>If playback starts at the beginning, seek to the saved position.</small>}</span>
            {status!=="resumed" && <button type="button" className="resume-action" onClick={()=>{state.current.manual=true;setStatus("none");}}>Track from current position</button>}
            <button className="resume-action" aria-label="Dismiss resume message" onClick={()=>setDismissed(true)}>×</button>
        </div>}
    </>;
}
