import {memo,useState} from "react";
import { Link } from "react-router-dom";
import { useMovieContex } from "../context/MovieContext";
import "../css/MovieCard.css";
import {recordDiagnostic} from "../services/catalogDiagnostics";
import "../css/Diagnostics.css";
function Poster({path,title}){
    const [attempt,setAttempt]=useState(0);
    if(!path||attempt===2)return <span className="poster-placeholder"><span>{title}{attempt===2&&<small className="poster-error-code">IMG-001</small>}</span></span>;
    return <img key={attempt} src={`https://image.tmdb.org/t/p/${attempt===0?"w500":"w342"}${path}`} srcSet={attempt===0?`https://image.tmdb.org/t/p/w342${path} 342w, https://image.tmdb.org/t/p/w500${path} 500w`:undefined} sizes="(max-width:459px) 45vw, 180px" loading="lazy" decoding="async" alt="" onError={()=>{if(attempt===0)setAttempt(1);else{recordDiagnostic("IMG-001","poster");setAttempt(2);}}}/>;
}
function MediaCard({ item, type }) {
    const { isFavorites, addToFavorites, removeFavorites } = useMovieContex();
    const favorite = isFavorites(item.id);
    const title = item.title || item.name || "Untitled";
    const year = (item.release_date || item.first_air_date)?.slice(0,4);
    return (
        <article className="Movie-card">
            <Link className="card-link tv-focusable" state={{item,returnTo:window.location.pathname+window.location.search}} to={`/${type}/${item.id}`} aria-label={`Open ${title}`}>
                <div className="movie-poster">
                    <Poster key={item.poster_path||"none"} path={item.poster_path} title={title}/>
                    <span className="card-play" aria-hidden="true">▶</span>
                    {item.vote_average>0 && <span className="card-rating">★ {Number(item.vote_average).toFixed(1)}</span>}
                </div>
                <div className="movie-info"><h3 title={title}>{title}</h3><p>{year || "—"} <span>·</span> {type==="tv"?"TV show":"Movie"}</p></div>
            </Link>
            <button type="button" aria-label={favorite?`Remove ${title} from My List`:`Save ${title} to My List`} aria-pressed={favorite} className={`favorite-btn ${favorite?"active":""}`} onClick={()=>favorite?removeFavorites(item.id):addToFavorites({...item,media_type:type})}>{favorite?"✓":"+"}</button>
        </article>
    );
}

export default memo(MediaCard);

