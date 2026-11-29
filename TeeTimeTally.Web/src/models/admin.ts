export interface AdminGolferItem {
  id: string;
  auth0UserId: string | null;
  fullName: string;
  email: string | null;
  isSystemAdmin: boolean;
  isDeleted: boolean;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
  groupCount: number;
  scorerGroupCount: number;
}
