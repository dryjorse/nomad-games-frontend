/* eslint-disable */
/* tslint:disable */
// @ts-nocheck
/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */

export interface IRegisterDTO {
  /** @format email */
  email: string;
  /**
   * @minLength 8
   * @maxLength 128
   * @pattern ^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).+$
   */
  password: string;
  /** @minLength 3 */
  username: string;
}

export interface IUserDTO {
  id: string;
  email: string;
  password: string;
  username: string;
  ava: string | null;
  wins: number;
  /** @format date-time */
  createdAt: string;
}

export interface IRegisterResponseDTO {
  tokens: {
    accessToken: string;
    refreshToken: string;
  };
  user: IUserDTO;
}

export interface ILoginUserDTO {
  username: string;
  /** @minLength 6 */
  password: string;
}

export interface ILoginResponseDTO {
  tokens: {
    accessToken: string;
    refreshToken: string;
  };
  user: IUserDTO;
}

export interface IRefreshDTO {
  refreshToken: string;
}

export interface IForgotPasswordDTO {
  /** @format email */
  email: string;
}

export interface IResetPasswordDTO {
  token: string;
  /** @minLength 6 */
  password: string;
}

export interface IGameDTO {
  status: "WAITING" | "ACTIVE" | "FINISHED";
  visibility: "PUBLIC" | "PRIVATE";
  firstPlayerRole: "BLACK" | "WHITE";
  currentTurn: "BLACK" | "WHITE";
  id: string;
  board: number[];
  firstAce: number | null;
  secondAce: number | null;
  firstPlayerScore: number;
  secondPlayerScore: number;
  winnerId: string | null;
  firstPlayerDrawRequest: boolean;
  secondPlayerDrawRequest: boolean;
  /** @format date-time */
  createdAt: string;
  /** @format date-time */
  updatedAt: string;
  firstPlayerId: string;
  secondPlayerId: string | null;
}

export interface IJoinQueueResponseDTO {
  status: "waiting" | "found";
  game: IGameDTO | null;
}

export interface IOpenGameOwnerDTO {
  username: string;
}

export interface IOpenGameItemDTO {
  id: string;
  firstPlayer: IOpenGameOwnerDTO;
}

export interface IGamesResponseDTO {
  count: number;
  results: IOpenGameItemDTO[];
}

export interface IRoomPlayerDTO {
  id: string;
  username: string;
  ava: string | null;
}

export interface IGameRoomDTO {
  id: string;
  status: "WAITING" | "ACTIVE" | "FINISHED";
  visibility: "PUBLIC" | "PRIVATE";
  firstPlayerRole: "BLACK" | "WHITE";
  firstPlayerId: string;
  secondPlayerId: string | null;
  firstPlayer: IRoomPlayerDTO;
  secondPlayer: IRoomPlayerDTO | null;
}

export interface IJoinGameResponseDTO {
  status: "WAITING" | "ACTIVE" | "FINISHED";
  visibility: "PUBLIC" | "PRIVATE";
  firstPlayerRole: "BLACK" | "WHITE";
  currentTurn: "BLACK" | "WHITE";
  id: string;
  board: number[];
  firstAce: number | null;
  secondAce: number | null;
  firstPlayerScore: number;
  secondPlayerScore: number;
  winnerId: string | null;
  firstPlayerDrawRequest: boolean;
  secondPlayerDrawRequest: boolean;
  /** @format date-time */
  createdAt: string;
  /** @format date-time */
  updatedAt: string;
  firstPlayerId: string;
  secondPlayerId: string | null;
  secondPlayer: IUserDTO;
}

export interface IOpenGameDTO {
  visibility?: "PUBLIC" | "PRIVATE";
  role?: "BLACK" | "WHITE";
}

export interface IEditGameDTO {
  visibility?: "PUBLIC" | "PRIVATE";
  role?: "BLACK" | "WHITE";
}

export interface IMoveDTO {
  /**
   * @min 1
   * @max 9
   */
  cell: number;
}

export interface IRespondDrawDTO {
  accept: boolean;
}

export interface IUserForAuthorizedDTO {
  id: string;
  email: string;
  password: string;
  username: string;
  ava: string | null;
  wins: number;
  /** @format date-time */
  createdAt: string;
  isFriend: boolean;
}

export interface IMyGamesResponseDTO {
  count: number;
  results: {
    id: string;
    winnerId: string | null;
    rival: IUserForAuthorizedDTO;
  }[];
}

export interface INotificationDTO {
  type: "GAME_INVITATION" | "FRIEND_REQUEST" | "FRIEND_REQUEST_ACCEPTED";
  userId: string;
  gameId: string | null;
  id: string;
  isRead: boolean;
  relatedUserId: string;
  /** @format date-time */
  createdAt: string;
}

export interface IGetNotificationsResponseDTO {
  count: number;
  notifications: INotificationDTO[];
}

export interface IReadNotificationsDTO {
  notifications: string[];
}

export interface IGetFriendsResponseDTO {
  count: number;
  results: IUserDTO[];
}

export interface INotificationWithRelatedUserDTO {
  type: "GAME_INVITATION" | "FRIEND_REQUEST" | "FRIEND_REQUEST_ACCEPTED";
  userId: string;
  gameId: string | null;
  id: string;
  isRead: boolean;
  relatedUserId: string;
  /** @format date-time */
  createdAt: string;
  relatedUser: {
    username: string;
  };
}

export interface IFriendshipDTO {
  id: string;
  userId: string;
  friendId: string;
  /** @format date-time */
  createdAt: string;
}

export interface IUpdateProfileDTO {
  username?: string;
  /** @format email */
  email?: string;
  avatar?: string;
  currentPassword?: string;
  /** @minLength 6 */
  newPassword?: string;
}

export interface IChangeAvatarResponseDTO {
  username: string;
  id: string;
  ava: string | null;
}

export interface IDeleteProfileResponseDTO {
  success: boolean;
}

export interface IUserRatingResponseDTO {
  count: number;
  results: IUserForAuthorizedDTO[];
}
