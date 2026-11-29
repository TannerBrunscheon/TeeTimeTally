import { apiFetch } from '@/lib/api';
import type { Course, CreateCourseRequest, CreateCourseResponse, SearchCoursesRequest } from '@/models';

export function searchCourses(params: SearchCoursesRequest = {}): Promise<Course[]> {
  const qs = new URLSearchParams();
  if (params.search) qs.set('search', params.search);
  if (params.limit !== undefined) qs.set('limit', String(params.limit));
  if (params.offset !== undefined) qs.set('offset', String(params.offset));
  const query = qs.toString();
  return apiFetch<Course[]>(`/api/courses${query ? `?${query}` : ''}`);
}

export function getCourseById(courseId: string): Promise<Course> {
  return apiFetch<Course>(`/api/courses/${courseId}`);
}

export function createCourse(payload: CreateCourseRequest): Promise<CreateCourseResponse> {
  return apiFetch<CreateCourseResponse>('/api/courses', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function deleteCourse(courseId: string): Promise<void> {
  return apiFetch<void>(`/api/courses/${courseId}`, { method: 'DELETE' });
}
