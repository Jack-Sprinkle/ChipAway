import { NextResponse } from "next/server";

const API_BASE_URL = "https://api.golfcourseapi.com/v1";
const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export function courseApiResponse(body: unknown, status = 200) {
    return NextResponse.json(body, { status, headers: NO_STORE_HEADERS });
}

export function courseApiErrorResponse(message: string, status: number) {
    return courseApiResponse({ error: message }, status);
}

export function fetchCourseProvider(path: string, apiKey: string): Promise<Response> {
    return fetch(`${API_BASE_URL}${path}`, {
        headers: { Authorization: `Bearer ${apiKey}` },
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
    });
}
