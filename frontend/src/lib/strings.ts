import { getLocale, type Locale } from "./locale";

// NOTE: Keep all static UI text here so translations can be checked in one place.
// NOTE: Keys must be sorted alphabetically, grouped by the comments below.
type Dict = Record<string, string>;

const strings: Record<Locale, Dict> = {
  en: {
    // A
    about: "About",
    amount_label: "Amount",
    about_text:
      "Better Lucena is a community-led portal that makes it easier for Lucenahins to find city information and services. Inspired by BetterGov.ph, we keep it simple, open, and useful.",
    all: "All",
    // B
    barangay: "Barangay",
    business: "Business",
    barangay_desc: "Barangay clearance, certificates, and local assistance.",
    barangays: "Barangays",
    bettergov: "BetterGov.ph",
    betterlucena:
      "Better Lucena City is part of BetterGov.ph, a community-maintained directory of digital transparency portals from LGUs across the Philippines. As a community-driven platform for our city, we gather and share public information on local projects, ordinances, announcements, and other matters that shape our community. We believe this information should be freely accessible to every Lucenahin, so that students, researchers, and every citizen can use it for research, education, and for understanding how our city is being run.",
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
    non_partisan: "Non Partisan Policy",
    non_partisan_content:
      "Naniniwala kami na ang bawat nag-aambag ay dapat manatiling walang kinikilingan at malaya sa anumang pagkiling sa politika. Nakatutulong ito upang mas madali at patas naming mapatunayan ang katumpakan ng impormasyon, habang iginagalang ang mga pananaw-politikal ng bawat Lucenahin. Nais din ng BetterLucenaCity na ipaalala sa lahat na ang bawat proyekto ay pinopondohan gamit ang buwis ng taumbayan. Hindi natin kailangang pasalamatan ang mga opisyal ng pamahalaan sa pagganap nila sa kanilang tungkulin; ang paglilingkod sa komunidad ay bahagi lamang ng kanilang responsibilidad.",
    // O
    open_menu: "Open menu",
    // P
    population: "Population",
    primary_nav: "Primary",
    primary_services: "Key services",
    prompt_footer: "Better Lucena / BetterLucena.org",
    province: "Quezon Province",
    publish: "How do we publish information?",
    publish_content:
      "We believe that information should be carefully examined before it reaches the public. That is why we take the time to filter and analyze every detail, looking beyond the original source to other related materials to ensure relevance and accuracy. Our data collectors gather information from various public sources, while our data validators check its authenticity and relevance to protect our community from misinformation. By including the sources in everything we publish, we empower even the ordinary Lucenahin to do their own fact-checking and report anything they find misleading or untrue.",
    // Q
    // R
    // S
    service_plural: "services",
    service_singular: "service",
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
    time_label: "Time",
    tl_short: "TL",
    total_population: "Total Population",
    transparency: "Transparency",
    // U
    // V
    view_all: "View all",
    view_steps: "View steps",
    hide_steps: "Hide steps",
    // W
    welcome: "Welcome to",
    why_we_do_this: "Why we do this?",
    why_we_do_this_goal:
      "Our goal is to let the people move past the struggles of unfinished flood controls, traffic congestion and flooding, and crime. We believe every citizen should be well-informed, and that starts with sharing information gathered by everyone: students, professionals, and every ordinary Lucenahin. Instead of turning to unrest, we want to give the people the knowledge they need to understand what is happening in Lucena City.",
    // X
    // Y
    // Z
  },
  tl: {
    // A
    about: "Tungkol",
    amount_label: "Halaga",
    about_text:
      "Ang Better Lucena ay isang community-led portal na naglalayong gawing mas madali para sa mga Lucenahin na mahanap ang impormasyon at serbisyo ng lungsod. Inspirado ng BetterGov.ph, ginagawa namin itong simple, bukas, at kapaki-pakinabang.",
    all: "Lahat",
    // B
    barangay: "Barangay",
    business: "Negosyo",
    barangay_desc: "Barangay clearance, mga sertipiko, at lokal na tulong.",
    barangays: "Mga Barangay",
    bettergov: "BetterGov.ph",
    betterlucena:
      "Ang Better Lucena City ay bahagi ng BetterGov.ph, isang direktoryo ng mga digital transparency portal mula sa mga LGU sa buong Pilipinas na pinapanatili ng komunidad. Bilang isang platapormang pinapagana ng komunidad para sa ating lungsod, nangangalap at nagbabahagi kami ng pampublikong impormasyon tungkol sa mga lokal na proyekto, ordinansa, anunsyo, at iba pang mga bagay na humuhubog sa ating komunidad. Naniniwala kami na ang impormasyong ito ay dapat na malayang ma-access ng bawat Lucenahin, upang magamit ito ng mga mag-aaral, mananaliksik, at bawat mamamayan para sa pananaliksik, edukasyon, at para sa pag-unawa kung paano pinapatakbo ang ating lungsod.",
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
    non_partisan: "Patakarang walang kinikilingang pampolitikal",
    non_partisan_content:
      "We believe that every contributor should remain non-partisan and free from political bias. This helps us validate information more easily and fairly, while respecting the political views of every Lucenahin. BetterLucenaCity also wants to remind everyone that every project is funded by the taxes of the people. We do not need to thank public officials for doing their job; serving the community is simply their responsibility.",
    // O
    open_menu: "Buksan ang menu",
    // P
    population: "Populasyon",
    primary_nav: "Pangunahin",
    primary_services: "Pangunahing serbisyo",
    prompt_footer: "Better Lucena / BetterLucena.org",
    province: "Lalawigan ng Quezon",
    publish: "Paano kami nagsasapubliko ng mga impormasyon?",
    publish_content:
      "Naniniwala kami na ang impormasyon ay dapat na maingat na suriin bago ito makarating sa publiko. Kaya naman naglalaan kami ng oras upang salain at suriin ang bawat detalye, na tumitingin nang higit pa sa orihinal na pinagmulan patungo sa iba pang kaugnay na materyales upang matiyak ang kaugnayan at katumpakan. Ang aming mga tagakolekta ng datos ay nangongolekta ng impormasyon mula sa iba't ibang pampublikong mapagkukunan, habang sinusuri ng aming mga data validator ang pagiging tunay at kaugnayan nito upang protektahan ang aming komunidad mula sa maling impormasyon. Sa pamamagitan ng pagsasama ng mga mapagkukunan sa lahat ng aming inilalathala, binibigyang-kapangyarihan namin kahit ang ordinaryong Lucenahin na gawin ang kanilang sariling pagsusuri ng katotohanan at iulat ang anumang bagay na sa tingin nila ay nakaliligaw o hindi totoo.",
    // Q
    // R
    // S
    service_plural: "mga serbisyo",
    service_singular: "serbisyo",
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
    time_label: "Oras",
    tl_short: "TL",
    total_population: "Kabuuang Populasyon",
    transparency: "Transparensya",
    // U
    // V
    view_all: "Tingnan lahat",
    view_steps: "Tingnan ang mga hakbang",
    hide_steps: "Itago ang mga hakbang",
    // W
    welcome: "Maligayang pagdating sa",
    why_we_do_this: "Bakit namin ito ginagawa?",
    why_we_do_this_goal:
      "Layunin naming tulungan ang mga mamamayan na malampasan ang mga hamon dulot ng mga hindi natapos na proyektong pang-kontrol sa baha, matinding trapiko, pagbaha, at krimen. Naniniwala kami na dapat ay may sapat na kaalaman ang bawat mamamayan, at nagsisimula ito sa pagbabahagi ng impormasyong nalikom ng lahat—mula sa mga mag-aaral at mga propesyonal, hanggang sa bawat karaniwang Lucenahin. Sa halip na mauwi sa kaguluhan, nais naming bigyan ang mga tao ng kaalamang kailangan nila upang maunawaan ang mga pangyayari sa Lungsod ng Lucena.",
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
