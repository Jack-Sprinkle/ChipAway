import { NextResponse } from "next/server";
import { parseCourseDetailsResponse } from "@/lib/course-data";

const API_BASE_URL = "https://api.golfcourseapi.com/v1";
const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

function errorResponse(message: string, status: number) {
    return NextResponse.json({ error: message }, { status, headers: NO_STORE_HEADERS });
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    if (!/^[0-9abcdefghjkmnpqrstvwxyz]{8}$/i.test(id)) {
        return errorResponse("That course could not be found.", 400);
    }

    const apiKey = process.env.GOLFCOURSE_API_KEY;
    if (!apiKey) {
        return errorResponse("Course data can't be fetched right now.", 503);
    }

    try {
        const response = await fetch(`${API_BASE_URL}/courses/${encodeURIComponent(id)}`, {
            headers: { Authorization: `Bearer ${apiKey}` },
            cache: "no-store",
            signal: AbortSignal.timeout(8000),
        });

        if (response.status === 404) {
            return errorResponse("That course could not be found.", 404);
        }
        if (!response.ok) {
            const status = response.status === 429 ? 503 : 502;
            return errorResponse("Course data can't be fetched right now.", status);
        }

        const course = parseCourseDetailsResponse(await response.json());
        if (!course || course.id.toLowerCase() !== id.toLowerCase()) {
            return errorResponse("Course data can't be fetched right now.", 502);
        }

        return NextResponse.json(course, { headers: NO_STORE_HEADERS });
    } catch {
        return errorResponse("Course data can't be fetched right now.", 502);
    }
}
