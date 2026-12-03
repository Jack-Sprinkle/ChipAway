import { NextResponse } from "next/server";
import { parseCourseSearchResponse } from "@/lib/course-data";

const API_BASE_URL = "https://api.golfcourseapi.com/v1";
const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

function errorResponse(message: string, status: number) {
    return NextResponse.json({ error: message }, { status, headers: NO_STORE_HEADERS });
}

export async function POST(request: Request) {
    const apiKey = process.env.GOLFCOURSE_API_KEY;
    if (!apiKey) {
        return errorResponse("Course data can't be fetched right now.", 503);
    }

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return errorResponse("Enter a course name to search.", 400);
    }

    if (
        typeof body !== "object" ||
        body === null ||
        !("query" in body) ||
        typeof body.query !== "string" ||
        body.query.trim().length < 2 ||
        body.query.trim().length > 100
    ) {
        return errorResponse("Enter a course name between 2 and 100 characters.", 400);
    }

    try {
        const response = await fetch(
            `${API_BASE_URL}/search?search_query=${encodeURIComponent(body.query.trim())}`,
            {
                headers: { Authorization: `Bearer ${apiKey}` },
                cache: "no-store",
                signal: AbortSignal.timeout(8000),
            },
        );

        if (!response.ok) {
            const status = response.status === 429 ? 503 : 502;
            return errorResponse("Course data can't be fetched right now.", status);
        }

        const courses = parseCourseSearchResponse(await response.json());
        if (!courses) {
            return errorResponse("Course data can't be fetched right now.", 502);
        }

        return NextResponse.json({ courses }, { headers: NO_STORE_HEADERS });
    } catch {
        return errorResponse("Course data can't be fetched right now.", 502);
    }
}
