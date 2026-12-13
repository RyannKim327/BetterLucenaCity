import { getLocale } from "./locale";

export default function str(_str: string) {
  return (
    strings[getLocale()][_str.toLowerCase()] ??
    strings.default[_str.toLowerCase()] ??
    ""
  );
}

const strings = {
  en: {
    welcome: "Welcome to",
  },
  tl: {
    welcome: "Maligayang pagdating sa",
  },
  default: {
    glance: "First Glance",
    locality: "Lucena City",
    province: "Quezon Province",
    hero_tag:
      "Find city services, track public spending, and stay informed all in one citizen-first portal for Lucena City.",
  },
};
