import type { components } from './generated/api-schema';

type Schemas = components['schemas'];

export type CourseSummary = Schemas['SearchCoursesResponse'];
export type Course = Schemas['SearchCoursesResponse'];
export type CreateCourseRequest = Schemas['CreateCourseRequest'];
export type CreateCourseResponse = Schemas['CreateCourseResponse'];

export interface SearchCoursesRequest {
  search?: string;
  limit?: number;
  offset?: number;
}
