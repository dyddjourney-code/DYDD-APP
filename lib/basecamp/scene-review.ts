import { headers } from "next/headers";
import { isSandbox2SceneHost } from "./scene-host";
export { isSandbox2SceneHost } from "./scene-host";

export async function sandbox2SceneReviewEnabled() {
  return isSandbox2SceneHost((await headers()).get("host") ?? "");
}
