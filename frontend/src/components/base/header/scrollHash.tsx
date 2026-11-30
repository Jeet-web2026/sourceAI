import { useEffect } from "react";
import { useLocation } from "react-router";

export default function ScrollToHash() {
    const { hash, key } = useLocation();

    useEffect(() => {
        if (!hash) return;
        // small delay so the route has rendered and the mobile menu's scroll lock is released
        const t = setTimeout(() => {
            document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" });
        }, 50);
        return () => clearTimeout(t);
    }, [hash, key]);

    return null;
}