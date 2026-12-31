import test from 'node:test';
import assert from 'node:assert/strict';
import {requestJSON,cachedJSON} from '../src/services/catalogCache.js';
import {CatalogError,errorCode,networkCode,describeError,recordDiagnostic,recordCatalogCount,diagnosticReport} from '../src/services/catalogDiagnostics.js';

const result=(data)=>({ok:true,json:async()=>data});
test('HTTP errors distinguish authentication, rate limit and service failures',async t=>{
  for(const status of [401,403,404,429,500,503]){
    t.mock.method(globalThis,'fetch',async()=>({ok:false,status}));
    await assert.rejects(requestJSON('mock'),{code:'CAT-HTTP-'+status});
  }
});
test('network, offline flag, and stalled request are distinct',async t=>{
  assert.equal(networkCode(false),'CAT-OFFLINE');assert.equal(networkCode(true),'CAT-NETWORK');
  t.mock.method(globalThis,'fetch',async()=>{throw new TypeError('secret URL');});
  await assert.rejects(requestJSON('mock'),{code:'CAT-NETWORK'});
  t.mock.method(globalThis,'fetch',()=>new Promise(()=>{}));
  await assert.rejects(requestJSON('mock',{timeout:10}),{code:'CAT-TIMEOUT'});
});
test('invalid JSON, interrupted response, API errors and invalid schema',async t=>{
  t.mock.method(globalThis,'fetch',async()=>({ok:true,json:async()=>{throw new SyntaxError('raw payload');}}));
  await assert.rejects(requestJSON('mock'),{code:'CAT-JSON'});
  t.mock.method(globalThis,'fetch',async()=>({ok:true,json:async()=>{throw new TypeError('body failed');}}));
  await assert.rejects(requestJSON('mock'),{code:'CAT-BODY'});
  t.mock.method(globalThis,'fetch',async()=>result({success:false,status_message:'private'}));
  await assert.rejects(requestJSON('mock'),{code:'CAT-API'});
  for(const data of [{id:42},{results:null},{results:[null]},{results:[{id:'invalid'}]}]){
    t.mock.method(globalThis,'fetch',async()=>result(data));
    await assert.rejects(requestJSON('mock',{expect:'results'}),{code:'CAT-SCHEMA'});
  }
  t.mock.method(globalThis,'fetch',async()=>result({results:[]}));
  assert.deepEqual(await requestJSON('mock',{expect:'results'}),{results:[]});
});
test('failed request is evicted and retry succeeds',async t=>{
  t.mock.method(globalThis,'fetch',async()=>({ok:false,status:503}));
  await assert.rejects(cachedJSON('retry-unique',{expect:'results'}),{code:'CAT-HTTP-503'});
  t.mock.method(globalThis,'fetch',async()=>result({results:[{id:42}]}));
  assert.equal((await cachedJSON('retry-unique',{expect:'results'})).results[0].id,42);
});
test('diagnostics only contain allowlisted codes, areas and reduced UA',()=>{
  describeError(new CatalogError('CAT-HTTP-403'),'movies');
  recordDiagnostic('IMG-001','poster');recordDiagnostic('IMG-001','poster');
  recordDiagnostic('invalid secret','search query secret');
  recordCatalogCount('movies',20,18,18,18);
  const report=diagnosticReport({online:true,ua:'Mozilla Android 14; Samsung-private Chrome/132.0.1',native:{api:'DNS',images:'HTTP-404'}});
  assert.match(report,/A2ZMoviez 1.4.2/);assert.match(report,/movies: CAT-HTTP-403/);
  assert.match(report,/poster: IMG-001 \(x2\)/);assert.match(report,/Chrome\/WebView: 132.0.1/);
  assert.match(report,/API DNS, images HTTP-404/);assert.match(report,/movies: received 20, selected 18, mounted 18, with layout 18/);assert.doesNotMatch(report,/Samsung|private|secret/);
  assert.equal(errorCode({code:'__proto__'}),'CAT-UNKNOWN');
});
