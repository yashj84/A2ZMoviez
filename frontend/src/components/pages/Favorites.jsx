import "../../css/Favorites.css";
import { useMovieContex } from "../../context/MovieContext";
import MovieCard from "../MovieCard";
import TVCard from "../TVCard";
import { Link } from "react-router-dom";
export default function Favorites() {
    const { favorites } = useMovieContex();
    return <section className="favorites">
        <div className="section-header"><h1>My List</h1><span>{favorites.length} saved titles</span></div>
        {favorites.length ? <div className="movie-grid">{favorites.map(item=>item.media_type==="tv"?<TVCard key={`tv-${item.id}`} tv={item}/>:<MovieCard key={`movie-${item.id}`} movie={item}/>)}</div> :
        <div className="empty-state"><span className="empty-icon">＋</span><h2>Your list is empty</h2><p>Save movies and shows you want to watch later.</p><Link className="hero-watch-btn" to="/">Explore titles</Link></div>}
    </section>;
}
