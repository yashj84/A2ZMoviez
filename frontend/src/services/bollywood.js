import {cachedJSON} from './catalogCache.js';

export const tvGenres = [['10759','Action & Adventure'],['16','Animation'],['35','Comedy'],['80','Crime'],['99','Documentary'],['18','Drama'],['10751','Family'],['10762','Kids'],['9648','Mystery'],['10763','News'],['10764','Reality'],['10765','Sci-Fi & Fantasy'],['10766','Soap'],['10767','Talk'],['10768','War & Politics'],['37','Western']];
export const sections = ['trending','popular','latest','top'];
export function discoverParams(type, {section='popular',genre='',year='',sort='',page=1}={}, today=new Date().toISOString().slice(0,10)) {
  if (!['movie','tv'].includes(type)) throw new Error('Invalid media type');
  const date=type==='movie'?'primary_release_date':'first_air_date';
  const validSort=['popularity.desc','popularity.asc','vote_average.desc','vote_average.asc',date+'.desc',date+'.asc'];
  const defaultSort=section==='latest'?date+'.desc':section==='top'?'vote_average.desc':'popularity.desc';
  const p=new URLSearchParams({with_original_language:'hi',with_origin_country:'IN',include_adult:'false',sort_by:validSort.includes(sort)?sort:defaultSort,page:String(Math.max(1,Math.min(500,Number(page)||1)))});
  p.set(date+'.lte',today);
  if (section==='top'||sort.startsWith('vote_average')) p.set('vote_count.gte','20');
  if (/^\d+$/.test(genre)) p.set('with_genres',genre);
  if (/^\d{4}$/.test(year)) {
    p.set(date+'.gte',year+'-01-01');
    p.set(date+'.lte',[year+'-12-31',today].sort()[0]);
  }
  return p;
}
export function isHindiIndian(item,type,requireOrigin=false) {
  if (!item || item.original_language!=='hi'||item.adult===true) return false;
  const origin=Array.isArray(item.origin_country)?item.origin_country:null;
  if (origin?.length) return origin.includes('IN');
  const countries=Array.isArray(item.production_countries)?item.production_countries.map(x=>x.iso_3166_1):null;
  if (countries?.length) return countries.includes('IN');
  return !requireOrigin&&type==='movie';
}
export function trendingMatches(item,type,{genre='',year=''}={},today=new Date().toISOString().slice(0,10)) {
  const date=type==='movie'?item.release_date:item.first_air_date;
  return item.original_language==='hi'&&item.adult!==true&&!!date&&date<=today&&(!year||date.startsWith(year))&&(!genre||item.genre_ids?.includes(Number(genre)));
}
export async function getBollywood(base,key,type,options={}) {
  const {section='popular',page=1,sort=''}=options;
  const url=(path,params)=>{const p=new URLSearchParams(params);p.set('api_key',key);return base+'/'+path+'?'+p;};
  if(section!=='trending'||sort) {
    const data=await cachedJSON(url('discover/'+type,discoverParams(type,options)),{expect:'results'});
    return {...data,results:data.results.filter(x=>isHindiIndian(x,type)).map(x=>({...x,media_type:type}))};
  }
  const data=await cachedJSON(url('trending/'+type+'/week',{page:String(page)}),{expect:'results'});
  const candidates=data.results.filter(x=>trendingMatches(x,type,options));
  // Trending does not support Discover filters; validate Indian origin from details
  // when a trending result does not provide origin metadata.
  const verified=await Promise.all(candidates.map(async item=>{
    if(Array.isArray(item.origin_country)&&item.origin_country.length) return isHindiIndian(item,type,true)?item:null;
    const detail=await cachedJSON(url(type+'/'+item.id,{}));
    return isHindiIndian(detail,type,true)?item:null;
  }));
  return {...data,results:verified.filter(Boolean).map(x=>({...x,media_type:type}))};
}

