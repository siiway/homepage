import { loadAvatarPaths } from "./avatars";
import members from "./members.json";

const subIdentities = new Set(["nt-copy", "l5z12"]);

function load() {
  const avatars = loadAvatarPaths();
  return Object.entries(members).map(([id, member]) => ({
    id,
    name: typeof member === "string" ? member : member.name,
    avatar: avatars[id] || "/favicon.svg",
    motto: typeof member === "string" ? "" : member.motto,
    sub: subIdentities.has(id),
  }));
}

export declare const data: ReturnType<typeof load>;
export default { watch: ["./members.json"], load };
