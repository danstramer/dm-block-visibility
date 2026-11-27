# DM Block Visibility

Keep a section in the WordPress block editor while leaving it out of the published page’s HTML.

Add `exclude-frontend` to a block’s **Additional CSS class(es)**. The block stays editable with a red outline and badge, while the plugin skips it during front-end block rendering.

By [DM Design](https://www.dmdesign.co.il/) · GPL-2.0-or-later · Version 1.0.0

## Features

- Omit marked blocks and their nested content from front-end block rendering.
- See a red outline and “Not rendered on front end” label in the editor canvas.
- Identify marked sections with an “Excluded” badge in List View.
- Restore a section by removing the class and updating the page.
- Work independently of the active theme, with no settings page or build step.
- Load editor assets only in the editor, with no front-end CSS or JavaScript.

## Requirements

- WordPress 6.3 or newer.
- PHP 7.4 or newer.
- The WordPress block editor and content rendered through WordPress block APIs.

GeneratePress and GenerateBlocks are not required. Blocks from other plugins can work when they expose the standard additional CSS class attribute and use WordPress block rendering. Compatibility with every third-party block has not been verified.

## Installation

### From a plugin ZIP

1. Download a packaged plugin ZIP from [Releases](https://github.com/danstramer/dm-block-visibility/releases), when available. The repository’s **Code → Download ZIP** archive can also be uploaded.
2. In WordPress, open **Plugins → Add New Plugin → Upload Plugin**.
3. Upload the ZIP and activate **DM Block Visibility**.

### From source

1. Clone or extract this repository into `wp-content/plugins/dm-block-visibility/`.
2. Confirm that `dm-block-visibility.php` is directly inside that folder.
3. Activate **DM Block Visibility** in WordPress.

## Usage

1. Select the block or outer section you want to exclude.
2. Open **Advanced → Additional CSS class(es)** in the block sidebar.
3. Add `exclude-frontend`, keeping any existing classes separated by spaces.
4. Save or update the page, and clear relevant page/CDN caches.

```text
existing-class exclude-frontend
```

The marked block remains in the editor and saved page content, but is omitted when WordPress renders it on the front end. Marking an outer section also excludes its nested content. Remove the class and update the page to publish the section again.

The plugin checks the exact `exclude-frontend` class. Other hiding classes, responsive visibility settings, and a class placed only on raw HTML inside a Custom HTML block are not handled.

## Migrating from a theme snippet

If you already load the earlier exclusion code through your theme:

1. Upload and activate this plugin.
2. Remove the old exclusion file’s `require_once` line from the child theme’s `functions.php`, or deactivate the equivalent Code Snippets entry.
3. Only after removing the loader, delete the old exclusion PHP file from `inc/` if it is no longer used elsewhere.
4. Clear caches and reload the editor.

For example, remove this loader if present:

```php
require_once get_stylesheet_directory() . '/inc/dmd-excluded-sections.php';
```

Existing blocks using `exclude-frontend` need no changes. Avoid leaving both implementations active, as editor indicators can overlap.

## Scope and limitations

This is a publishing/layout tool. Excluded content remains saved in WordPress; it is not a way to restrict access to confidential content. Admin and REST rendering are intentionally preserved for editor previews and integrations.

It does not control classic-editor markup, Avada Builder elements, or third-party output that bypasses WordPress block rendering. Deactivating the plugin restores normal rendering of marked blocks. Page caches may need clearing after visibility changes.

GitHub hosting alone does not add automatic WordPress plugin updates; this plugin has no automatic updater.

## Development and checks

The plugin uses plain PHP, JavaScript, and CSS. No dependencies or compilation are required to use it.

With Node.js 18+ installed, run the isolated editor-logic checks:

```sh
node --check assets/editor.js
node tests/editor-logic.cjs
```

With PHP installed, check syntax:

```sh
php -l dm-block-visibility.php
```

The JavaScript checks exercise mocked WordPress APIs and DOM elements. They do not replace integration checks in WordPress. See [TESTING.md](TESTING.md) for the manual checklist.

## Contributing

Bug reports and pull requests are welcome. Include your WordPress/PHP versions, theme, affected block type, reproduction steps, and screenshots where useful. Remove private site content and credentials before sharing examples.

## License

Copyright (C) 2026 DM Design.

Released under the GNU General Public License, version 2 or, at your option, any later version. See [LICENSE](LICENSE) for the full terms.
