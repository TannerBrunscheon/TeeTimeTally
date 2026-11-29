export interface CourseSummary {
  id: string;
  name: string;
}

export interface Course {
  id: string;
  name: string;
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

export interface CreateCourseResponse {
  id: string;
  name: string;
  cthHoleNumber: number;
  createdAt: string;
  updatedAt: string;
}
