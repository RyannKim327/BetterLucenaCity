import { getLocale, type Locale } from "./locale";

// NOTE: Keep all static UI text here so translations can be checked in one place.
// NOTE: Keys must be sorted alphabetically, grouped by the comments below.
type Dict = Record<string, string>;

const strings: Record<Locale, Dict> = {
  en: {
    // A
    about: "About",
    about_text:
      "Better Lucena is a community-led portal that makes it easier for Lucenahins to find city information and services. Inspired by BetterGov.ph, we keep it simple, open, and useful.",
    // B
    barangay: "Barangay",
    barangay_desc: "Barangay clearance, certificates, and local assistance.",
    barangays: "Barangays",
    bettergov: "BetterGov.ph",
    brand: "Better Lucena",
    brand_logo_alt: "Better Lucena City logo",
    // C
    change_language: "Change language",
    choose_language: "Choose your language",
    choose_language_desc:
      "Piliin ang iyong wika. You can change this anytime in the header.",
    city_capital: "Capital of Quezon Province",
    city_class: "City class",
    city_class_value: "Highly Urbanized City (1st Class)",
    civil_registration: "Civil Registration",
    civil_registration_desc: "Birth, marriage, and death certificates.",
    close: "Close",
    color_theme: "Color theme",
    contact: "Contact",
    continue: "Continue",
    continue_english: "Continue in English",
    continue_tagalog: "Magpatuloy sa Tagalog",
    // D
    dark: "Dark",
    disclaimer:
      "This is a community-run portal and is not an official government website.",
    // E
    education: "Education & Employment",
    education_desc: "Scholarships, job matching, and employment assistance.",
    emergency: "Emergency hotlines",
    emergency_note: "For emergencies, call the nearest hotline immediately.",
    en_short: "EN",
    english: "English",
    explore_services: "Explore services",
    // F
    footer_copyright: "MIT License.",
    footer_note: "Built by volunteers for Lucenahins.",
    // G
    get_started: "Get started",
    glance: "Lucena at a glance",
    // H
    health: "Health & Social Services",
    health_desc: "Health centers, consultations, and social welfare programs.",
    hero_tag:
      "Find city services, track public information, and stay informed — a citizen-first portal for Lucena City.",
    home: "Home",
    hotline_command_center: "Lucena City Command Center",
    hotline_command_center_number: "0982 334 4532",
    hotline_fire_station: "Lucena City Fire Station",
    hotline_fire_station_number: "0992 301 5524 / 833-2712",
    hotline_police_station: "Lucena City Police Station",
    hotline_police_station_number: "0998 598 5737",
    // I
    // J
    // K
    // L
    language: "Language",
    light: "Light",
    locality: "Lucena City",
    // M
    // N
    // O
    open_menu: "Open menu",
    // P
    population: "Population",
    primary_nav: "Primary",
    primary_services: "Key services",
    prompt_footer: "Better Lucena / BetterLucena.org",
    province: "Quezon Province",
    // Q
    // R
    // S
    services: "Services",
    services_intro: "Information and guides for common city services.",
    source: "Source",
    source_census: "PSA 2020 Census",
    source_psgc: "PSA PSGC",
    system: "System",
    // T
    tagline: "A community portal for Lucenahins",
    tagalog: "Tagalog",
    theme: "Theme",
    tl_short: "TL",
    total_population: "Total Population",
    transparency: "Transparency",
    // U
    // V
    view_all: "View all",
    // W
    welcome: "Welcome to",
    // X
    // Y
    // Z
  },
  tl: {
    // A
    about: "Tungkol",
    about_text:
      "Ang Better Lucena ay isang community-led portal na naglalayong gawing mas madali para sa mga Lucenahin na mahanap ang impormasyon at serbisyo ng lungsod. Inspirado ng BetterGov.ph, ginagawa namin itong simple, bukas, at kapaki-pakinabang.",
    // B
    barangay: "Barangay",
    barangay_desc: "Barangay clearance, mga sertipiko, at lokal na tulong.",
    barangays: "Mga Barangay",
    bettergov: "BetterGov.ph",
    brand: "Better Lucena",
    brand_logo_alt: "Logo ng Lungsod ng Better Lucena",
    // C
    change_language: "Palitan ang wika",
    choose_language: "Piliin ang iyong wika",
    choose_language_desc:
      "Choose your language. Maaari mo itong palitan anumang oras sa header.",
    city_capital: "Kabisera ng Lalawigan ng Quezon",
    city_class: "Uri ng lungsod",
    city_class_value: "Highly Urbanized City (1st Class)",
    civil_registration: "Rehistro Sibil",
    civil_registration_desc:
      "Mga sertipiko ng kapanganakan, kasal, at kamatayan.",
    close: "Isara",
    color_theme: "Tema ng kulay",
    contact: "Makipag-ugnayan",
    continue: "Magpatuloy",
    continue_english: "Continue in English",
    continue_tagalog: "Magpatuloy sa Tagalog",
    // D
    dark: "Madilim",
    disclaimer:
      "Ito ay portal na pinatatakbo ng komunidad at hindi opisyal na website ng pamahalaan.",
    // E
    education: "Edukasyon at Trabaho",
    education_desc: "Mga scholarship, job matching, at tulong sa trabaho.",
    emergency: "Mga emergency hotline",
    emergency_note:
      "Para sa mga emergency, tumawag agad sa pinakamalapit na hotline.",
    en_short: "EN",
    english: "English",
    explore_services: "Tingnan ang mga serbisyo",
    // F
    footer_copyright: "MIT License.",
    footer_note: "Ginawa ng mga boluntaryo para sa mga Lucenahin.",
    // G
    get_started: "Magsimula",
    glance: "Lucena sa isang sulyap",
    // H
    health: "Kalusugan at Serbisyong Panlipunan",
    health_desc: "Mga health center, konsultasyon, at programang panlipunan.",
    hero_tag:
      "Hanapin ang mga serbisyo ng lungsod, subaybayan ang pampublikong impormasyon, at manatiling may alam — isang portal na inuuna ang mamamayan para sa Lungsod ng Lucena.",
    home: "Home",
    hotline_command_center: "Lucena City Command Center",
    hotline_command_center_number: "0982 334 4532",
    hotline_fire_station: "Lucena City Fire Station",
    hotline_fire_station_number: "0992 301 5524 / 833-2712",
    hotline_police_station: "Lucena City Police Station",
    hotline_police_station_number: "0998 598 5737",
    // I
    // J
    // K
    // L
    language: "Wika",
    light: "Maliwanag",
    locality: "Lungsod ng Lucena",
    // M
    // N
    // O
    open_menu: "Buksan ang menu",
    // P
    population: "Populasyon",
    primary_nav: "Pangunahin",
    primary_services: "Pangunahing serbisyo",
    prompt_footer: "Better Lucena / BetterLucena.org",
    province: "Lalawigan ng Quezon",
    // Q
    // R
    // S
    services: "Mga Serbisyo",
    services_intro:
      "Mga impormasyon at gabay para sa mga karaniwang serbisyo ng lungsod.",
    source: "Pinagmulan",
    source_census: "PSA 2020 Census",
    source_psgc: "PSA PSGC",
    system: "System",
    // T
    tagline: "Isang portal ng komunidad para sa mga Lucenahin",
    tagalog: "Tagalog",
    theme: "Tema",
    tl_short: "TL",
    total_population: "Kabuuang Populasyon",
    transparency: "Transparensya",
    // U
    // V
    view_all: "Tingnan lahat",
    // W
    welcome: "Maligayang pagdating sa",
    // X
    // Y
    // Z
  },
};

function lookup(locale: Locale, key: string): string {
  const k = key.toLowerCase();
  return (
    strings[locale][k] ??
    strings.en[k] ??
    k.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase())
  );
}

export default function str(key: string): string {
  return lookup(getLocale(), key);
}

export function strFor(locale: Locale, key: string): string {
  return lookup(locale, key);
}
