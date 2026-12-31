import MovieCard from "../MovieCard";
import TVCard from "../TVCard";
import WatchHistory from "../WatchHistory";
import Recommendations from "../Recommendations";
import useTVNavigation from "../../hooks/useTVNavigation";
import { memo, useState, useEffect } from "react";
import { searchMedia, getPopular, showGenreMovies, searchSuggestions } from "../../services/api";
import { useNavigate } from "react-router-dom";
import { genres } from "../../services/genres";
import { useMovieContex } from "../../context/MovieContext";
import "../../css/Home.css";
import {CatalogError,describeError,recordCatalogCount,recordDiagnostic} from "../../services/catalogDiagnostics";
import {CatalogErrorNotice} from "../CatalogDiagnostics";

const HistorySection=memo(WatchHistory);
const SuggestedSection=memo(Recommendations);
const mediaTitle = item => item.title || item.name;
const eligible = item => ["movie", "tv"].includes(item.media_type);
const route = item => `/${item.media_type}/${item.id}`;
export default function Home({ selectedGenre, selectedType = "multi" }) {
    const navigate = useNavigate();
    useTVNavigation();
    const { isFavorites, addToFavorites, removeFavorites } = useMovieContex();
    const [query, setQuery] = useState("");
    const [search, setSearch] = useState("");
    const [suggestions, setSuggestions] = useState([]);
    const [items, setItems] = useState([]);
    const [heroItems, setHeroItems] = useState([]);
    const [heroIndex, setHeroIndex] = useState(0);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retry, setRetry] = useState(0);
    const [paused, setPaused] = useState(false);
    const area=search?"search":selectedGenre?"genre":selectedType==="movie"?"movies":selectedType==="tv"?"shows":"discover";
    const [received,setReceived]=useState(0);

    useEffect(() => {
        let active = true;
        const timer = setTimeout(async () => {
            if (!query.trim() || query.trim() === search) { if (active) setSuggestions([]); return; }
            try {
                const data = await searchSuggestions(query);
                if (active) setSuggestions(data.filter(eligible).slice(0,6));
            } catch { if (active) setSuggestions([]); }
        }, 180);
        return () => { active = false; clearTimeout(timer); };
    }, [query, search]);

    useEffect(() => {
        let active = true;
        async function load() {
            setLoading(true);
            setError("");
            try {
                const data = search ? await searchMedia(search, page) : selectedGenre ? await showGenreMovies(selectedGenre,page) : await getPopular(selectedType,page);
                const results = Array.isArray(data) ? data : data.results;
                if (!Array.isArray(results)) throw new CatalogError("CAT-SCHEMA");
                const today = new Date().toISOString().slice(0,10);
                const list = results.map(item => ({...item, media_type: item.media_type || (selectedGenre ? "movie" : selectedType)}))
                    .filter(eligible)
                    .filter(item => search || item.media_type !== "movie" || (item.release_date && item.release_date <= today));
                if (!active) return;
                setReceived(results.length);
                setItems(list);
                setTotal(Array.isArray(data) ? null : data.total_pages ?? null);
                if (!search && !selectedGenre && page === 1) {
                    setHeroItems(list.filter(item => item.backdrop_path).slice(0,5));
                    setHeroIndex(0);
                } else { setHeroItems([]); setHeroIndex(0); }
            } catch (err) {
                if (active) { setError(describeError(err,area)); setItems([]); setHeroItems([]); }
            } finally { if (active) setLoading(false); }
        }
        load();
        return () => { active = false; };
    }, [search, selectedGenre, selectedType, page, retry, area]);

    useEffect(()=>{
        if(loading||error)return;
        const frame=requestAnimationFrame(()=>{
            const cards=[...document.querySelectorAll("#catalog .movie-grid .Movie-card")];
            const laidOut=cards.filter(card=>card.offsetWidth>0&&card.offsetHeight>0).length;
            recordCatalogCount(area,received,items.length,cards.length,laidOut);
            if(items.length&&(cards.length!==items.length||laidOut!==cards.length))recordDiagnostic("RENDER-002",area);
        });
        return ()=>cancelAnimationFrame(frame);
    },[loading,error,items,received,area]);

    useEffect(() => {
        if (paused || heroItems.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const timer = setInterval(() => { if(!document.hidden && window.scrollY < 640) setHeroIndex(i => (i+1)%heroItems.length); }, 7500);
        return () => clearInterval(timer);
    }, [heroItems, paused]);

    function submit(e) {
        e.preventDefault();
        setSuggestions([]);
        setPage(1);
        setSearch(query.trim());
    }
    function clearSearch() { setQuery(""); setSearch(""); setSuggestions([]); setPage(1); }
    function changePage(next) { setPage(next); document.getElementById("catalog")?.scrollIntoView({behavior:"smooth", block:"start"}); }
    const hero = !loading && !search ? heroItems[heroIndex] : null;
    const favorite = hero && isFavorites(hero.id);
    const heading = search ? `Results for “${search}”` : selectedGenre ? genres.find(([id])=>id===selectedGenre)?.[1] || "Browse" : selectedType === "movie" ? "Popular movies" : selectedType === "tv" ? "Popular TV shows" : "Trending now";

    return (
      <div className="home">
        <div className="browse-toolbar">
          <div><h1>{selectedGenre ? "Browse movies" : selectedType === "movie" ? "Movies" : selectedType === "tv" ? "TV shows" : "Discover"}</h1></div>
          <div className="search-wrapper">
            <form className="search-form" onSubmit={submit}>
              <span className="search-icon" aria-hidden="true">⌕</span>
              <input aria-label="Search movies and TV shows" placeholder="Search movies & TV shows" className="search-input" value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==="Escape")setSuggestions([]);}}/>
              {query && <button className="clear-search" type="button" onClick={clearSearch} aria-label="Clear search">×</button>}
              <button type="submit" className="search-button">Search</button>
            </form>
            {suggestions.length>0 && <div className="suggestions">{suggestions.map(item=><button type="button" className="suggestion" key={item.media_type+item.id} onClick={()=>{setSuggestions([]);navigate(route(item),{state:{item,returnTo:"/"}});}}>
                {item.poster_path && <img src={`https://image.tmdb.org/t/p/w92${item.poster_path}`} alt=""/>}<span><strong>{mediaTitle(item)}</strong><small>{item.media_type==="tv"?"TV show":"Movie"}</small></span>
            </button>)}</div>}
          </div>
        </div>

        {hero && <section className="hero-carousel" onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)} onFocusCapture={()=>setPaused(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setPaused(false);}} aria-label="Featured titles">
          <img className="hero-art" key={hero.id} fetchPriority="high" decoding="async" src={`https://image.tmdb.org/t/p/w1280${hero.backdrop_path}`} srcSet={`https://image.tmdb.org/t/p/w780${hero.backdrop_path} 780w, https://image.tmdb.org/t/p/w1280${hero.backdrop_path} 1280w`} sizes="(max-width:600px) 94vw, 80vw" alt="" />
          <div className="hero-overlay"/>
          <div className="hero-content">
            <div className="hero-label"><span/> Featured {hero.media_type === "tv" ? "series" : "movie"}</div>
            <h2 className="hero-title">{mediaTitle(hero)}</h2>
            <div className="hero-meta"><span className="hero-rating">★ {hero.vote_average ? hero.vote_average.toFixed(1) : "—"}</span><span>{(hero.release_date||hero.first_air_date)?.slice(0,4)}</span><span>{hero.media_type==="tv"?"TV show":"Movie"}</span></div>
            {hero.overview && <p className="hero-description">{hero.overview}</p>}
            <div className="hero-actions">
              <button className="hero-watch-btn tv-focusable" onClick={()=>navigate(route(hero),{state:{item:hero,returnTo:"/"}})}>▶ <span>Watch now</span></button>
              <button className="hero-info-btn tv-focusable" aria-pressed={!!favorite} onClick={()=>favorite?removeFavorites(hero.id):addToFavorites(hero)}>{favorite?"✓ In my list":"+ My list"}</button>
            </div>
          </div>
          {heroItems.length>1 && <div className="hero-nav">
            <button className="hero-arrow tv-focusable" aria-label="Previous feature" onClick={()=>setHeroIndex(i=>(i-1+heroItems.length)%heroItems.length)}>‹</button>
            <div className="hero-dots">{heroItems.map((item,i)=><button key={item.media_type+item.id} aria-label={`Feature ${i+1}: ${mediaTitle(item)}`} aria-pressed={i===heroIndex} className={`hero-dot ${i===heroIndex?"active":""}`} onClick={()=>setHeroIndex(i)}/>)}</div>
            <button className="hero-arrow tv-focusable" aria-label="Next feature" onClick={()=>setHeroIndex(i=>(i+1)%heroItems.length)}>›</button>
          </div>}
        </section>}
        {!search && <HistorySection/>}
        {!search && !selectedGenre && selectedType==="multi" && page===1 && <SuggestedSection/>}
        <section id="catalog" className="catalog">
          <div className="section-header"><h2>{heading}</h2>{!loading && !error && <span>{items.length} titles</span>}</div>
          {loading ? <div className="movie-grid" aria-label="Loading titles" aria-busy="true">{Array.from({length:10},(_,i)=><div className="skeleton-card" key={i}><div/><span/></div>)}</div> :
            error ? <CatalogErrorNotice error={error} onRetry={()=>setRetry(i=>i+1)}/> :
            !items.length ? <div className="empty-state"><h3>No titles found</h3><p>Try a different search or browse another genre.</p>{search && <button className="hero-watch-btn" onClick={clearSearch}>Clear search</button>}</div> :
              <div className="movie-grid">{items.map(item=>item.media_type==="tv"?<TVCard key={`tv-${item.id}`} tv={item}/>:<MovieCard key={`movie-${item.id}`} movie={item}/>)}</div>}
          {!loading && !error && (items.length>0 || page>1) && <div className="pagination">
            <button disabled={page===1} onClick={()=>changePage(page-1)}>‹ Previous</button><span>Page {page}{total ? ` of ${Math.min(total,500)}` : ""}</span><button disabled={items.length===0||page>=Math.min(total||500,500)} onClick={()=>changePage(page+1)}>Next ›</button>
          </div>}
        </section>
      </div>
    );
}

