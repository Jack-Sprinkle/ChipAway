import { parseCourseDetailsResponse } from "@/lib/course-data";
import { courseApiErrorResponse, courseApiResponse, fetchCourseProvider } from "../_lib";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    if (!/^[0-9abcdefghjkmnpqrstvwxyz]{8}$/i.test(id)) {
        return courseApiErrorResponse("That course could not be found.", 400);
    }

    const apiKey = process.env.GOLFCOURSE_API_KEY;
    if (!apiKey) {
        return courseApiErrorResponse("Course data can't be fetched right now.", 503);
    }

    try {
        const response = await fetchCourseProvider(`/courses/${encodeURIComponent(id)}`, apiKey);

        if (response.status === 404) {
            return courseApiErrorResponse("That course could not be found.", 404);
        }
        if (!response.ok) {
            const status = response.status === 429 ? 503 : 502;
            return courseApiErrorResponse("Course data can't be fetched right now.", status);
        }

        const course = parseCourseDetailsResponse(await response.json());
        if (!course || course.id.toLowerCase() !== id.toLowerCase()) {
            return courseApiErrorResponse("Course data can't be fetched right now.", 502);
        }

        return courseApiResponse(course);
    } catch {
        return courseApiErrorResponse("Course data can't be fetched right now.", 502);
    }
}
