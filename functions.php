<?php
/**
 * Enforcement block theme.
 *
 * Bevat alleen techniek: styles/scripts laden, iconen registreren en
 * patterncategorieën. Alle zichtbare teksten staan in de blokinhoud,
 * templates en template parts en zijn aan te passen in de editor.
 *
 * @package Enforcement
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action(
	'after_setup_theme',
	static function () {
		add_editor_style( 'assets/css/theme.css' );
		add_post_type_support( 'page', 'excerpt' );
	}
);

add_action(
	'wp_enqueue_scripts',
	static function () {
		// Versie = themaversie + bestandsdatum, zodat elke wijziging de cache ververst.
		$asset_version = static function ( $file ) {
			return wp_get_theme()->get( 'Version' ) . '.' . filemtime( get_theme_file_path( $file ) );
		};
		wp_enqueue_style(
			'enforcement-theme',
			get_theme_file_uri( 'assets/css/theme.css' ),
			array(),
			$asset_version( 'assets/css/theme.css' )
		);

		wp_enqueue_script(
			'enforcement-theme',
			get_theme_file_uri( 'assets/js/theme.js' ),
			array(),
			$asset_version( 'assets/js/theme.js' ),
			array(
				'in_footer' => true,
				'strategy'  => 'defer',
			)
		);
	}
);

/**
 * Lucide-iconen (ISC-licentie) als eigen collectie voor het Icoon-blok.
 */
add_action(
	'init',
	static function () {
		if ( ! function_exists( 'wp_register_icon_collection' ) || ! function_exists( 'wp_register_icon' ) ) {
			return;
		}

		wp_register_icon_collection(
			'enforcement',
			array(
				'label'       => 'Enforcement',
				'description' => 'Lucide-iconen voor het Enforcement-thema.',
			)
		);

		$icon_dir = get_theme_file_path( 'assets/icons' );
		$files    = glob( $icon_dir . '/*.svg' );

		if ( ! is_array( $files ) ) {
			return;
		}

		foreach ( $files as $file ) {
			$slug = basename( $file, '.svg' );
			wp_register_icon(
				'enforcement/' . $slug,
				array(
					'label'     => ucfirst( str_replace( '-', ' ', $slug ) ),
					'file_path' => $file,
				)
			);
		}
	},
	20
);

add_action(
	'init',
	static function () {
		register_block_pattern_category( 'enforcement', array( 'label' => 'Enforcement' ) );
	}
);

/**
 * Geen automatische typografie: teksten blijven letterlijk zoals ingevoerd
 * (rechte aanhalingstekens, gewoon streepje in "06 - 105 46 718"), net als
 * op de HTML-site.
 */
add_filter( 'run_wptexturize', '__return_false' );

/** Scheidingsteken in de paginatitel, zoals op de HTML-site ("Contact | ..."). */
add_filter(
	'document_title_separator',
	static function () {
		return '|';
	}
);

/**
 * Automatisch jaartal: "{jaar}" in een paragraaf wordt bij het tonen
 * vervangen door het huidige jaar (bijv. in de copyrightregel van de footer).
 */
add_filter(
	'render_block_core/paragraph',
	static function ( $content ) {
		if ( ! str_contains( $content, '{jaar}' ) ) {
			return $content;
		}
		return str_replace( '{jaar}', esc_html( wp_date( 'Y' ) ), $content );
	}
);

/**
 * Kruimelpad bij nieuwsberichten: Home › Nieuws › titel, zonder de
 * categorie ertussen (zoals de Next.js-site).
 */
add_filter(
	'block_core_breadcrumbs_items',
	static function ( $items ) {
		if ( ! is_singular( 'post' ) ) {
			return $items;
		}
		$term_links = array();
		foreach ( get_the_category() as $term ) {
			$term_links[] = untrailingslashit( get_category_link( $term ) );
		}
		return array_values(
			array_filter(
				$items,
				static function ( $item ) use ( $term_links ) {
					return empty( $item['url'] ) || ! in_array( untrailingslashit( $item['url'] ), $term_links, true );
				}
			)
		);
	}
);

/**
 * Berichtveld "ef_photo_label": omschrijving van de gewenste foto. Wordt via een
 * block binding getoond in de fotoplek zolang er geen uitgelichte afbeelding is,
 * en is per bericht aan te passen in de editor.
 */
add_action(
	'init',
	static function () {
		register_post_meta(
			'post',
			'ef_photo_label',
			array(
				'label'             => 'Omschrijving fotoplek',
				'type'              => 'string',
				'single'            => true,
				'default'           => '',
				'show_in_rest'      => true,
				'sanitize_callback' => 'sanitize_text_field',
				'auth_callback'     => static function () {
					return current_user_can( 'edit_posts' );
				},
			)
		);
	}
);

/**
 * Tweetaligheid (Polylang).
 *
 * Polylang (gratis) vertaalt geen template parts in een block theme. Daarom
 * kiest het thema per taal een eigen part: op Engelse pagina's wordt
 * "header" vervangen door "header-en", "footer" door "footer-en", enz.,
 * mits dat part bestaat. Beide versies zijn te bewerken in de Site Editor.
 */
function enforcement_current_language() {
	return function_exists( 'pll_current_language' ) ? (string) pll_current_language( 'slug' ) : '';
}

add_filter(
	'render_block_data',
	static function ( $block ) {
		if ( 'core/template-part' !== ( $block['blockName'] ?? '' ) || empty( $block['attrs']['slug'] ) ) {
			return $block;
		}
		$lang = enforcement_current_language();
		if ( '' === $lang || 'nl' === $lang ) {
			return $block;
		}
		$slug   = $block['attrs']['slug'] . '-' . $lang;
		$exists = get_block_template( get_stylesheet() . '//' . $slug, 'wp_template_part' );
		if ( $exists ) {
			$block['attrs']['slug'] = $slug;
		}
		return $block;
	}
);

/** Vlaggen van de HTML-site (30×20 SVG) in plaats van de Polylang-vlaggen. */
add_filter(
	'pll_custom_flag',
	static function ( $flag, $code ) {
		if ( ! in_array( $code, array( 'nl', 'gb' ), true ) ) {
			return $flag;
		}
		return array(
			'url'    => get_theme_file_uri( 'assets/flags/' . $code . '.svg' ),
			'width'  => 30,
			'height' => 20,
		);
	},
	10,
	2
);
