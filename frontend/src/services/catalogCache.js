// Cache catalog metadata only; never cache streams or iframe responses.
import {CatalogError,networkCode} from './catalogDiagnostics.js';
const entries=new Map();
export const REQUEST_TIMEOUT=15000;
export async function requestJSON(url,{expect='any',timeout=REQUEST_TIMEOUT}={}){
    let timer, timedOut=false;
    const controller=typeof AbortController==='function'?new AbortController():null;
    const operation=async()=>{
        let response;
        try {response=await fetch(url,controller?{signal:controller.signal}:undefined);}
        catch {throw new CatalogError(timedOut?'CAT-TIMEOUT':networkCode(globalThis.navigator?.onLine));}
        if(!response.ok){
            const status=Number(response.status);
            throw new CatalogError(Number.isInteger(status)&&status>=100&&status<=599?'CAT-HTTP-'+status:'CAT-NETWORK');
        }
        let data;
        try {data=await response.json();}
        catch(error){throw new CatalogError(timedOut?'CAT-TIMEOUT':error?.name==='SyntaxError'?'CAT-JSON':'CAT-BODY');}
        if(data?.success===false)throw new CatalogError('CAT-API');
        const valid=data&&typeof data==='object'&&(expect==='results'?Array.isArray(data.results):Array.isArray(data.results)||data.id||Array.isArray(data.episodes));
        if(!valid)throw new CatalogError('CAT-SCHEMA');
        if(Array.isArray(data.results)&&data.results.some(x=>!x||typeof x!=='object'||!Number.isFinite(x.id)))throw new CatalogError('CAT-SCHEMA');
        return data;
    };
    try {
        return await Promise.race([operation(),new Promise((_,reject)=>{
            timer=setTimeout(()=>{timedOut=true;reject(new CatalogError('CAT-TIMEOUT'));controller?.abort();},timeout);
        })]);
    } finally {clearTimeout(timer);}
}
export function cachedJSON(url,options) {
    const hit=entries.get(url);
    if(hit&&Date.now()<hit.expires)return hit.promise;
    const entry={expires:Date.now()+5*60*1000};
    entry.promise=requestJSON(url,options).catch(error=>{
        if(entries.get(url)===entry)entries.delete(url);
        throw error;
    });
    entries.delete(url);entries.set(url,entry);
    if(entries.size>48)entries.delete(entries.keys().next().value);
    return entry.promise;
}
