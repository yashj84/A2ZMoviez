import {mediaKey} from "./watchHistory.js";
export function rankRecommendations(seeds, groups, history, limit=18) {
    const watched=new Set(history.map(mediaKey));
    const scores=new Map();
    const genreWeights=new Map();
    seeds.forEach((item,index)=> (item.genre_ids||[]).forEach(id=>genreWeights.set(id,(genreWeights.get(id)||0)+(seeds.length-index))));
    const today=new Date().toISOString().slice(0,10);
    groups.forEach((items,index)=>items.forEach((item,rank)=>{
        const key=mediaKey(item);
        if(watched.has(key)||!item.id||!item.poster_path||item.adult||!["movie","tv"].includes(item.media_type)||(item.media_type==="movie"&&(!item.release_date||item.release_date>today)))return;
        const affinity=(item.genre_ids||[]).reduce((sum,id)=>sum+(genreWeights.get(id)||0),0);
        const score=(seeds.length-index)*3 + Math.max(0,20-rank)/5 + affinity*.5 + (Number(item.vote_average)||0)*.25;
        const found=scores.get(key);
        scores.set(key,{item,score:score+(found?.score||0),because:found?.because||seeds[index]?.title||seeds[index]?.name});
    }));
    return [...scores.values()].sort((a,b)=>b.score-a.score).slice(0,limit);
}
