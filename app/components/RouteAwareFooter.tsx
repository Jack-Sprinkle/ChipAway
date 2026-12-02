"use client";

import { usePathname } from "next/navigation";
import { Footer } from "./Footer";

export default function RouteAwareFooter() {
    const pathname = usePathname();
    const isScoringPage = /^\/toolkit\/round\/[^/]+\/score\/?$/.test(pathname);

    return isScoringPage ? null : <Footer />;
}
