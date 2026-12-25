const KEY = "watchHistory";
const CHANGE = "a2z-watch-history";
export const mediaKey = item => `${item.media_type}:${item.id}`;
export const episodeKey = (season, episode) => `${season}:${episode}`;
export const isFinished = item => Boolean(item.completed || Number(item.progress) >= 95);
export function snapshot() {
    try { return localStorage.getItem(KEY) || "[]"; } catch { return "[]"; }
}
export function parseHistory(raw) {
    try {
        const data = JSON.parse(raw);
        return Array.isArray(data) ? data.filter(x => x && x.id != null && ["movie","tv"].includes(x.media_type)) : [];
    } catch { return []; }
}
export function readHistory() { return parseHistory(snapshot()); }
export function subscribeHistory(callback) {
    const onStorage = event => { if (!event.key || event.key === KEY) callback(); };
    window.addEventListener("storage", onStorage);
    window.addEventListener(CHANGE, callback);
    return () => { window.removeEventListener("storage",onStorage); window.removeEventListener(CHANGE,callback); };
}
function writeHistory(items) {
    try { localStorage.setItem(KEY, JSON.stringify(items.slice(0,100))); window.dispatchEvent(new Event(CHANGE)); } catch { /* unavailable storage */ }
}
export function getSaved(type,id) { return readHistory().find(x=>x.media_type===type && String(x.id)===String(id)); }
export function getEpisodeSaved(show,season,episode) {
    if (!show) return null;
    const exact=show.episodes?.[episodeKey(season,episode)];
    return exact || (Number(show.season||1)===season && Number(show.episode||1)===episode ? show : null);
}
export function removeHistory(item) { writeHistory(readHistory().filter(x=>mediaKey(x)!==mediaKey(item))); }
export function recordProgress({metadata,type,provider,season,episode,currentTime,duration,ended=false,next=null}) {
    if (!metadata?.id || !Number.isFinite(currentTime) || !Number.isFinite(duration) || duration<=0 || currentTime<0) return;
    currentTime=Math.min(currentTime,duration);
    if (currentTime<1 && !ended) return; // opening an iframe is not a watch
    const history=readHistory();
    const existing=history.find(x=>x.media_type===type && String(x.id)===String(metadata.id));
    const progress=ended?100:Math.min(100,Math.round(currentTime/duration*1000)/10);
    const entry={currentTime:ended?duration:currentTime,duration,progress,completed:ended||progress>=95,provider,updatedAt:Date.now()};
    const title={id:metadata.id,media_type:type,title:metadata.title||metadata.name, name:metadata.name,poster_path:metadata.poster_path,genre_ids:metadata.genres?.map(g=>g.id)||metadata.genre_ids||existing?.genre_ids||[],...entry};
    if (type==="tv") {
        const oldEpisodes={...(existing?.episodes||{})};
        if (existing?.season && existing?.episode && !oldEpisodes[episodeKey(existing.season,existing.episode)]) {
            const {progress,currentTime,duration,completed,provider,updatedAt}=existing;
            oldEpisodes[episodeKey(existing.season,existing.episode)]={progress,currentTime,duration,completed,provider,updatedAt};
        }
        title.season=season; title.episode=episode;
        title.episodes={...oldEpisodes,[episodeKey(season,episode)]:entry};
        title.nextEpisode=entry.completed ? next : null;
    }
    writeHistory([title,...history.filter(x=>mediaKey(x)!==mediaKey(title))]);
}
export function nextEpisode(season,episode,episodes,seasons) {
    const later=episodes.filter(x=>Number(x.episode_number)>episode && (!x.air_date||x.air_date<=new Date().toISOString().slice(0,10))).sort((a,b)=>a.episode_number-b.episode_number)[0];
    if (later) return {season,episode:later.episode_number};
    // Don't advance across seasons if the current season list is missing or has an unreleased episode.
    if (!episodes.some(x=>Number(x.episode_number)===episode) || episodes.some(x=>Number(x.episode_number)>episode)) return null;
    const next=seasons.filter(x=>Number(x.season_number)>season && x.episode_count>0 && x.air_date && x.air_date<=new Date().toISOString().slice(0,10)).sort((a,b)=>a.season_number-b.season_number)[0];
    return next ? {season:next.season_number,episode:1}:null;
}
export function timeLabel(seconds) {
    if (!Number.isFinite(seconds)) return "";
    const s=Math.max(0,Math.floor(seconds)), h=Math.floor(s/3600), m=Math.floor(s/60)%60;
    return h ? `${h}:${String(m).padStart(2,"0")}:${String(s%60).padStart(2,"0")}` : `${m}:${String(s%60).padStart(2,"0")}`;
}
