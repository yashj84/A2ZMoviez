import test from "node:test";
import assert from "node:assert/strict";
import {providers, resolveProvider} from "../src/services/providers.js";

test("only the four retained providers supply movie and TV frames",()=>{
    assert.deepEqual(Object.keys(providers),["Cinezo","Cinesrc","FlaxMovies","vidzee"]);
    for (const [key,p] of Object.entries(providers)) {
        assert.equal(resolveProvider(key),key);
        assert.equal(new URL(p.movie(42)).origin,new URL(p.tv(42,1,2)).origin);
    }
});
test("old preferences use valid watch history or the first available provider",()=>{
    for(const key of ["vidsrc","vidfast","vidspark","vidlink","vidly","vaplayer","vidbolt",null,"toString","__proto__",["vidzee"],undefined]){
        assert.equal(resolveProvider(key),"Cinezo");
        assert.equal(resolveProvider(key,"vidzee"),"vidzee");
    }
    assert.equal(resolveProvider("FlaxMovies","Cinesrc"),"FlaxMovies");
});
