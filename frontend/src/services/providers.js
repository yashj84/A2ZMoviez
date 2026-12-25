export const providers = {
    Cinezo: {
        name: "Cinezo",

        movie: (id) =>
            `https://player.cinezo.live/embed/movie/${id}?color=7C3AED`,

        tv: (id, season, episode) =>
            `https://player.cinezo.live/embed/tv/${id}/${season}/${episode}?color=7C3AED`
    },

    Cinesrc: {
        name: "Cinesrc",

        movie: (id) =>
            `https://cinesrc.st/embed/movie/${id}?primarycolor=7C3AED`,

        tv: (id, season, episode) =>
            `https://cinesrc.st/embed/tv/${id}?s=${season}&e=${episode}`
    },

    FlaxMovies: {
        name: "FlaxMovies",

        movie: (id) =>
            `https://flaxmovies.xyz/embed/movie/${id}`,

        tv: (id, season, episode) =>
            `https://flaxmovies.xyz/embed/tv/${id}/${season}/${episode}`
    },

    vidzee: {
        name: "VidZee",

        movie: (id) =>
            `https://player.vidzee.wtf/embed/movie/${id}`,

        tv: (id, season, episode) =>
            `https://player.vidzee.wtf/embed/tv/${id}/${season}/${episode}`
    }
};

export function resolveProvider(...choices) {
    return choices.find(key => typeof key === "string" &&
        Object.prototype.hasOwnProperty.call(providers, key)) ?? Object.keys(providers)[0];
}
