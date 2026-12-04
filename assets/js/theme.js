/**
 * Enforcement: effecten van de HTML-site.
 * - header krijgt schaduw bij scrollen
 * - woord-voor-woord inloop van de home hero
 * - doorlopende logoslider
 * - zachte lichtvlek die de cursor volgt
 * Zonder JavaScript blijft alle inhoud zichtbaar; de teksten zelf staan in de editor.
 */
( function () {
	var root = document.documentElement;
	var reduceMotion = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;

	// Header-schaduw
	var onScroll = function () {
		root.classList.toggle( 'ef-scrolled', window.scrollY > 8 );
	};
	onScroll();
	document.addEventListener( 'scroll', onScroll, { passive: true } );

	// Woord-voor-woord inloop: elk woord krijgt een eigen vertraging.
	// Geneste opmaak (zoals de groene tekst in de kop) blijft behouden.
	var wrapWords = function ( el, start, step ) {
		var delay = start;
		var walk = function ( node ) {
			Array.prototype.slice.call( node.childNodes ).forEach( function ( child ) {
				if ( child.nodeType === 1 ) {
					walk( child );
					return;
				}
				if ( child.nodeType !== 3 || ! child.textContent.trim() ) {
					return;
				}
				var frag = document.createDocumentFragment();
				child.textContent.split( /(\s+)/ ).forEach( function ( part ) {
					if ( ! part ) {
						return;
					}
					if ( /^\s+$/.test( part ) ) {
						frag.appendChild( document.createTextNode( part ) );
						return;
					}
					var span = document.createElement( 'span' );
					span.className = 'ef-word';
					span.style.animationDelay = delay + 'ms';
					span.textContent = part;
					frag.appendChild( span );
					delay += step;
				} );
				node.replaceChild( frag, child );
			} );
		};
		walk( el );
		return delay;
	};

	var hero = document.querySelector( '.ef-hero' );
	if ( hero && ! reduceMotion ) {
		var d = 300;
		var eyebrow = hero.querySelector( '.ef-eyebrow' );
		var title = hero.querySelector( 'h1' );
		var lead = hero.querySelector( '.ef-lead' );
		var buttons = hero.querySelector( '.wp-block-buttons' );
		if ( eyebrow ) {
			d = wrapWords( eyebrow, d, 70 ) + 150;
		}
		if ( title ) {
			d = wrapWords( title, d, 90 ) + 250;
		}
		if ( lead ) {
			d = wrapWords( lead, d, 45 ) + 200;
		}
		if ( buttons ) {
			buttons.classList.add( 'ef-word' );
			buttons.style.display = 'flex';
			buttons.style.animationDelay = d + 'ms';
		}
	}

	// Logoslider: rij verdubbelen zodat de band naadloos doorloopt.
	document.querySelectorAll( '.ef-marquee' ).forEach( function ( track ) {
		if ( track.parentElement.classList.contains( 'ef-marquee-wrap' ) ) {
			return;
		}
		var wrap = document.createElement( 'div' );
		wrap.className = 'ef-marquee-wrap alignfull';
		track.parentNode.insertBefore( wrap, track );
		wrap.appendChild( track );
		// Bewegende band: lazy loading zou logo's buiten beeld te laat tonen.
		track.querySelectorAll( 'img' ).forEach( function ( img ) {
			img.loading = 'eager';
		} );
		Array.prototype.slice.call( track.children ).forEach( function ( item ) {
			var clone = item.cloneNode( true );
			clone.setAttribute( 'aria-hidden', 'true' );
			clone.querySelectorAll( 'img' ).forEach( function ( img ) {
				img.setAttribute( 'alt', '' );
			} );
			track.appendChild( clone );
		} );
	} );

	// Cursor-spotlight: groen op donkere vlakken, navy-blauw op lichte vlakken.
	if ( reduceMotion || window.matchMedia( '(hover: none), (pointer: coarse)' ).matches ) {
		return;
	}

	var spot = document.createElement( 'div' );
	spot.id = 'ef-cursor-spotlight';
	spot.setAttribute( 'aria-hidden', 'true' );
	document.body.appendChild( spot );

	var GREEN_ON_DARK = 'rgba(124, 179, 36, 0.30)';
	var BLUE_ON_LIGHT = 'rgba(0, 0, 100, 0.22)';

	var colorAt = function ( x, y ) {
		var stack = document.elementsFromPoint( x, y );
		for ( var i = 0; i < stack.length; i++ ) {
			var node = stack[ i ];
			if ( node === spot ) {
				continue;
			}
			var style = window.getComputedStyle( node );
			var bg = style.backgroundColor;
			var hasGradient = style.backgroundImage && style.backgroundImage.indexOf( 'gradient' ) !== -1;
			if ( hasGradient && node.matches( '.ef-hero, .ef-cta' ) ) {
				return GREEN_ON_DARK;
			}
			var m = bg && bg.match( /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/ );
			if ( ! m || ( m[ 4 ] !== undefined && parseFloat( m[ 4 ] ) < 0.5 ) ) {
				continue;
			}
			var lum = ( 0.2126 * m[ 1 ] + 0.7152 * m[ 2 ] + 0.0722 * m[ 3 ] ) / 255;
			return lum < 0.35 ? GREEN_ON_DARK : BLUE_ON_LIGHT;
		}
		return null;
	};

	var raf = null;
	var lastX = 0;
	var lastY = 0;

	var update = function () {
		raf = null;
		var color = colorAt( lastX, lastY );
		spot.style.setProperty( '--sx', lastX + 'px' );
		spot.style.setProperty( '--sy', lastY + 'px' );
		if ( color ) {
			spot.style.setProperty( '--spot-color', color );
			spot.classList.add( 'is-active' );
		} else {
			spot.classList.remove( 'is-active' );
		}
	};

	window.addEventListener(
		'mousemove',
		function ( e ) {
			lastX = e.clientX;
			lastY = e.clientY;
			if ( raf === null ) {
				raf = window.requestAnimationFrame( update );
			}
		},
		{ passive: true }
	);

	document.addEventListener( 'mouseleave', function () {
		spot.classList.remove( 'is-active' );
	} );
} )();

/*
 * Google Maps op de contactpagina pas laden na een klik, zodat Google zonder
 * toestemming geen cookies plaatst. Zonder JavaScript opent de knop de kaart
 * gewoon op Google Maps zelf.
 */
( function () {
	document.addEventListener( 'click', function ( e ) {
		var link = e.target.closest( '.ef-map-load a' );
		if ( ! link ) {
			return;
		}
		var map = link.closest( '.ef-map' );
		var url;
		try {
			url = new URL( link.href );
		} catch ( err ) {
			return;
		}
		if ( ! map || url.hostname !== 'www.google.com' ) {
			return;
		}
		e.preventDefault();
		var address = url.searchParams.get( 'q' ) || '';
		var frame = document.createElement( 'iframe' );
		frame.src = 'https://www.google.com/maps?q=' + encodeURIComponent( address ) + '&output=embed';
		frame.title = ( 0 === ( document.documentElement.lang || '' ).indexOf( 'en' ) ? 'Map showing the location ' : 'Kaart met locatie ' ) + address;
		frame.loading = 'lazy';
		frame.referrerPolicy = 'no-referrer-when-downgrade';
		map.replaceChildren( frame );
		map.classList.add( 'is-loaded' );
	} );
} )();

/**
 * Taalwisselaar ook onderaan het mobiele menu (zoals de HTML-site): de
 * vlaggen uit de kop worden gekopieerd naar het menu-overlay.
 */
( function () {
	var header = document.querySelector( '.ef-site-header' );
	if ( ! header ) {
		return;
	}
	var flags = header.querySelector( '.ef-lang' );
	var target = header.querySelector( '.wp-block-navigation__responsive-container-content' );
	if ( ! flags || ! target ) {
		return;
	}
	var copy = flags.cloneNode( true );
	copy.removeAttribute( 'id' );
	copy.classList.add( 'ef-lang--menu' );
	target.appendChild( copy );
}() );
