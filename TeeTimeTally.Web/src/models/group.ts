import type { components } from './generated/api-schema';

type Schemas = components['schemas'];

export type GroupFinancialConfiguration = Schemas['GroupFinancialConfigurationResponse'];
export type GroupMember = Schemas['ListGroupMembersResponse'];
export type Group = Schemas['GroupResponse'];
export type CreateGroupFinancialConfigurationInputDTO = Schemas['CreateGroupFinancialConfigurationInputDTO'];
export type CreateGroupRequest = Schemas['CreateGroupRequest'];
export type UpdateGroupRequest = Omit<Schemas['UpdateGroupRequest'], 'groupId'>;
export type AddGolfersToGroupResponse = Schemas['AddGolfersToGroupResponse'];
export type RemoveGolfersFromGroupResponse = Schemas['RemoveGolfersFromGroupResponse'];
export type SetGroupMemberScorerStatusResponse = Schemas['SetGroupMemberScorerStatusResponse'];
