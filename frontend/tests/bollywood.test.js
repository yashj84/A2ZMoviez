import test from 'node:test';
import assert from 'node:assert/strict';
import {discoverParams,isHindiIndian,trendingMatches,getBollywood} from '../src/services/bollywood.js';

test('Discover uses original Hindi and Indian origin on both media types',()=>{
  for(const type of ['movie','tv']){
    const p=discoverParams(type,{section:'top',genre:'18',year:'2025',page:3},'2026-12-25');
    assert.equal(p.get('with_original_language'),'hi');assert.equal(p.get('with_origin_country'),'IN');
    assert.equal(p.get('with_genres'),'18');assert.equal(p.get('page'),'3');
    assert.equal(p.get('vote_count.gte'),'20');assert.equal(p.get('sort_by'),'vote_average.desc');
    assert.equal(p.get((type==='movie'?'primary_release_date':'first_air_date')+'.gte'),'2025-01-01');
  }
});
test('Hindi dubbed foreign media and non-Indian results excluded',()=>{
  assert.equal(isHindiIndian({original_language:'en',origin_country:['IN']},'tv'),false);
  assert.equal(isHindiIndian({original_language:'hi',origin_country:['US']},'movie'),false);
  assert.equal(isHindiIndian({original_language:'hi',origin_country:['IN']},'tv'),true);
  assert.equal(isHindiIndian({original_language:'hi'},'movie',true),false);
});
test('trending filters dates and genres',()=>{
  const item={original_language:'hi',release_date:'2025-02-01',genre_ids:[18]};
  assert(trendingMatches(item,'movie',{year:'2025',genre:'18'},'2026-12-25'));
  assert(!trendingMatches(item,'movie',{year:'2024'},'2026-12-25'));
  assert(!trendingMatches({...item,original_language:'en'},'movie',{},'2026-12-25'));
});
test('Discover pagination retains server total, correct type, and caches repeated calls',async()=>{
  let calls=0;const original=globalThis.fetch;
  globalThis.fetch=async url=>{calls++;const p=new URL(url).searchParams;assert.equal(p.get('with_origin_country'),'IN');return {ok:true,json:async()=>({total_pages:9,results:[{id:1,original_language:'hi',origin_country:['IN']},{id:2,original_language:'en',origin_country:['IN']}]})}};
  try{const a=await getBollywood('https://mock.test','test','tv',{page:2});const b=await getBollywood('https://mock.test','test','tv',{page:2});assert.equal(a.total_pages,9);assert.deepEqual(a.results,[{id:1,original_language:'hi',origin_country:['IN'],media_type:'tv'}]);assert.deepEqual(a,b);assert.equal(calls,1);}finally{globalThis.fetch=original;}
});
test('weekly trending verifies country of movies through detail metadata',async()=>{
  const original=globalThis.fetch;
  globalThis.fetch=async url=>({ok:true,json:async()=>url.includes('/trending/')?{total_pages:3,results:[{id:1,original_language:'hi',release_date:'2020-01-01'},{id:2,original_language:'hi',release_date:'2020-01-01'},{id:3,original_language:'en',release_date:'2020-01-01'}]}:{id:Number(url.match(/movie\/(\d+)/)[1]),original_language:'hi',production_countries:[{iso_3166_1:url.includes('/1?')?'IN':'US'}]}});
  try{const data=await getBollywood('https://trend.test','test','movie',{section:'trending'});assert.deepEqual(data.results.map(x=>x.id),[1]);assert.equal(data.total_pages,3);}finally{globalThis.fetch=original;}
});
