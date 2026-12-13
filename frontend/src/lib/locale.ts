export function getLocale() {
  return localStorage.getItem("locale") ?? "en";
}

export function setLocale(locale) {
  if (locale == "en" || locale == "tl") {
    localStorage.setItem("locale", locale);
  } else {
    localStorage.setItem("locale", "en");
  }
}
