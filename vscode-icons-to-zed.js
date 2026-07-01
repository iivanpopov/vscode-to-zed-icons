import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const ZED_SCHEMA_URL = "https://zed.dev/schema/icon_themes/v0.3.0.json";
const LANGUAGE_ID_FALLBACKS = {
  bat: { suffixes: ["bat", "cmd"] },
  c: { suffixes: ["c", "h"] },
  clojure: { suffixes: ["clj", "cljs", "cljc", "edn"] },
  coffeescript: { suffixes: ["coffee", "cson"] },
  cpp: { suffixes: ["cpp", "cc", "cxx", "hpp", "hh", "hxx"] },
  csharp: { suffixes: ["cs", "csx"] },
  css: { suffixes: ["css"] },
  fsharp: { suffixes: ["fs", "fsi", "fsx"] },
  go: { suffixes: ["go"] },
  groovy: { suffixes: ["groovy", "gradle"] },
  handlebars: { suffixes: ["hbs", "handlebars"] },
  html: { suffixes: ["html", "htm"] },
  jade: { suffixes: ["jade", "pug"] },
  java: { suffixes: ["java"] },
  javascript: { suffixes: ["js", "mjs", "cjs"] },
  javascriptreact: { suffixes: ["jsx"] },
  json: { suffixes: ["json", "jsonc"] },
  less: { suffixes: ["less"] },
  lua: { suffixes: ["lua"] },
  makefile: { stems: ["Makefile", "makefile"] },
  markdown: { suffixes: ["md", "markdown"] },
  "objective-c": { suffixes: ["m", "mm"] },
  perl: { suffixes: ["pl", "pm"] },
  php: { suffixes: ["php"] },
  powershell: { suffixes: ["ps1", "psm1", "psd1"] },
  properties: { suffixes: ["properties"] },
  python: { suffixes: ["py", "pyw"] },
  ruby: { suffixes: ["rb", "erb"] },
  rust: { suffixes: ["rs"] },
  scss: { suffixes: ["scss"] },
  shellscript: { suffixes: ["sh", "bash", "zsh"] },
  sql: { suffixes: ["sql"] },
  swift: { suffixes: ["swift"] },
  typescript: { suffixes: ["ts", "mts", "cts"] },
  typescriptreact: { suffixes: ["tsx"] },
  xml: { suffixes: ["xml", "xsd", "xsl", "xslt"] },
  yaml: { suffixes: ["yaml", "yml"] },
};
const ZED_DEFAULT_FILE_ICON_KEYS = [
  "astro",
  "audio",
  "bicep",
  "bun",
  "c",
  "cairo",
  "code",
  "coffeescript",
  "cpp",
  "crystal",
  "csharp",
  "csproj",
  "css",
  "cue",
  "dart",
  "default",
  "diff",
  "docker",
  "document",
  "editorconfig",
  "elixir",
  "elm",
  "erlang",
  "eslint",
  "font",
  "fsharp",
  "fsproj",
  "gitlab",
  "gleam",
  "go",
  "graphql",
  "haskell",
  "hcl",
  "helm",
  "heroku",
  "html",
  "image",
  "ipynb",
  "java",
  "javascript",
  "json",
  "julia",
  "kdl",
  "kotlin",
  "lock",
  "log",
  "lua",
  "luau",
  "markdown",
  "metal",
  "nim",
  "nix",
  "ocaml",
  "odin",
  "phoenix",
  "php",
  "prettier",
  "prisma",
  "puppet",
  "python",
  "r",
  "react",
  "roc",
  "ruby",
  "rust",
  "sass",
  "scala",
  "settings",
  "solidity",
  "storage",
  "stylelint",
  "surrealql",
  "svelte",
  "swift",
  "tcl",
  "template",
  "terminal",
  "terraform",
  "toml",
  "typescript",
  "v",
  "vbproj",
  "vcs",
  "video",
  "vs_sln",
  "vs_suo",
  "vue",
  "vyper",
  "wgsl",
  "yaml",
  "zig",
];

function fail(message) {
  throw new Error(message);
}

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function cleanDir(dirPath) {
  fs.rmSync(dirPath, { recursive: true, force: true });
  ensureDir(dirPath);
}

function stripBom(text) {
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

function readText(filePath) {
  return stripBom(fs.readFileSync(filePath, "utf8"));
}

function stripJsonComments(text) {
  let result = "";
  let inString = false;
  let stringQuote = "";

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];

    if (inString) {
      result += char;

      if (char === "\\") {
        index += 1;
        result += text[index] || "";
        continue;
      }

      if (char === stringQuote) {
        inString = false;
        stringQuote = "";
      }

      continue;
    }

    if (char === '"') {
      inString = true;
      stringQuote = char;
      result += char;
      continue;
    }

    if (char === "/" && next === "/") {
      index += 2;

      while (index < text.length && text[index] !== "\n") {
        index += 1;
      }

      if (index < text.length) {
        result += text[index];
      }

      continue;
    }

    if (char === "/" && next === "*") {
      index += 2;

      while (index < text.length && !(text[index] === "*" && text[index + 1] === "/")) {
        if (text[index] === "\n") {
          result += "\n";
        }

        index += 1;
      }

      index += 1;
      continue;
    }

    result += char;
  }

  return result;
}

function stripTrailingCommas(text) {
  let result = "";
  let inString = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];

    if (inString) {
      result += char;

      if (char === "\\") {
        index += 1;
        result += text[index] || "";
        continue;
      }

      if (char === '"') {
        inString = false;
      }

      continue;
    }

    if (char === '"') {
      inString = true;
      result += char;
      continue;
    }

    if (char === ",") {
      let nextIndex = index + 1;

      while (nextIndex < text.length && /\s/.test(text[nextIndex])) {
        nextIndex += 1;
      }

      if (text[nextIndex] === "}" || text[nextIndex] === "]") {
        continue;
      }
    }

    result += char;
  }

  return result;
}

function readJsonLike(filePath) {
  const text = readText(filePath);

  try {
    return JSON.parse(text);
  } catch (jsonError) {
    try {
      return JSON.parse(stripTrailingCommas(stripJsonComments(text)));
    } catch (jsoncError) {
      fail(
        `Unable to parse JSON/JSONC-like file: ${filePath}\n${jsonError.message}\n${jsoncError.message}`,
      );
    }
  }
}

function writeJson(filePath, value) {
  fs.writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`);
}

function sortObject(value) {
  return Object.fromEntries(
    Object.entries(value).sort(([left], [right]) => left.localeCompare(right)),
  );
}

function isSimpleDirectoryName(value) {
  return typeof value === "string" && !/[\\/]/.test(value);
}

function toPosixPath(value) {
  return value.split(path.sep).join("/");
}

function tomlString(value) {
  return JSON.stringify(value ?? "");
}

function tomlArray(values) {
  return `[${values.map((value) => JSON.stringify(value)).join(", ")}]`;
}

function sanitizeId(value) {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "") || "zed-icon-theme";
}

function kebabCase(value) {
  return sanitizeId(String(value).replace(/\s+/g, "-"));
}

function stripKnownThemeSuffix(value) {
  return value.replace(/(?:[_-](?:dark|light))$/i, "");
}

function titleCaseFromSlug(value) {
  return String(value)
    .split(/[-_.\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function extractRepositoryUrl(repository) {
  if (!repository) {
    return "";
  }

  if (typeof repository === "string") {
    return repository;
  }

  if (typeof repository.url === "string") {
    return repository.url;
  }

  return "";
}

function extractAuthors(pkg) {
  if (Array.isArray(pkg.authors) && pkg.authors.length > 0) {
    return pkg.authors.map((entry) => {
      if (typeof entry === "string") {
        return entry;
      }

      return entry?.name || JSON.stringify(entry);
    });
  }

  if (typeof pkg.author === "string" && pkg.author.trim()) {
    return [pkg.author.trim()];
  }

  if (pkg.author?.name) {
    return [pkg.author.name];
  }

  if (typeof pkg.publisher === "string" && pkg.publisher.trim()) {
    return [pkg.publisher.trim()];
  }

  return [];
}


function getManifest(sourceDir) {
  const manifestPath = path.join(sourceDir, "package.json");
  if (!fs.existsSync(manifestPath)) {
    fail(`package.json not found in source dir: ${sourceDir}`);
  }

  const pkg = readJsonLike(manifestPath);
  const iconThemes = pkg?.contributes?.iconThemes;

  if (!Array.isArray(iconThemes) || iconThemes.length === 0) {
    fail(`No contributes.iconThemes found in: ${manifestPath}`);
  }

  return { pkg, iconThemes };
}

function makeOutputRelPath(sourceRoot, absoluteAssetPath) {
  const fromRoot = toPosixPath(path.relative(sourceRoot, absoluteAssetPath));
  const segments = fromRoot.split("/").filter(Boolean);
  const iconsIndex = segments.indexOf("icons");
  const trimmed = iconsIndex >= 0 ? segments.slice(iconsIndex + 1) : segments;
  const relativePath = trimmed.length > 0 ? trimmed.join("/") : path.basename(absoluteAssetPath);

  return `./icons/${relativePath}`;
}

function createAssetResolver(sourceRoot, outputDir) {
  const copiedAssets = new Map();

  function copyAsset(themeFilePath, iconPath) {
    if (typeof iconPath !== "string" || !iconPath.trim()) {
      fail(`Invalid icon path in ${themeFilePath}`);
    }

    const absoluteAssetPath = path.resolve(path.dirname(themeFilePath), iconPath);

    if (!fs.existsSync(absoluteAssetPath)) {
      fail(`Missing asset referenced by ${themeFilePath}: ${iconPath}`);
    }

    const outputRelPath = makeOutputRelPath(sourceRoot, absoluteAssetPath);
    const outputAbsolutePath = path.join(outputDir, outputRelPath.replace(/^\.\//, ""));

    if (!copiedAssets.has(absoluteAssetPath)) {
      ensureDir(path.dirname(outputAbsolutePath));
      fs.copyFileSync(absoluteAssetPath, outputAbsolutePath);
      copiedAssets.set(absoluteAssetPath, outputRelPath);
    }

    return copiedAssets.get(absoluteAssetPath);
  }

  return {
    copyAsset,
    copiedAssets,
  };
}

function hasIconDefinition(themeData, iconKey) {
  return Boolean(themeData.iconDefinitions?.[iconKey]?.iconPath);
}

function getIconPath(themeData, themeFilePath, iconKey, copyAsset, missingDefinitions) {
  if (!iconKey) {
    return null;
  }

  const definition = themeData.iconDefinitions?.[iconKey];
  if (!definition?.iconPath) {
    missingDefinitions.add(`${themeFilePath}::${iconKey}`);
    return null;
  }

  return copyAsset(themeFilePath, definition.iconPath);
}

function getDefinition(themeData, iconKey) {
  return themeData.iconDefinitions?.[iconKey] ?? null;
}

function getFileIconCandidateId(themeData, iconKey) {
  const definition = getDefinition(themeData, iconKey);

  if (!definition?.iconPath) {
    return null;
  }

  const posixPath = definition.iconPath.replace(/\\/g, "/");
  const baseName = posixPath.split("/").pop() ?? iconKey;
  const extension = path.posix.extname(baseName);
  const withoutExtension = extension
    ? baseName.slice(0, -extension.length)
    : baseName;
  const normalized = kebabCase(stripKnownThemeSuffix(withoutExtension).replace(/^_+/, ""));

  return normalized || kebabCase(stripKnownThemeSuffix(String(iconKey).replace(/^_+/, "")));
}

function buildResolvedFileIconIds(themeData, referencedFileKeys, defaultFileKey) {
  const resolvedIds = new Map();
  const usedIds = new Map();
  const keys = new Set([defaultFileKey, ...referencedFileKeys]);

  for (const iconKey of [...keys]) {
    if (!iconKey) {
      continue;
    }

    if (iconKey === defaultFileKey) {
      resolvedIds.set(iconKey, "default");
      continue;
    }

    const definition = getDefinition(themeData, iconKey);
    if (!definition?.iconPath) {
      continue;
    }

    const preferredId = getFileIconCandidateId(themeData, iconKey);
    const definitionPath = definition.iconPath;
    const existing = usedIds.get(preferredId);

    if (!existing) {
      usedIds.set(preferredId, {
        key: iconKey,
        path: definitionPath,
      });
      resolvedIds.set(iconKey, preferredId);
      continue;
    }

    if (existing.path === definitionPath) {
      resolvedIds.set(iconKey, preferredId);
      continue;
    }

    const fallbackBase = kebabCase(
      stripKnownThemeSuffix(String(iconKey).replace(/^_+/, "")),
    );
    let fallbackId = fallbackBase || `${preferredId}-alt`;
    let counter = 2;

    while (usedIds.has(fallbackId) && usedIds.get(fallbackId).path !== definitionPath) {
      fallbackId = `${fallbackBase || preferredId}-alt-${counter}`;
      counter += 1;
    }

    usedIds.set(fallbackId, {
      key: iconKey,
      path: definitionPath,
    });
    resolvedIds.set(iconKey, fallbackId);
  }

  return resolvedIds;
}

function buildLanguageIdFallbackMappings(
  languageIds,
  themeData,
  explicitStems,
  explicitSuffixes,
  missingDefinitions,
) {
  const fallbackStems = {};
  const fallbackSuffixes = {};

  for (const [languageId, iconKey] of Object.entries(languageIds ?? {})) {
    const fallback = LANGUAGE_ID_FALLBACKS[languageId];
    if (!fallback) {
      continue;
    }

    if (!hasIconDefinition(themeData, iconKey)) {
      missingDefinitions.add(iconKey);
      continue;
    }

    for (const stem of fallback.stems ?? []) {
      if (!(stem in explicitStems) && !(stem in fallbackStems)) {
        fallbackStems[stem] = iconKey;
      }
    }

    for (const suffix of fallback.suffixes ?? []) {
      if (!(suffix in explicitSuffixes) && !(suffix in fallbackSuffixes)) {
        fallbackSuffixes[suffix] = iconKey;
      }
    }
  }

  return {
    stems: fallbackStems,
    suffixes: fallbackSuffixes,
  };
}

function expandCaseInsensitiveVariants(obj) {
  return Object.entries(obj || {}).reduce((acc, [key, value]) => {
    acc[key] = value;
    acc[key.toLowerCase()] = value;
    acc[key.toUpperCase()] = value;

    const parts = key.split(".");
    if (parts.length > 1) {
      const extension = parts.pop();
      const baseName = parts.join(".");
      if (baseName && extension) {
        acc[`${baseName.toLowerCase()}.${extension.toUpperCase()}`] = value;
        acc[`${baseName.toUpperCase()}.${extension.toLowerCase()}`] = value;
      }
    }

    if (!key.startsWith('.')) {
      const titleCase = key.charAt(0).toUpperCase() + key.slice(1).toLowerCase();
      acc[titleCase] = value;
    }

    return acc;
  }, {});
}

function buildFileMappings(
  mappings,
  defaultFileKey,
  themeData,
  missingDefinitions,
  resolvedFileIconIds,
) {
  const result = {};

  for (const [name, iconKey] of Object.entries(mappings ?? {})) {
    if (!iconKey) {
      continue;
    }

    if (!hasIconDefinition(themeData, iconKey)) {
      missingDefinitions.add(iconKey);
      if (defaultFileKey) {
        result[name] = "default";
      }
      continue;
    }

    result[name] = resolvedFileIconIds.get(iconKey) ?? "default";
  }

  return sortObject(result);
}

function buildFileIcons(
  themeData,
  themeFilePath,
  referencedFileKeys,
  defaultFileKey,
  copyAsset,
  missingDefinitions,
  resolvedFileIconIds,
) {
  const icons = {};

  if (defaultFileKey) {
    const defaultIconPath = getIconPath(
      themeData,
      themeFilePath,
      defaultFileKey,
      copyAsset,
      missingDefinitions,
    );

    if (defaultIconPath) {
      icons.default = {
        path: defaultIconPath,
      };
    }
  }

  for (const iconKey of [...referencedFileKeys].sort((left, right) => left.localeCompare(right))) {
    if (!iconKey || iconKey === defaultFileKey) {
      continue;
    }

    const resolvedId = resolvedFileIconIds.get(iconKey);

    if (icons[resolvedId] || !hasIconDefinition(themeData, iconKey)) {
      if (!hasIconDefinition(themeData, iconKey)) {
        missingDefinitions.add(iconKey);
      }
      continue;
    }

    const iconPath = getIconPath(
      themeData,
      themeFilePath,
      iconKey,
      copyAsset,
      missingDefinitions,
    );

    if (!iconPath) {
      continue;
    }

    icons[resolvedId] = {
      path: iconPath,
    };
  }

  if (icons.default?.path) {
    // Zed merges its built-in file associations into every custom icon theme.
    // Fill missing built-in types with the converted default icon so VS Code's
    // generic fallback remains generic instead of leaking Zed-specific icons.
    for (const iconKey of ZED_DEFAULT_FILE_ICON_KEYS) {
      if (!icons[iconKey]) {
        icons[iconKey] = {
          path: icons.default.path,
        };
      }
    }
  }

  return icons;
}

function buildNamedDirectoryIcons(
  themeData,
  themeFilePath,
  folderNames,
  folderNamesExpanded,
  copyAsset,
  missingDefinitions,
) {
  const names = new Set([
    ...Object.keys(folderNames ?? {}),
    ...Object.keys(folderNamesExpanded ?? {}),
  ]);

  const result = {};

  for (const name of [...names].sort((left, right) => left.localeCompare(right))) {
    if (!isSimpleDirectoryName(name)) {
      continue;
    }

    const collapsedKey = folderNames?.[name] ?? folderNamesExpanded?.[name] ?? null;
    const expandedKey = folderNamesExpanded?.[name] ?? folderNames?.[name] ?? null;
    const collapsedPath = collapsedKey
      ? getIconPath(
          themeData,
          themeFilePath,
          collapsedKey,
          copyAsset,
          missingDefinitions,
        )
      : null;
    const expandedPath = expandedKey
      ? getIconPath(
          themeData,
          themeFilePath,
          expandedKey,
          copyAsset,
          missingDefinitions,
        )
      : null;

    if (!collapsedPath && !expandedPath) {
      continue;
    }

    result[name] = {
      collapsed: collapsedPath ?? expandedPath,
      expanded: expandedPath ?? collapsedPath,
    };
  }

  return result;
}

function hasLightVariant(themeData) {
  return Boolean(themeData?.light && Object.keys(themeData.light).length > 0);
}

function buildZedTheme({
  themeData,
  themeFilePath,
  themeLabel,
  appearance,
  variant,
  copyAsset,
}) {
  const light = variant === "light" ? themeData.light ?? {} : {};
  const defaultFileKey = light.file ?? themeData.file ?? null;
  const defaultFolderKey = light.folder ?? themeData.folder ?? null;
  const expandedFolderKey =
    light.folderExpanded ?? themeData.folderExpanded ?? defaultFolderKey;
  const fileNames = light.fileNames ?? themeData.fileNames ?? {};
  const fileExtensions = light.fileExtensions ?? themeData.fileExtensions ?? {};
  const languageIds = light.languageIds ?? themeData.languageIds ?? {};
  const folderNames = light.folderNames ?? themeData.folderNames ?? {};
  const folderNamesExpanded =
    light.folderNamesExpanded ?? themeData.folderNamesExpanded ?? {};
  const missingDefinitions = new Set();

  const languageFallbacks = buildLanguageIdFallbackMappings(
    languageIds,
    themeData,
    fileNames,
    fileExtensions,
    missingDefinitions,
  );
  
  const expandedFileNames = expandCaseInsensitiveVariants(fileNames);
  const expandedFolderNames = expandCaseInsensitiveVariants(folderNames);
  const expandedFolderNamesExpanded = expandCaseInsensitiveVariants(folderNamesExpanded);
  
  const mergedFileNames = {
    ...languageFallbacks.stems,
    ...expandedFileNames,
  };
  const expandedFileExtensions = expandCaseInsensitiveVariants(fileExtensions);
  const mergedFileExtensions = {
    ...languageFallbacks.suffixes,
    ...expandedFileExtensions,
  };
  const mergedReferencedFileKeys = new Set([
    ...Object.values(mergedFileNames),
    ...Object.values(mergedFileExtensions),
  ]);
  const resolvedFileIconIds = buildResolvedFileIconIds(
    themeData,
    mergedReferencedFileKeys,
    defaultFileKey,
  );

  const collapsedDirectoryIcon = defaultFolderKey
    ? getIconPath(
        themeData,
        themeFilePath,
        defaultFolderKey,
        copyAsset,
        missingDefinitions,
      )
    : null;
  const expandedDirectoryIcon = expandedFolderKey
    ? getIconPath(
        themeData,
        themeFilePath,
        expandedFolderKey,
        copyAsset,
        missingDefinitions,
      )
    : null;

  return {
    theme: {
      name: variant === "light" ? `${themeLabel} Light` : themeLabel,
      appearance,
      directory_icons: {
        collapsed: collapsedDirectoryIcon ?? expandedDirectoryIcon,
        expanded: expandedDirectoryIcon ?? collapsedDirectoryIcon,
      },
      named_directory_icons: buildNamedDirectoryIcons(
        themeData,
        themeFilePath,
        expandedFolderNames,
        expandedFolderNamesExpanded,
        copyAsset,
        missingDefinitions,
      ),
      chevron_icons: {
        collapsed: null,
        expanded: null,
      },
      file_stems: buildFileMappings(
        mergedFileNames,
        defaultFileKey,
        themeData,
        missingDefinitions,
        resolvedFileIconIds,
      ),
      file_suffixes: buildFileMappings(
        mergedFileExtensions,
        defaultFileKey,
        themeData,
        missingDefinitions,
        resolvedFileIconIds,
      ),
      file_icons: buildFileIcons(
        themeData,
        themeFilePath,
        mergedReferencedFileKeys,
        defaultFileKey,
        copyAsset,
        missingDefinitions,
        resolvedFileIconIds,
      ),
    },
    meta: {
      missingIconDefinitions: [...missingDefinitions].sort((left, right) =>
        left.localeCompare(right),
      ),
    },
  };
}

function buildFamilyForEntry(sourceDir, outputDir, entry, baseAppearance) {
  const assetResolver = createAssetResolver(sourceDir, outputDir);
  const skipped = {
    languageIds: 0,
    rootFolder: 0,
    rootFolderExpanded: 0,
  };

  const themeFilePath = path.join(sourceDir, entry.path);
  if (!fs.existsSync(themeFilePath)) {
    fail(`Theme file not found: ${themeFilePath}`);
  }

  const themeData = readJsonLike(themeFilePath);
  const themeLabel = entry.label || path.basename(entry.path, path.extname(entry.path));

  skipped.languageIds += Object.keys(themeData.languageIds ?? {}).length;
  skipped.rootFolder += themeData.rootFolder ? 1 : 0;
  skipped.rootFolderExpanded += themeData.rootFolderExpanded ? 1 : 0;

  const themes = [
    buildZedTheme({
      themeData,
      themeFilePath,
      themeLabel,
      appearance: baseAppearance,
      variant: "base",
      copyAsset: assetResolver.copyAsset,
    }),
  ];

  if (hasLightVariant(themeData)) {
    themes.push(
      buildZedTheme({
        themeData,
        themeFilePath,
        themeLabel,
        appearance: "light",
        variant: "light",
        copyAsset: assetResolver.copyAsset,
      }),
    );
  }

  return {
    id: entry.id || kebabCase(themeLabel),
    label: themeLabel,
    themes,
    copiedAssetCount: assetResolver.copiedAssets.size,
    skipped,
  };
}

function writeExtensionToml(outputDir, metadata, iconThemeFileNames) {
  const lines = [
    `id = ${tomlString(metadata.id)}`,
    `name = ${tomlString(metadata.name)}`,
    `version = ${tomlString(metadata.version)}`,
    "schema_version = 1",
    `description = ${tomlString(metadata.description)}`,
    `repository = ${tomlString(metadata.repository)}`,
    `authors = ${tomlArray(metadata.authors)}`,
    "",
  ];

  fs.writeFileSync(path.join(outputDir, "extension.toml"), lines.join("\n"));
}

function main() {
  const [source, output] = process.argv.slice(2);

  if (!source || !output) {
    console.log("Usage: bun vscode-icons-to-zed.js <source> <output>");
    process.exitCode = 1;
    return;
  }

  const baseAppearance = "dark";

  const sourceDir = path.resolve(scriptDir, source);
  const outputDir = path.resolve(scriptDir, output);
  const themesDir = path.join(outputDir, "icon_themes");
  const manifest = getManifest(sourceDir);
  const pkg = manifest.pkg;

  cleanDir(outputDir);
  ensureDir(themesDir);
  ensureDir(path.join(outputDir, "icons"));

  const extensionName = pkg.displayName || titleCaseFromSlug(pkg.name || "zed-icon-theme");
  const extensionId = path.basename(outputDir);
  const description = `Port of ${extensionName} from VS Code to Zed Editor`;
  const repository = extractRepositoryUrl(pkg.repository);
  const authors = extractAuthors(pkg);
  const familyBuilds = manifest.iconThemes.map((entry) =>
    buildFamilyForEntry(sourceDir, outputDir, entry, baseAppearance),
  );
  const iconThemeFileNames = familyBuilds.map((build, index) => {
    const baseName = manifest.iconThemes[index].path
      ? kebabCase(path.basename(manifest.iconThemes[index].path, path.extname(manifest.iconThemes[index].path)))
      : kebabCase(build.id || build.label);

    return `${baseName}.json`;
  });

  familyBuilds.forEach((build, index) => {
    const family = {
      $schema: ZED_SCHEMA_URL,
      name: build.label,
      author: authors[0] || pkg.publisher || "Unknown",
      themes: build.themes.map((entry) => entry.theme),
    };

    writeJson(path.join(themesDir, iconThemeFileNames[index]), family);
  });

  writeExtensionToml(outputDir, {
    id: extensionId,
    name: extensionName,
    version: String(pkg.version || "0.0.0"),
    description,
    repository,
    authors,
  }, iconThemeFileNames);

  const totalThemeCount = familyBuilds.reduce((sum, build) => sum + build.themes.length, 0);
  const totalAssetCount = familyBuilds.reduce((sum, build) => sum + build.copiedAssetCount, 0);
  const skipped = familyBuilds.reduce(
    (acc, build) => ({
      languageIds: acc.languageIds + build.skipped.languageIds,
      rootFolder: acc.rootFolder + build.skipped.rootFolder,
      rootFolderExpanded: acc.rootFolderExpanded + build.skipped.rootFolderExpanded,
    }),
    { languageIds: 0, rootFolder: 0, rootFolderExpanded: 0 },
  );

  console.log(
    JSON.stringify(
      {
        source: sourceDir,
        output: outputDir,
        extension: {
          id: extensionId,
          name: extensionName,
          version: String(pkg.version || "0.0.0"),
        },
        generated: {
          themeFiles: iconThemeFileNames.map((name) => `icon_themes/${name}`),
          themeCount: totalThemeCount,
          assetCount: totalAssetCount,
        },
        skipped,
        theme_families: familyBuilds.map((build, index) => ({
          file: `icon_themes/${iconThemeFileNames[index]}`,
          family_name: build.label,
          themes: build.themes.map((entry) => ({
            name: entry.theme.name,
            appearance: entry.theme.appearance,
            file_stems: Object.keys(entry.theme.file_stems).length,
            file_suffixes: Object.keys(entry.theme.file_suffixes).length,
            named_directory_icons: Object.keys(entry.theme.named_directory_icons).length,
            file_icons: Object.keys(entry.theme.file_icons).length,
            missing_icon_definitions: entry.meta.missingIconDefinitions.length,
          })),
        })),
      },
      null,
      2,
    ),
  );
}

main();
