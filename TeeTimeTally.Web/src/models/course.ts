export interface CourseSummary {
  id: string;
  name: string;
}

export interface Course extends CourseSummary {
  cthHoleNumber: number;
  createdAt: string;
  updatedAt: string;
  isDeleted?: boolean;
  deletedAt?: string | null;
}

export interface SearchCoursesRequest {
  search?: string;
  limit?: number;
  offset?: number;
}

export interface CreateCourseRequest {
  name: string;
  cthHoleNumber: number;
}

export type CreateCourseResponse = Course;
