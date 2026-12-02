import { useEffect, useState } from "react";

export function useForceKey(dependency: string, key: string) {
    const [up, set] = useState("");
    useEffect(() => {
        setTimeout(() => set(key + Date.now()), 500);
    }, [dependency, key]);
    return up;
}