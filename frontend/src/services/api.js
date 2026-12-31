const API_KEY = "1f0cc1e0737d83944ea2da497ed762ab";
const BASE_URL = "https://api.themoviedb.org/3";

import {cachedJSON} from "./catalogCache.js";

export async function getPopular(type,page=1) {
    const path=type==="multi" ? "trending/all/day" : type+"/popular";
    const data=await cachedJSON(`${BASE_URL}/${path}?api_key=${API_KEY}&page=${page}${type==="multi"?"":"&include_adult=false"}`,{expect:"results"});
    if(type!=="multi") return data;
    return {...data,results:data.results.filter(item=>!(item.media_type==="tv" && item.original_language==="ja"))};
}

export async function searchMedia(query,page=1){
    const data=await cachedJSON(`${BASE_URL}/search/multi?api_key=${API_KEY}&query=${encodeURIComponent(query.trim())}&page=${page}`,{expect:"results"});
    return {...data,results:data.results.filter(item=>item.media_type!=="person")};
}

export async function showGenreMovies(genreId,page=1){
    const data=await cachedJSON(`${BASE_URL}/discover/movie?with_genres=${genreId}&page=${page}&api_key=${API_KEY}`,{expect:"results"});
    return data.results;
}

export const getTVDetails=id=>cachedJSON(`${BASE_URL}/tv/${id}?api_key=${API_KEY}`);
export const getSeasonDetails=(id,season)=>cachedJSON(`${BASE_URL}/tv/${id}/season/${season}?api_key=${API_KEY}`);
export const getMovieDetails=id=>cachedJSON(`${BASE_URL}/movie/${id}?api_key=${API_KEY}`);

export async function searchSuggestions(query){
    if(!query.trim()) return [];
    const data=await searchMedia(query);
    return data.results.filter(item=>item.title || item.name);
}

export const RandomMedia = async () => {
    const page = Math.floor(Math.random() * 500) + 1;

    const response = await fetch(
        `${BASE_URL}/discover/movie?api_key=${API_KEY}&page=${page}&include_adult=false&vote_average.gte=4&vote_count.gte=100`
    );

    const data = await response.json();

    const randomMovie =
        data.results[Math.floor(Math.random() * data.results.length)];

    return randomMovie;
};


export const getMovieTrailer = async (id) => {
    const response = await fetch(
        `${BASE_URL}/movie/${id}/videos?api_key=${API_KEY}`
    );

    const data = await response.json();

    return data.results.find(
        (video) =>
            video.site === "YouTube" &&
            video.type === "Trailer"
    );
};

export async function getRecommendations(type, id, signal) {
    if (!["movie","tv"].includes(type) || !/^\d+$/.test(String(id))) return [];
    const response=await fetch(`${BASE_URL}/${type}/${id}/recommendations?api_key=${API_KEY}&page=1`,{signal});
    if(!response.ok) throw new Error("Recommendations unavailable");
    const data=await response.json();
    return (Array.isArray(data.results)?data.results:[]).map(item=>({...item,media_type:type}));
}

import {getBollywood} from './bollywood.js';
export const getBollywoodMedia=(type,options)=>getBollywood(BASE_URL,API_KEY,type,options);

