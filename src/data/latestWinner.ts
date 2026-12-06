import { BUILD_TIME } from "../site";
import { warsawNow } from "./schedule";
import { buildMonths } from "./winners";

/** Last month with a winner. Fixed at build time, like the rating page's winners, so the prerendered page and the live one agree. */
export const LATEST_WINNER_MONTH = [...buildMonths(warsawNow(new Date(BUILD_TIME)))].reverse().find((month) => month.winner);
