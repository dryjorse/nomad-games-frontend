import type { ClassValue } from "clsx";
import clsx from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...args: ClassValue[]) => {
  return twMerge(clsx(args));
};

export const configEndpoints = <
  T extends Record<string, string | ((param: string) => string)>,
>(
  root: string,
  endpoints: T = {} as T,
) =>
  Object.fromEntries([
    ...Object.entries(endpoints).map(([key, value]) => [
      key,
      typeof value === "string"
        ? root + value
        : (param: string) => root + value(param),
    ]),
    ["ROOT", root.endsWith("/") ? root.slice(0, -1) : root],
  ]) as T & { ROOT: string };
