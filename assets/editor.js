(function (wp) {
    'use strict';

    if (!wp || !wp.hooks || !wp.element || !wp.data || !wp.domReady) return;
    if (window.dmdBlockVisibilityLoaded) return;
    window.dmdBlockVisibilityLoaded = true;

    var el = wp.element.createElement;

    function isExcluded(attributes) {
        return /(^|\s)exclude-frontend(\s|$)/.test(
            String((attributes && attributes.className) || '')
        );
    }

    wp.hooks.addFilter(
        'editor.BlockListBlock',
        'dmd-block-visibility/excluded-section-wrapper',
        function (BlockListBlock) {
            return function (props) {
                if (!isExcluded(props.attributes)) return el(BlockListBlock, props);

                return el(BlockListBlock, Object.assign({}, props, {
                    className: [props.className, 'dmd-bv-excluded-editor-block']
                        .filter(Boolean).join(' ')
                }));
            };
        }
    );


    // List View is separate from the canvas wrapper. Decorate its rendered rows.
    // This preserves custom names, undo history, and serialized block content.
    wp.domReady(function () {
        var pending = false;
        var lastBlocks;

        function decorateListView() {
            pending = false;
            var store = wp.data.select('core/block-editor');
            if (!store || !store.getBlockAttributes) return;

            document.querySelectorAll('.block-editor-list-view-leaf[data-block]')
                .forEach(function (row) {
                    var hidden = isExcluded(
                        store.getBlockAttributes(row.getAttribute('data-block'))
                    );
                    if (row.classList.contains('dmd-bv-excluded-list-row') !== hidden) {
                        row.classList.toggle('dmd-bv-excluded-list-row', hidden);
                    }

                    var badge = row.querySelector('.dmd-bv-excluded-list-badge');
                    if (!hidden) {
                        if (badge) badge.remove();
                        return;
                    }
                    if (badge) return;

                    var label = row.querySelector(
                        '.block-editor-list-view-block-select-button__label-wrapper'
                    );
                    if (!label) return;

                    badge = document.createElement('span');
                    badge.className = 'dmd-bv-excluded-list-badge';
                    badge.textContent = 'Excluded';
                    badge.title = 'Not rendered on front end';
                    label.appendChild(badge);
                });
        }

        function schedule() {
            if (pending) return;
            pending = true;
            window.requestAnimationFrame(decorateListView);
        }

        wp.data.subscribe(function () {
            var store = wp.data.select('core/block-editor');
            if (!store || !store.getBlocks) return;
            var blocks = store.getBlocks();
            if (blocks !== lastBlocks) {
                lastBlocks = blocks;
                schedule();
            }
        });

        // Covers opening List View, expanding rows, and React replacing a row.
        var observer = new MutationObserver(schedule);
        observer.observe(document.body, {
            childList: true, subtree: true, attributes: true,
            attributeFilter: ['class', 'data-block']
        });
        schedule();
    });
})(window.wp);
