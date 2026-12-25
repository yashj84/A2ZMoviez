import {test,beforeEach} from "node:test";
import assert from "node:assert/strict";
import {recordProgress,readHistory,getSaved,getEpisodeSaved,nextEpisode,isFinished,removeHistory} from "../src/services/watchHistory.js";
import {rankRecommendations} from "../src/services/recommendations.js";
const storage=new Map();
globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
globalThis.window=new EventTarget();
beforeEach(()=>storage.clear());
test("legacy history survives and opening a player does not overwrite progress",()=>{
  localStorage.setItem("watchHistory",JSON.stringify([{id:1,media_type:"movie",progress:40}]));
  recordProgress({metadata:{id:1,title:"Film"},type:"movie",provider:"vidfast",currentTime:0,duration:100});
  assert.equal(getSaved("movie",1).progress,40);
  recordProgress({metadata:{id:1,title:"Film"},type:"movie",provider:"vidfast",currentTime:62,duration:100});
  assert.equal(getSaved("movie",1).currentTime,62);
});
test("episodes tracked independently, completed entries retained and next target saved",()=>{
  const metadata={id:2,name:"Show"};const base={metadata,type:"tv",provider:"vidfast",season:1,duration:100};
  recordProgress({...base,episode:1,currentTime:100,ended:true,next:{season:1,episode:2}});
  assert.equal(isFinished(getSaved("tv",2)),true);
  assert.deepEqual(getSaved("tv",2).nextEpisode,{season:1,episode:2});
  recordProgress({...base,episode:2,currentTime:25});
  const show=getSaved("tv",2);
  assert.equal(getEpisodeSaved(show,1,1).progress,100);
  assert.equal(getEpisodeSaved(show,1,2).progress,25);
  assert.equal(show.nextEpisode,null);
  removeHistory(show);assert.equal(readHistory().length,0);
});
test("next episode excludes unreleased episodes and handles next season",()=>{
  const eps=[{episode_number:1,air_date:"2020-01-01"},{episode_number:2,air_date:"2020-01-08"}];
  const seasons=[{season_number:2,episode_count:5,air_date:"2020-02-01"}];
  assert.deepEqual(nextEpisode(1,1,eps,seasons),{season:1,episode:2});
  assert.deepEqual(nextEpisode(1,2,eps,seasons),{season:2,episode:1});
  assert.equal(nextEpisode(1,1,[eps[0],{episode_number:2,air_date:"2999-01-01"}],seasons),null);
});
test("recommendations exclude watched titles, deduplicate and maintain media type",()=>{
  const seed={id:1,title:"Watched",media_type:"movie",genre_ids:[28]};
  const other={id:2,name:"Watched series",media_type:"tv"};
  const movie={id:3,title:"Related",media_type:"movie",release_date:"2020-01-01",poster_path:"/x.jpg",genre_ids:[28]};
  const results=rankRecommendations([seed,other],[[{...seed,poster_path:"/x.jpg",release_date:"2020-01-01"},movie],[movie,{...other,poster_path:"/y.jpg"}]],[seed,other]);
  assert.equal(results.length,1);assert.equal(results[0].item.id,3);assert.equal(results[0].because,"Watched");
});
