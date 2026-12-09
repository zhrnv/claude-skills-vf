// Stop 0: checks a client.config.json before any project is created.
// Usage: node check-config.mjs <client.config.json> [--manifest=<manifest.json>]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const PROJECT_TYPES = ["site-completo", "mini-site", "microsite"];
export const LANGUAGE_MODES = ["google-translate", "bo"];
// src/clients/colors.scss: 4 families with 8 shades each
export const COLOR_FAMILIES = ["primary", "secondary", "tertiary", "accent"];
export const COLOR_SHADES = ["100", "200", "300", "400", "500", "600", "700", "800"];
const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
// site.webmanifest short_name: longer labels get cut under the home-screen icon
const SHORT_NAME_MAX_LENGTH = 12;
const OPTIONAL_URL_LINKS = ["figma", "backoffice"];

export const DEFAULT_MANIFEST_PATH = path.join(path.dirname(fileURLToPath(import.meta.url)), "manifest.json");

const isFilled = (value) => value !== undefined && value !== null && String(value).trim() !== "";

export function checkConfig(config, manifest) {
  const errors = [];
  const warnings = [];
  const requireField = (value, field) => {
    if (!isFilled(value)) errors.push(`${field} is required`);
  };
  const requireUrl = (value, field) => {
    requireField(value, field);
    if (isFilled(value) && !URL.canParse(value)) errors.push(`${field} is not a valid URL`);
  };
  const { project = {}, scope = {}, links = {}, identity = {} } = config;

  requireField(project.name, "project.name");
  requireField(project.shortName, "project.shortName");
  if (project.shortName?.length > SHORT_NAME_MAX_LENGTH) {
    errors.push(`project.shortName has ${project.shortName.length} characters, max ${SHORT_NAME_MAX_LENGTH}`);
  }
  if (!PROJECT_TYPES.includes(project.type)) errors.push(`project.type must be one of: ${PROJECT_TYPES.join(", ")}`);
  requireField(project.userAgent, "project.userAgent");
  if (isFilled(project.derivesFrom)) {
    warnings.push("project.derivesFrom: deriving from a sibling client is not built yet, the project starts from the base");
  }

  if (!Array.isArray(scope.sections)) {
    errors.push("scope.sections is required (use [] for a site with no sections)");
  } else {
    const unknownSections = scope.sections.filter((name) => !manifest.sections[name]);
    if (unknownSections.length) {
      errors.push(`scope.sections: unknown ${unknownSections.join(", ")} (known: ${Object.keys(manifest.sections).join(", ")})`);
    }
  }
  if (scope.moduleCodes !== undefined && !Array.isArray(scope.moduleCodes)) errors.push("scope.moduleCodes must be a list");

  const languages = scope.languages ?? {};
  if (!LANGUAGE_MODES.includes(languages.mode)) errors.push(`scope.languages.mode must be one of: ${LANGUAGE_MODES.join(", ")}`);
  requireField(languages.default, "scope.languages.default");
  // "pt,en" here is the list typed in the wrong field
  const hasManyDefaults = /[\s,;]/.test(String(languages.default ?? "").trim());
  if (hasManyDefaults) {
    errors.push("scope.languages.default holds one language only (e.g. pt): the others go in scope.languages.list");
  } else if (!Array.isArray(languages.list) || !languages.list.includes(languages.default)) {
    errors.push("scope.languages.list must include scope.languages.default");
  } else if (languages.mode === "google-translate" && languages.list.length > 1) {
    // Google Translate translates in the browser: the site itself only serves the default language
    errors.push("scope.languages.list: with google-translate it holds only the default language");
  }

  const api = links.api ?? {};
  requireUrl(api.url, "links.api.url");
  if (api.isTemporary) warnings.push("links.api is temporary: swap it for the client's own API before production");
  requireUrl(links.preproduction, "links.preproduction");
  for (const link of OPTIONAL_URL_LINKS) {
    if (isFilled(links[link]) && !URL.canParse(links[link])) errors.push(`links.${link} is not a valid URL`);
  }

  const colors = identity.colors ?? {};
  for (const family of COLOR_FAMILIES) {
    const shades = colors[family] ?? {};
    const missingShades = COLOR_SHADES.filter((shade) => !isFilled(shades[shade]));
    if (missingShades.length) {
      errors.push(`identity.colors.${family}: missing ${missingShades.join(", ")}`);
      continue;
    }
    const invalidShades = COLOR_SHADES.filter((shade) => !HEX_COLOR.test(shades[shade]));
    if (invalidShades.length) {
      const invalidValues = invalidShades.map((shade) => `${shade} "${shades[shade]}"`).join(", ");
      errors.push(`identity.colors.${family}: ${invalidValues} must be # followed by 6 hex digits`);
      continue;
    }
    const shadesByHex = Object.groupBy(COLOR_SHADES, (shade) => shades[shade].toLowerCase());
    const repeatedHexes = Object.entries(shadesByHex).filter(([, sameShades]) => sameShades.length > 1);
    for (const [hex, sameShades] of repeatedHexes) {
      warnings.push(`identity.colors.${family}: ${sameShades.join(" and ")} share ${hex}, confirm with the designer`);
    }
  }

  return { errors, warnings };
}

export function checkConfigFile(configPath, manifestPath = DEFAULT_MANIFEST_PATH) {
  const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  return { config, ...checkConfig(config, manifest) };
}

export function printResult(errors, warnings) {
  for (const error of errors) console.log(`error   ${error}`);
  for (const warning of warnings) console.log(`warning ${warning}`);
  console.log(errors.length ? `${errors.length} error(s): fix the config first` : "config ok");
}

const isRunDirectly = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isRunDirectly) {
  const args = process.argv.slice(2);
  const [configPath] = args.filter((arg) => !arg.startsWith("--"));
  const manifestPath = args.find((arg) => arg.startsWith("--manifest="))?.slice("--manifest=".length);
  if (!configPath) {
    console.error("Usage: node check-config.mjs <client.config.json> [--manifest=<manifest.json>]");
    process.exit(1);
  }
  const { errors, warnings } = checkConfigFile(configPath, manifestPath);
  printResult(errors, warnings);
  process.exitCode = errors.length ? 1 : 0;
}
