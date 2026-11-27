<?php
/**
 * Plugin Name: DM Block Visibility
 * Description: Exclude blocks marked exclude-frontend from front-end HTML and highlight them in the block editor and List View.
 * Version: 1.0.0
 * Requires at least: 6.3
 * Requires PHP: 7.4
 * Author: DM Design
 * Author URI: https://www.dmdesign.co.il/
 * License: GPL-2.0-or-later
 * Text Domain: dm-block-visibility
 */

namespace DMD\BlockVisibility;

defined( 'ABSPATH' ) || exit;

const VERSION = '1.0.0';

/**
 * Short-circuit marked blocks before they and their children are rendered.
 * Preserve the original snippet's admin and REST behavior for editor previews.
 *
 * @param string|null $pre_render Existing short-circuit value.
 * @param array       $block      Parsed block data.
 * @return string|null
 */
function exclude_frontend_block( $pre_render, $block ) {
    if ( is_admin() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) ) {
        return $pre_render;
    }

    $classes = preg_split(
        '/\s+/',
        trim( (string) ( $block['attrs']['className'] ?? '' ) )
    );

    return in_array( 'exclude-frontend', $classes, true ) ? '' : $pre_render;
}
add_filter( 'pre_render_block', __NAMESPACE__ . '\\exclude_frontend_block', 10, 2 );

/** Styles for both the editor canvas iframe and the surrounding editor UI. */
function enqueue_editor_styles() {
    if ( ! is_admin() ) {
        return;
    }

    wp_enqueue_style(
        'dmd-block-visibility-editor',
        plugins_url( 'assets/editor.css', __FILE__ ),
        array(),
        VERSION
    );
}
add_action( 'enqueue_block_assets', __NAMESPACE__ . '\\enqueue_editor_styles' );
add_action( 'enqueue_block_editor_assets', __NAMESPACE__ . '\\enqueue_editor_styles' );

/** Editor hooks and List View indicators; no scripts are loaded on the front end. */
function enqueue_editor_scripts() {
    wp_enqueue_script(
        'dmd-block-visibility-editor',
        plugins_url( 'assets/editor.js', __FILE__ ),
        array( 'wp-hooks', 'wp-element', 'wp-data', 'wp-block-editor', 'wp-dom-ready' ),
        VERSION,
        true
    );
}
add_action( 'enqueue_block_editor_assets', __NAMESPACE__ . '\\enqueue_editor_scripts' );
