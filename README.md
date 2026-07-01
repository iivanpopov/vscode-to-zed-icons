A fast script to port VS Code file icon themes into Zed icon themes using Bun.

## Compatibility

- Zed 1.7.2+stable.310.aa8ac4b04e261f19c2465f68e9ce2fa9721ae1a2
- Flow Icons 2.0.3

## What It Does

- Reads a VS Code extension's `package.json` and `contributes.iconThemes`
- Generates a fully compatible Zed extension with `extension.toml`, `icon_themes/*.json`, and copied assets
- Automatically creates case-insensitive variations for file names and extensions to ensure perfect compatibility with Zed
- Generates light themes alongside dark themes if supported by the source extension

## Requirements

- [Bun](https://bun.sh/)
- A local VS Code extension directory containing `package.json` and `contributes.iconThemes`

## Usage

Run the script using `bun` for maximum speed:

```bash
bun port-vscode-icons-to-zed.js \
  --source ../some-vscode-icon-theme \
  --output ../some-zed-icon-theme \
  --clean
```

### Options

```text
--clean
  Remove output dir before generation

--id <value>
  Override generated Zed extension id (Defaults to the output directory name). 

--name <value>
  Override generated Zed extension name

--description <value>
  Override generated Zed extension description

--repository <url>
  Override repository URL in extension metadata

--author <name>
  Add or override author metadata, repeatable

--base-appearance <dark|light>
  Appearance to use when the VS Code theme does not provide a light variant
```

## Important Note for Installing in Zed

**The extension `id` in `extension.toml` MUST exactly match the name of the folder you are importing.** 

By default, the script automatically sets the `id` to the output folder name to prevent this issue. However, if you manually rename the output folder later, Zed will fail to install it (showing `os error 3`).
