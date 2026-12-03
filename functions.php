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
		add_editor_style( array( 'assets/css/legacy.css', 'assets/css/theme.css' ) );
		add_post_type_support( 'page', 'excerpt' );
	}
);

/**
 * Is deze pagina al omgebouwd naar de vormgeving van de HTML-site?
 * Zo niet, dan worden de tijdelijke stijlen van de vorige vormgeving geladen.
 * Pagina's worden hier toegevoegd naarmate ze zijn omgebouwd.
 */
function enforcement_is_rebuilt_page() {
	return is_front_page();
}

add_action(
	'wp_enqueue_scripts',
	static function () {
		$version = wp_get_theme()->get( 'Version' );
		$deps    = array();

		if ( ! enforcement_is_rebuilt_page() ) {
			wp_enqueue_style(
				'enforcement-legacy',
				get_theme_file_uri( 'assets/css/legacy.css' ),
				array(),
				$version
			);
			wp_enqueue_script(
				'enforcement-legacy',
				get_theme_file_uri( 'assets/js/legacy.js' ),
				array(),
				$version,
				array(
					'in_footer' => true,
					'strategy'  => 'defer',
				)
			);
			$deps[] = 'enforcement-legacy';
		}

		wp_enqueue_style(
			'enforcement-theme',
			get_theme_file_uri( 'assets/css/theme.css' ),
			$deps,
			$version
		);

		wp_enqueue_script(
			'enforcement-theme',
			get_theme_file_uri( 'assets/js/theme.js' ),
			array(),
			$version,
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
