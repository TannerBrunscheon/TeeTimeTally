export interface Golfer {
  id: string;
  auth0UserId: string | null;
  fullName: string;
  email: string;
  isSystemAdmin: boolean;
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
  deletedAt: string | null;
}

export interface MyGolferProfile extends Golfer {
  auth0UserId: string;
  memberGroupIds: string[];
  scorerGroupIds: string[];
}

export interface AdminGolferItem extends Omit<Golfer, 'email'> {
  email: string | null;
  groupCount: number;
  scorerGroupCount: number;
}

export interface SearchGolfersRequest {
  search?: string;
  email?: string;
  limit?: number;
  offset?: number;
}

export interface CreateGolferRequest {
  fullName: string;
  email: string;
  auth0UserId?: string | null;
}
