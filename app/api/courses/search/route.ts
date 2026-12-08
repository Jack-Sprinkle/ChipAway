import { parseCourseSearchResponse } from "@/lib/course-data";
import { courseApiErrorResponse, courseApiResponse, fetchCourseProvider } from "../_lib";

export async function POST(request: Request) {
    const apiKey = process.env.GOLFCOURSE_API_KEY;
    if (!apiKey) {
        return courseApiErrorResponse("Course data can't be fetched right now.", 503);
    }

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return courseApiErrorResponse("Enter a course name to search.", 400);
    }

    if (
        typeof body !== "object" ||
        body === null ||
        !("query" in body) ||
        typeof body.query !== "string" ||
        body.query.trim().length < 2 ||
        body.query.trim().length > 100
    ) {
        return courseApiErrorResponse("Enter a course name between 2 and 100 characters.", 400);
    }

    try {
        const response = await fetchCourseProvider(`/search?search_query=${encodeURIComponent(body.query.trim())}`, apiKey);

        if (!response.ok) {
            const status = response.status === 429 ? 503 : 502;
            return courseApiErrorResponse("Course data can't be fetched right now.", status);
        }

        const courses = parseCourseSearchResponse(await response.json());
        if (!courses) {
            return courseApiErrorResponse("Course data can't be fetched right now.", 502);
        }

        return courseApiResponse({ courses });
    } catch {
        return courseApiErrorResponse("Course data can't be fetched right now.", 502);
    }
}
