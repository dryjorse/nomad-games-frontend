import type { ERROR_MESSAGES } from "./constants";

export interface IRequestError {
  response: { data: { code: keyof typeof ERROR_MESSAGES; message: string } };
}
