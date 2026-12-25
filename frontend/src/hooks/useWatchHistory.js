import { useMemo, useSyncExternalStore } from "react";
import { snapshot, subscribeHistory, parseHistory } from "../services/watchHistory";
export default function useWatchHistory() {
    const raw=useSyncExternalStore(subscribeHistory,snapshot,()=>"[]");
    return useMemo(()=>parseHistory(raw),[raw]);
}
