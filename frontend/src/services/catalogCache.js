// Only catalog metadata is cached in memory. Never cache streams or iframe responses.
const entries = new Map();
export function cachedJSON(url) {
    const hit = entries.get(url);
    if (hit && Date.now() < hit.expires) return hit.promise;
    const entry = {expires: Date.now() + 5*60*1000};
    entry.promise = fetch(url).then(response => {
        if (!response.ok) throw new Error("Catalog unavailable");
        return response.json();
    }).then(data => {
        if (!data || data.success === false || (!Array.isArray(data.results) && !data.id && !Array.isArray(data.episodes)))
            throw new Error("Invalid catalog response");
        return data;
    }).catch(error => {
        if (entries.get(url) === entry) entries.delete(url);
        throw error;
    });
    entries.delete(url);
    entries.set(url, entry);
    if (entries.size > 48) entries.delete(entries.keys().next().value);
    return entry.promise;
}
