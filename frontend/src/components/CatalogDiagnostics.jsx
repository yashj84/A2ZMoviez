import {useState} from 'react';
import {Link} from 'react-router-dom';
import {diagnosticReport} from '../services/catalogDiagnostics';
import {nativeAndroid,android} from '../services/android';
import '../css/Diagnostics.css';

const report=(native=null)=>diagnosticReport({online:navigator.onLine,ua:navigator.userAgent,native});
export function CatalogErrorNotice({error,onRetry}){
  return <div className="empty-state" role="alert"><h3>Couldn't load titles</h3><p>{error.message}</p><p className="diagnostic-code">Error: {error.code}</p><div className="diagnostic-actions"><button className="hero-watch-btn" onClick={onRetry}>Try again</button><Link className="hero-info-btn" to="/diagnostics">View diagnostics</Link></div></div>;
}
export default function CatalogDiagnostics({fatal=false}){
  const [details,setDetails]=useState(()=>report()),[busy,setBusy]=useState(false),[copied,setCopied]=useState('');
  async function probe(){
    setBusy(true);setCopied('');
    let timer;
    try{const value=nativeAndroid?await Promise.race([android.probeCatalog(),new Promise(resolve=>{timer=setTimeout(()=>resolve({api:'TIMEOUT',images:'TIMEOUT'}),22000);})]):null;setDetails(report(value));}
    catch{setDetails(report({api:'UNAVAILABLE',images:'UNAVAILABLE'}));}
    finally{clearTimeout(timer);setBusy(false);}
  }
  async function copy(){
    try{await navigator.clipboard.writeText(details);setCopied('Copied. Send this report to the developer.');}
    catch{setCopied('Select and copy the text below manually.');}
  }
  return <section className="diagnostics-panel">
    <h1>{fatal?'Screen error · RENDER-001':'Catalog diagnostics'}</h1>
    <p>Run the connection check on the affected device, then copy and share this report. No search terms, account details or watch history are included.</p>
    {nativeAndroid?<button type="button" className="hero-watch-btn" disabled={busy} onClick={probe}>{busy?'Checking…':'Run connection check'}</button>:<button type="button" className="hero-watch-btn" onClick={probe}>Refresh report</button>}
    <textarea aria-label="Diagnostic report" readOnly value={details} rows={10} onFocus={e=>e.target.select()}/>
    <div className="diagnostic-actions"><button type="button" className="hero-info-btn" onClick={copy}>Copy report</button>{fatal?<button type="button" className="hero-info-btn" onClick={()=>window.location.reload()}>Reload app</button>:<Link className="hero-info-btn" to="/">Back to catalog</Link>}</div>
    <p role="status">{copied}</p>
    <p className="diagnostic-note">The native probe checks HTTPS reachability only. An HTTP response means the host answered; it does not prove the catalog API or WebView is working. The report stays on this device until you share it.</p>
  </section>;
}
