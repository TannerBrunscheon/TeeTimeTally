export interface MyGolferProfile {
  id: string;
  auth0UserId: string;
  fullName: string;
  email: string;
  isSystemAdmin: boolean;
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
  deletedAt: string | null;
  memberGroupIds: string[];
  scorerGroupIds: string[];
}
