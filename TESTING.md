# Testing

## Automated checks

```sh
node --check assets/editor.js
node tests/editor-logic.cjs
php -l dm-block-visibility.php
```

The Node.js checks cover exact class matching, whitespace, existing wrapper class preservation, List View badge creation/removal, badge deduplication, and duplicate script loading. WordPress and DOM APIs are mocked.

## WordPress integration checklist

1. Activate the plugin on a development site and confirm no PHP error is logged.
2. Create a page with an unmarked section and a section containing distinctive text, an image, and nested blocks. Give the latter section the additional class `exclude-frontend`.
3. Confirm that the marked section remains editable and has one label plus a red outline. Open List View and confirm its badge.
4. Save the page, clear caches, and open it in a private browser window. Inspect page source: the marked section, its distinctive text, and nested image markup should be absent. The unmarked section should render normally.
5. Remove the class and update the page. Clear caches and confirm the section returns.
6. Add and remove the class while List View is open; expand and collapse nested rows. Check that indicators follow the current block state without duplication.
7. Check the editor canvas both with an iframe and without one where supported. Check a right-to-left page.
8. Check the block types, themes, and editor plugins used on the target site.
9. If migrating an old theme snippet, remove its loader before deleting its file, reload the editor, and confirm only the plugin’s indicators remain.
10. Deactivate the plugin and confirm that marked sections render again after cache clearing. Reactivate to restore exclusion.

The packaging checks are not a claim of testing against every supported WordPress/PHP combination. Record the versions you actually use when reporting issues or results.
