import type { components } from './generated/api-schema';

type Schemas = components['schemas'];

export type Golfer = Schemas['GetGolferByIdResponse'];
export type MyGolferProfile = Schemas['GetMyGolferProfileResponse'];
export type AdminGolferItem = Schemas['AdminGolferItemResponse'];
export type CreateGolferRequest = Omit<Schemas['CreateGolferRequest'], 'auth0UserId'> & {
  auth0UserId?: string | null;
};

export interface SearchGolfersRequest {
  search?: string;
  email?: string;
  limit?: number;
  offset?: number;
}
