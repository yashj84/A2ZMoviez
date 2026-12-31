import {nativeAndroid, android} from "../services/android";
import { Link, useNavigate, useLocation } from "react-router-dom";
import "../css/navbar.css";

import { genres } from "../services/genres";

export default function NavBar({ onGenreChange, onTypeChange, selectedGenre, selectedType, resetHome }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const home = pathname === "/";
  function browse(type) {
    resetHome();
    onTypeChange(type);
    navigate("/");
  }
  return (
    <header className="navbar">
      <Link className="brand" to="/" onClick={() => { resetHome(); onTypeChange("multi"); }} aria-label="A2ZMoviez home">
        <span className="brand-mark" aria-hidden="true">▶</span><span>A2Z<span className="brand-accent">Moviez</span></span>
      </Link>
      <nav className="navbar-links" aria-label="Main navigation">
        <button className={home && selectedType === "multi" && !selectedGenre ? "nav-btn active-type" : "nav-btn"} onClick={() => browse("multi")}>Discover</button>
        <button className={home && selectedType === "movie" && !selectedGenre ? "nav-btn active-type" : "nav-btn"} onClick={() => browse("movie")}>Movies</button>
        <button className={home && selectedType === "tv" && !selectedGenre ? "nav-btn active-type" : "nav-btn"} onClick={() => browse("tv")}>TV Shows</button>
        <button className={pathname === "/bollywood" ? "nav-btn active-type" : "nav-btn"} onClick={() => navigate("/bollywood")}>Bollywood</button>
        <button className={pathname === "/favorites" ? "nav-btn active-type" : "nav-btn"} onClick={() => navigate("/favorites")}>My List</button>
      <button className={pathname === "/diagnostics" ? "nav-btn active-type" : "nav-btn"} onClick={()=>navigate("/diagnostics")}>Diagnostics</button>
      {nativeAndroid && <button className="nav-btn" onClick={()=>android.checkUpdates().catch(()=>window.alert("Could not check for updates."))}>Updates</button>}
      </nav>
      <div className="nav-actions">
        <select className="genre-dropdown" aria-label="Browse movie genre" value={home ? selectedGenre : ""} onChange={e => { onGenreChange(e.target.value); onTypeChange(e.target.value ? "movie" : "multi"); navigate("/"); }}>
          <option value="">Genres</option>
          {genres.map(([id,name]) => <option key={id} value={id}>{name}</option>)}
        </select>
        <button className="random-nav" onClick={() => navigate(`/random?refresh=${Date.now()}`)}><span aria-hidden="true">⤨</span> Surprise me</button>
      </div>
    </header>
  );
}

