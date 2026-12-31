// Local, bounded diagnostic counters only. Never retain URLs, keys, search queries or titles.
export const APP_VERSION = '1.4.2';
const messages = {
  'CAT-OFFLINE':'The device reports that it is offline.',
  'CAT-NETWORK':'The catalog request failed before an HTTP response. DNS, TLS, filtering or WebView errors are possible.',
  'CAT-TIMEOUT':'The catalog request timed out. Try a different connection.',
  'CAT-JSON':'The catalog service returned invalid JSON.',
  'CAT-BODY':'The response could not be read.',
  'CAT-SCHEMA':'The catalog response has an unexpected structure.',
  'CAT-API':'The catalog service reported an error.',
  'CAT-UNKNOWN':'An unexpected catalog error occurred.',
  'IMG-001':'The poster image could not be loaded. The title is still available.',
  'RENDER-001':'The app could not render this screen.',
  'RENDER-002':'Expected catalog cards are missing or have no layout size.',
  'STORAGE-001':'Saved favorites could not be read.',
  'STORAGE-002':'Saved favorites could not be written.'
};
const areas = new Set(['discover','movies','shows','search','genre','bollywood-movie','bollywood-tv','poster','screen','favorites','recommendations','catalog']);
const records = new Map();
const counts = new Map();
export class CatalogError extends Error {
  constructor(code){super(messageFor(code));this.name='CatalogError';this.code=code;}
}
export function messageFor(code){
  if(messages[code])return messages[code];
  if(/^CAT-HTTP-\d{3}$/.test(code)){
    const status=Number(code.slice(-3));
    if(status===401||status===403)return 'The catalog service denied the request (HTTP '+status+').';
    if(status===429)return 'The catalog service is rate limiting requests (HTTP 429).';
    if(status>=500)return 'The catalog service or an intermediary returned an error (HTTP '+status+').';
    return 'The catalog request returned HTTP '+status+'.';
  }
  return messages['CAT-UNKNOWN'];
}
export function errorCode(error){const code=error?.code;return typeof code==='string'&&(Object.prototype.hasOwnProperty.call(messages,code)||/^CAT-HTTP-\d{3}$/.test(code))?code:'CAT-UNKNOWN';}
export function networkCode(online){return online===false?'CAT-OFFLINE':'CAT-NETWORK';}
export function recordDiagnostic(code,area='catalog'){
  code=errorCode({code});area=areas.has(area)?area:'catalog';
  const key=area+':'+code;
  const count=(records.get(key)?.count||0)+1;
  records.delete(key);records.set(key,{area,code,count});
  if(records.size>24)records.delete(records.keys().next().value);
}
export function describeError(error,area){const code=errorCode(error);recordDiagnostic(code,area);return {code,message:messageFor(code)};}
export function recordCatalogCount(area,received,displayed,mounted=null,laidOut=null){
  if(!areas.has(area)||!Number.isInteger(received)||!Number.isInteger(displayed))return;
  counts.set(area,{received,displayed,mounted,laidOut});
}
export function diagnosticReport({online,ua='',native=null}={}){
  // The UA is reduced to its engine version; do not report the full UA/model.
  const chrome=/\bChrome\/([0-9.]+)/.exec(ua)?.[1]||'unknown';
  const android=/\bAndroid ([0-9.]+)/.exec(ua)?.[1]||'unknown';
  const lines=['A2ZMoviez '+APP_VERSION,'Android: '+android,'Chrome/WebView: '+chrome,'Online flag: '+(online===false?'offline':online===true?'online':'unknown')];
  for(const r of records.values())lines.push(r.area+': '+r.code+' (x'+r.count+')');
  if(!records.size)lines.push('No recorded errors in this app session.');
  for(const [area,c] of counts)lines.push(area+': received '+c.received+', selected '+c.displayed+(c.mounted===null?'':', mounted '+c.mounted+', with layout '+c.laidOut));
  if(native){
    const safe=v=>typeof v==='string'&&/^(HTTP-[1-5][0-9]{2}|DNS|TLS|TIMEOUT|CONNECT|IO|UNKNOWN|UNAVAILABLE)$/.test(v)?v:'UNKNOWN';
    lines.push('Native HTTPS probe: API '+safe(native.api)+', images '+safe(native.images));
  }
  return lines.join('\n');
}
