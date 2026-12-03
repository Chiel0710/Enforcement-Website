/**
 * Enforcement: header-glas bij scrollen en subtiele inloop-animatie.
 * Zonder JavaScript blijft alles zichtbaar (geen verborgen inhoud).
 */
( function () {
	var root = document.documentElement;

	// Pagina zonder navy hero bovenaan: header meteen "solid" tonen.
	if ( ! document.querySelector( '.ef-hero, .ef-page-hero' ) ) {
		root.classList.add( 'ef-header-solid' );
		document.body.style.paddingTop = '5rem';
	}

	var onScroll = function () {
		root.classList.toggle( 'ef-scrolled', window.scrollY > 40 );
	};
	onScroll();
	window.addEventListener( 'scroll', onScroll, { passive: true } );

	// Projectfilter: knoppen linken naar #f-<dimensie>-<slug> (of -alle),
	// kaarten dragen de klassen ef-f-<dimensie>-<slug>.
	document.querySelectorAll( '.ef-filter-wrap' ).forEach( function ( wrap ) {
		var section = wrap.parentElement;
		var grid = section && section.querySelector( '.ef-filter-grid' );
		var empty = section && section.querySelector( '.ef-filter-empty' );
		if ( ! grid ) {
			return;
		}
		var active = {};

		var apply = function () {
			var shown = 0;
			Array.prototype.forEach.call( grid.children, function ( card ) {
				var match = Object.keys( active ).every( function ( dim ) {
					return active[ dim ] === 'alle' || card.classList.contains( 'ef-f-' + dim + '-' + active[ dim ] );
				} );
				card.classList.toggle( 'ef-filter-hidden', ! match );
				if ( match ) {
					shown++;
				}
			} );
			if ( empty ) {
				empty.style.display = shown ? 'none' : 'block';
			}
		};

		wrap.querySelectorAll( '.ef-filter-buttons a[href^="#f-"]' ).forEach( function ( link ) {
			var parts = link.getAttribute( 'href' ).slice( 3 ).split( '-' );
			var dim = parts.shift();
			var value = parts.join( '-' );
			link.setAttribute( 'role', 'button' );
			if ( link.parentElement.classList.contains( 'is-active' ) ) {
				active[ dim ] = value;
				link.setAttribute( 'aria-pressed', 'true' );
			} else {
				link.setAttribute( 'aria-pressed', 'false' );
			}
			link.addEventListener( 'click', function ( event ) {
				event.preventDefault();
				active[ dim ] = value;
				link.closest( '.ef-filter-buttons' ).querySelectorAll( '.wp-block-button' ).forEach( function ( btn ) {
					var on = btn === link.parentElement;
					btn.classList.toggle( 'is-active', on );
					btn.querySelector( 'a' ).setAttribute( 'aria-pressed', on ? 'true' : 'false' );
				} );
				apply();
			} );
		} );
	} );

	var reduce = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
	if ( reduce || ! ( 'IntersectionObserver' in window ) ) {
		return;
	}

	var items = document.querySelectorAll(
		'.is-style-card, .is-style-card-outline, .ef-timeline > .wp-block-group, .ef-stats > .wp-block-group, .ef-reveal'
	);
	if ( ! items.length ) {
		return;
	}

	root.classList.add( 'ef-js' );

	var observer = new IntersectionObserver(
		function ( entries ) {
			entries.forEach( function ( entry ) {
				if ( entry.isIntersecting ) {
					entry.target.classList.add( 'is-visible' );
					observer.unobserve( entry.target );
				}
			} );
		},
		{ rootMargin: '0px 0px -10% 0px', threshold: 0.1 }
	);

	items.forEach( function ( el ) {
		el.classList.add( 'ef-reveal-item' );
		// Stagger binnen een rij (0.08s, zoals de Next.js-site).
		var siblings = el.parentElement ? Array.prototype.indexOf.call( el.parentElement.children, el ) : 0;
		el.style.transitionDelay = Math.min( siblings, 5 ) * 0.08 + 's';
		observer.observe( el );
	} );
} )();
