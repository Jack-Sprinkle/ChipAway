import { describe, expect, it } from "vitest";
import { parseCourseDetailsResponse, parseCourseSearchResponse } from "./course-data";

describe("parseCourseSearchResponse", () => {
    it("maps course names and location data from search results", () => {
        expect(
            parseCourseSearchResponse({
                courses: [
                    {
                        id: "7k2m9qb4",
                        club_name: "Murray Golf Club",
                        course_name: "Course No. 1",
                        location: {
                            city: "Murray",
                            state: "KY",
                            latitude: 36.6103,
                            longitude: -88.3148,
                        },
                    },
                ],
            }),
        ).toEqual([
            {
                id: "7k2m9qb4",
                clubName: "Murray Golf Club",
                courseName: "Course No. 1",
                location: {
                    city: "Murray",
                    state: "KY",
                    latitude: 36.6103,
                    longitude: -88.3148,
                },
            },
        ]);
    });

    it("rejects malformed or invalid course search data", () => {
        expect(parseCourseSearchResponse({ courses: "not-an-array" })).toBeNull();
        expect(
            parseCourseSearchResponse({
                courses: [{ id: "bad-id", club_name: "Club", course_name: "Course" }],
            }),
        ).toBeNull();
    });
});

describe("parseCourseDetailsResponse", () => {
    it("maps tee metadata and ordered hole par and yardage", () => {
        expect(
            parseCourseDetailsResponse({
                course: {
                    id: "7k2m9qb4",
                    club_name: "Murray Golf Club",
                    course_name: "Course No. 1",
                    tees: {
                        male: [
                            {
                                tee_name: "Blue",
                                course_rating: 73.2,
                                slope_rating: 132,
                                total_yards: 6348,
                                number_of_holes: 18,
                                par_total: 72,
                                holes: [
                                    { par: 4, yardage: 412, handicap: 9 },
                                    { par: 3, yardage: 165, handicap: 17 },
                                ],
                            },
                        ],
                    },
                },
            }),
        ).toEqual({
            id: "7k2m9qb4",
            clubName: "Murray Golf Club",
            courseName: "Course No. 1",
            tees: [
                {
                    group: "male",
                    teeName: "Blue",
                    numberOfHoles: 18,
                    holes: [
                        { holeNumber: 1, par: 4, yardage: 412, handicap: 9 },
                        { holeNumber: 2, par: 3, yardage: 165, handicap: 17 },
                    ],
                    courseRating: 73.2,
                    slopeRating: 132,
                    totalYards: 6348,
                    parTotal: 72,
                },
            ],
        });
    });

    it("rejects malformed tee and hole data", () => {
        expect(
            parseCourseDetailsResponse({
                course: {
                    id: "7k2m9qb4",
                    club_name: "Club",
                    course_name: "Course",
                    tees: { male: [{ tee_name: "Blue", number_of_holes: 18, holes: [{ par: 8 }] }] },
                },
            }),
        ).toBeNull();
    });
});
