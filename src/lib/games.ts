import type { ImageMetadata } from "astro";
import type { IconName } from "./icons";
import cacIcon from "../assets/img/app-icon.webp";
import cacCover from "../assets/img/keyart.png";
import armyIcon from "../assets/army/icon.png";
import armyCover from "../assets/army/cover.jpg";
import partyIcon from "../assets/roblox/icon.png";
import partyCover from "../assets/roblox/shot1.png";
import rhythmIcon from "../assets/rhythm/icon.png";
import rhythmCover from "../assets/rhythm/cover.jpg";

// Store links for the Cat & Capy games, shared by every page.
export const CAC_STEAM_URL = "https://store.steampowered.com/app/3108140/";
export const CAC_APPSTORE_URL = "https://apps.apple.com/us/app/cat-and-capy/id6754823529";
export const CAC_PLAY_URL = "https://play.google.com/store/apps/details?id=com.MatatoGames.CatAndCapy";

export const ARMY_PLAY_URL = "https://play.google.com/store/apps/details?id=com.MatatoGames.CACArmy";
/** Fill in once the iOS version passes App Store review; the "coming soon" notes then become links. */
export const ARMY_APPSTORE_URL = "";

/** Roblox game (place 128141124566033, by the MatatoGames Roblox account). */
export const PARTY_ROBLOX_URL = "https://www.roblox.com/games/128141124566033";

export type Platform = "ios" | "android" | "desktop" | "any";

export interface GameLink {
  label: string;
  href: string;
  icon: IconName;
  /** device this link suits best; "any" works everywhere */
  platform: Platform;
}

export interface Game {
  id: string;
  name: string;
  /** short genre tag, e.g. "3D platformer" */
  kind: string;
  icon: ImageMetadata;
  cover: ImageMetadata;
  /** CSS object-position for the cover crop */
  coverFocus?: string;
  /** card color behind the cover */
  tint: string;
  links: GameLink[];
  /** small greyed-out notes, e.g. "iOS soon" */
  soon?: { label: string; icon: IconName }[];
  /** show the newsletter signup in the card instead of the link buttons */
  signup?: boolean;
}

export const games: Game[] = [
  {
    id: "rhythm",
    name: "Rhythm Cat & Capy",
    kind: "Rhythm game",
    icon: rhythmIcon,
    cover: rhythmCover,
    coverFocus: "50% 50%",
    tint: "#4a2a8a",
    links: [{ label: "Get news", href: "/newsletter", icon: "music", platform: "any" }],
    soon: [{ label: "Coming soon", icon: "music" }],
    signup: true,
  },
  {
    id: "cac",
    name: "Cat & Capy",
    kind: "3D platformer",
    icon: cacIcon,
    cover: cacCover,
    coverFocus: "60% 40%",
    tint: "#3f8fd6",
    links: [
      { label: "Steam", href: CAC_STEAM_URL, icon: "steam", platform: "desktop" },
      { label: "iOS", href: CAC_APPSTORE_URL, icon: "apple", platform: "ios" },
      { label: "Android", href: CAC_PLAY_URL, icon: "googleplay", platform: "android" },
    ],
  },
  {
    id: "party",
    name: "Cat Party Games",
    kind: "Roblox",
    icon: partyIcon,
    cover: partyCover,
    coverFocus: "15% 0%",
    tint: "#d43f7e",
    links: [{ label: "Roblox", href: PARTY_ROBLOX_URL, icon: "roblox", platform: "any" }],
  },
  {
    id: "army",
    name: "Cat & Capy Army",
    kind: "Cat army runner",
    icon: armyIcon,
    cover: armyCover,
    coverFocus: "50% 50%",
    tint: "#3d9e4f",
    links: [
      { label: "Android", href: ARMY_PLAY_URL, icon: "googleplay", platform: "android" },
      ...(ARMY_APPSTORE_URL ? [{ label: "iOS", href: ARMY_APPSTORE_URL, icon: "apple" as const, platform: "ios" as const }] : []),
    ],
    soon: ARMY_APPSTORE_URL ? [] : [{ label: "iOS soon", icon: "apple" }],
  },
];
