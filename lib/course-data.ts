export interface CourseLocation {
    address?: string;
    city?: string;
    state?: string;
    country?: string;
    latitude?: number;
    longitude?: number;
}

export interface CourseSearchResult {
    id: string;
    clubName: string;
    courseName: string;
    location?: CourseLocation;
}

export interface CourseHoleData {
    holeNumber: number;
    par?: number;
    yardage?: number;
    handicap?: number;
}

export interface CourseTee {
    group: "male" | "female";
    teeName: string;
    courseRating?: number;
    slopeRating?: number;
    totalYards?: number;
    numberOfHoles: number;
    parTotal?: number;
    holes: CourseHoleData[];
}

export interface CourseDetails extends CourseSearchResult {
    tees: CourseTee[];
}

export function getCourseDisplayName(course: CourseSearchResult): string {
    return course.clubName === course.courseName
        ? course.courseName
        : `${course.clubName} - ${course.courseName}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isCourseId(value: unknown): value is string {
    return typeof value === "string" && /^[0-9abcdefghjkmnpqrstvwxyz]{8}$/i.test(value);
}

function isOptionalString(record: Record<string, unknown>, key: string): boolean {
    return record[key] === undefined || typeof record[key] === "string";
}

function isOptionalNumber(
    record: Record<string, unknown>,
    key: string,
    isValid: (value: number) => boolean,
): boolean {
    return record[key] === undefined || (typeof record[key] === "number" && Number.isFinite(record[key]) && isValid(record[key]));
}

function parseLocation(value: unknown): CourseLocation | undefined | null {
    if (value === undefined) return undefined;
    if (!isRecord(value)) return null;

    if (
        !isOptionalString(value, "address") ||
        !isOptionalString(value, "city") ||
        !isOptionalString(value, "state") ||
        !isOptionalString(value, "country") ||
        !isOptionalNumber(value, "latitude", (number) => number >= -90 && number <= 90) ||
        !isOptionalNumber(value, "longitude", (number) => number >= -180 && number <= 180)
    ) {
        return null;
    }

    return {
        ...(typeof value.address === "string" ? { address: value.address } : {}),
        ...(typeof value.city === "string" ? { city: value.city } : {}),
        ...(typeof value.state === "string" ? { state: value.state } : {}),
        ...(typeof value.country === "string" ? { country: value.country } : {}),
        ...(typeof value.latitude === "number" ? { latitude: value.latitude } : {}),
        ...(typeof value.longitude === "number" ? { longitude: value.longitude } : {}),
    };
}

function parseCourseIdentity(value: unknown): CourseSearchResult | null {
    if (!isRecord(value) || !isCourseId(value.id)) return null;
    if (
        typeof value.club_name !== "string" ||
        !value.club_name.trim() ||
        typeof value.course_name !== "string" ||
        !value.course_name.trim()
    ) {
        return null;
    }

    const location = parseLocation(value.location);
    if (location === null) return null;

    return {
        id: value.id,
        clubName: value.club_name,
        courseName: value.course_name,
        ...(location ? { location } : {}),
    };
}

export function parseCourseSearchResponse(value: unknown): CourseSearchResult[] | null {
    if (!isRecord(value) || !Array.isArray(value.courses)) return null;

    const courses: CourseSearchResult[] = [];
    for (const course of value.courses) {
        const parsedCourse = parseCourseIdentity(course);
        if (!parsedCourse) return null;
        courses.push(parsedCourse);
    }
    return courses;
}

function parseHole(value: unknown, index: number): CourseHoleData | null {
    if (!isRecord(value)) return null;
    if (
        !isOptionalNumber(value, "par", (number) => Number.isInteger(number) && number >= 3 && number <= 6) ||
        !isOptionalNumber(value, "yardage", (number) => Number.isInteger(number) && number > 0) ||
        !isOptionalNumber(value, "handicap", (number) => Number.isInteger(number) && number >= 1 && number <= 18)
    ) {
        return null;
    }

    return {
        holeNumber: index + 1,
        ...(typeof value.par === "number" ? { par: value.par } : {}),
        ...(typeof value.yardage === "number" ? { yardage: value.yardage } : {}),
        ...(typeof value.handicap === "number" ? { handicap: value.handicap } : {}),
    };
}

function parseTee(value: unknown, group: CourseTee["group"]): CourseTee | null {
    if (!isRecord(value) || typeof value.tee_name !== "string" || !value.tee_name.trim()) return null;
    if (
        !isOptionalNumber(value, "course_rating", (number) => number > 0 && number <= 100) ||
        !isOptionalNumber(value, "slope_rating", (number) => Number.isInteger(number) && number > 0 && number <= 200) ||
        !isOptionalNumber(value, "total_yards", (number) => Number.isInteger(number) && number > 0) ||
        !isOptionalNumber(value, "number_of_holes", (number) => Number.isInteger(number) && number > 0 && number <= 18) ||
        !isOptionalNumber(value, "par_total", (number) => Number.isInteger(number) && number > 0 && number <= 100)
    ) {
        return null;
    }

    if (value.holes !== undefined && !Array.isArray(value.holes)) return null;
    const holeValues = value.holes === undefined ? [] : value.holes;
    if (value.number_of_holes === undefined && holeValues.length === 0) return null;

    const holes: CourseHoleData[] = [];
    for (const [index, holeValue] of holeValues.entries()) {
        const hole = parseHole(holeValue, index);
        if (!hole) return null;
        holes.push(hole);
    }
    const numberOfHoles = typeof value.number_of_holes === "number" ? value.number_of_holes : holes.length;

    if (holes.length > numberOfHoles) return null;

    return {
        group,
        teeName: value.tee_name,
        numberOfHoles,
        holes,
        ...(typeof value.course_rating === "number" ? { courseRating: value.course_rating } : {}),
        ...(typeof value.slope_rating === "number" ? { slopeRating: value.slope_rating } : {}),
        ...(typeof value.total_yards === "number" ? { totalYards: value.total_yards } : {}),
        ...(typeof value.par_total === "number" ? { parTotal: value.par_total } : {}),
    };
}

export function parseCourseDetailsResponse(value: unknown): CourseDetails | null {
    const courseData = isRecord(value) && "course" in value ? value.course : value;
    const identity = parseCourseIdentity(courseData);
    if (!identity || !isRecord(courseData) || !isRecord(courseData.tees)) return null;

    const tees: CourseTee[] = [];
    for (const group of ["male", "female"] as const) {
        const groupTees = courseData.tees[group];
        if (groupTees === undefined) continue;
        if (!Array.isArray(groupTees)) return null;

        for (const tee of groupTees) {
            const parsedTee = parseTee(tee, group);
            if (!parsedTee) return null;
            tees.push(parsedTee);
        }
    }

    return { ...identity, tees };
}

export function isCourseSearchResult(value: unknown): value is CourseSearchResult {
    if (!isRecord(value) || !isCourseId(value.id)) return false;
    if (
        typeof value.clubName !== "string" ||
        !value.clubName.trim() ||
        typeof value.courseName !== "string" ||
        !value.courseName.trim()
    ) {
        return false;
    }
    return value.location === undefined || parseLocation(value.location) !== null;
}

function isCourseTee(value: unknown): value is CourseTee {
    if (!isRecord(value)) return false;
    const numberOfHoles = value.numberOfHoles;
    if (
        (value.group !== "male" && value.group !== "female") ||
        typeof value.teeName !== "string" ||
        !value.teeName.trim() ||
        typeof numberOfHoles !== "number" ||
        !Number.isInteger(numberOfHoles) ||
        numberOfHoles < 1 ||
        numberOfHoles > 18 ||
        !Array.isArray(value.holes) ||
        value.holes.length > numberOfHoles ||
        !isOptionalNumber(value, "courseRating", (number) => number > 0 && number <= 100) ||
        !isOptionalNumber(value, "slopeRating", (number) => Number.isInteger(number) && number > 0 && number <= 200) ||
        !isOptionalNumber(value, "totalYards", (number) => Number.isInteger(number) && number > 0) ||
        !isOptionalNumber(value, "parTotal", (number) => Number.isInteger(number) && number > 0 && number <= 100)
    ) {
        return false;
    }

    const holeNumbers = new Set<number>();
    return value.holes.every((hole) => {
        if (
            !isRecord(hole) ||
            typeof hole.holeNumber !== "number" ||
            !Number.isInteger(hole.holeNumber) ||
            hole.holeNumber < 1 ||
            hole.holeNumber > numberOfHoles ||
            !isOptionalNumber(hole, "par", (number) => Number.isInteger(number) && number >= 3 && number <= 6) ||
            !isOptionalNumber(hole, "yardage", (number) => Number.isInteger(number) && number > 0) ||
            !isOptionalNumber(hole, "handicap", (number) => Number.isInteger(number) && number >= 1 && number <= 18) ||
            holeNumbers.has(hole.holeNumber)
        ) {
            return false;
        }

        holeNumbers.add(hole.holeNumber);
        return true;
    });
}

export function isCourseDetails(value: unknown): value is CourseDetails {
    if (!isCourseSearchResult(value) || !isRecord(value) || !Array.isArray(value.tees)) return false;
    return value.tees.every(isCourseTee);
}
