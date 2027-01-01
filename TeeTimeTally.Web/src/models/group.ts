export interface GroupFinancialConfiguration {
  id: string;
  groupId: string;
  buyInAmount: number;
  skinValueFormula: string;
  cthPayoutFormula: string;
  isValidated: boolean;
  createdAt: string;
  validatedAt: string | null;
  isDeleted?: boolean;
  deletedAt?: string | null;
}

export interface GroupMember {
  golferId: string;
  fullName: string;
  email: string;
  isScorer: boolean;
  joinedAt: string;
}

export interface Group {
  id: string;
  name: string;
  defaultCourseId: string | null;
  defaultCourseName: string | null;
  activeFinancialConfiguration: GroupFinancialConfiguration | null;
  createdByGolferId: string | null;
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
  deletedAt: string | null;
}

export interface CreateGroupFinancialConfigurationInputDTO {
  buyInAmount: number;
  skinValueFormula: string;
  cthPayoutFormula: string;
}

export interface CreateGroupRequest {
  name: string;
  defaultCourseId?: string | null;
  optionalInitialFinancials?: CreateGroupFinancialConfigurationInputDTO | null;
}

export interface UpdateGroupRequest {
  name?: string;
  defaultCourseId?: string | null;
  existingActiveFinancialConfigurationId?: string | null;
  newFinancials?: CreateGroupFinancialConfigurationInputDTO;
}

export interface AddGolfersToGroupResponse {
  message: string;
  groupId: string;
  golfersRequestedCount: number;
  golfersSuccessfullyAddedCount: number;
  golfersAlreadyMembers: string[];
}

export interface RemoveGolfersFromGroupResponse {
  message: string;
  groupId: string;
  requestedToRemoveCount: number;
  successfullyRemovedCount: number;
}

export type SetGroupMemberScorerStatusResponse = GroupMember;
