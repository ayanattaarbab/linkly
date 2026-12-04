import { getServerSession } from "next-auth";
import { authConfig } from "./config";

export const authOptions = authConfig;

export async function auth() {
  return getServerSession(authOptions);
}
