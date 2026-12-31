import { createContext,useState,useContext,useEffect,useRef } from "react";

import {recordDiagnostic} from "../services/catalogDiagnostics";

const MovieContext = createContext()

export const useMovieContex = () => useContext(MovieContext);
export const MovieProvider = ({children})=>{
    const dirty=useRef(false);
    const [favorites, setFavorites] = useState(() => {
    try {const data=JSON.parse(localStorage.getItem("favorites")||"[]");if(!Array.isArray(data)||data.some(x=>!x||typeof x!=="object"))throw new Error();return data;}
    catch {recordDiagnostic("STORAGE-001","favorites");return [];}
});

    useEffect(() => {
    if(!dirty.current)return;
    try {localStorage.setItem("favorites",JSON.stringify(favorites));}
    catch {recordDiagnostic("STORAGE-002","favorites");}
}, [favorites]);

    const addToFavorites = (movie) => {


    if (favorites.some(m => m.id === movie.id)) return;

    const updated = [...favorites, movie];



    dirty.current=true;
    setFavorites(updated);
};

    const removeFavorites = (movieId) => {
    dirty.current=true;
    setFavorites(prev =>
        prev.filter(movie => movie.id !== movieId)
    );
};

    const isFavorites =(movieId) =>{
        return favorites.some(movie => movie.id === movieId)
    }

    const value ={
        favorites,
        addToFavorites,
        removeFavorites,
        isFavorites
    }

    return <MovieContext.Provider value={value}>
        {children}
    </MovieContext.Provider>
}
