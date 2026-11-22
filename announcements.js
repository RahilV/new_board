// Announcement banner animations. Shared by scoreboardV7.html,
// scoreboardInternational.html and scoreboardInternationalV2.html; uses the
// existing #queenPocketedMessage and #queenPocketedText elements.
//
// Every announcement plays the same quiet sequence: the banner drifts into
// place, a small coin emblem draws itself (ring, then the coin fills, then its
// symbol), the letters settle and fine rules extend either side of the text.
// Only the emblem differs by type.

// How long a banner stays on screen before it starts to fade out.
const ANNOUNCE_HOLD_MS = 5000;
const ANNOUNCE_EASE = 'cubic-bezier(0.2, 0.7, 0.2, 1)';

// The emblem for each announcement type: the coin's colours (light to dark)
// and the line-art symbol drawn on it (in a 48x48 box).
const ANNOUNCE_EMBLEMS = {
	queen: {
		// A crown.
		disc: ['#ef5350', '#b71c1c'],
		symbol: 'M15.5 29.5 L17 19.5 L21 24.5 L24 16.5 L27 24.5 L31 19.5 L32.5 29.5 Z',
		symbolColour: '#ffe9b0',
	},
	winner: {
		// A trophy.
		disc: ['#ffe082', '#c99a06'],
		symbol: 'M18 16h12v4a6 6 0 0 1-12 0z M18 17.5h-2.5a2.5 2.5 0 0 0 2.5 4.5 M30 17.5h2.5a2.5 2.5 0 0 1-2.5 4.5 M24 26v4 M20 31.5h8',
		symbolColour: '#ffffff',
	},
	whiteSlam: {
		// A white carrom coin with its inner ring.
		disc: ['#ffffff', '#c9d1dd'],
		symbol: 'M24 13a11 11 0 1 1 0 22a11 11 0 1 1 0-22',
		symbolColour: '#8c96a8',
	},
	blackSlam: {
		// A black carrom coin with a gold inner ring.
		disc: ['#4a4a4a', '#0c0c0c'],
		symbol: 'M24 13a11 11 0 1 1 0 22a11 11 0 1 1 0-22',
		symbolColour: '#d4af37',
	},
};

let announceCurrent = null;

function announcePrefersReducedMotion() {
	return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Stops whatever banner is playing and removes what it added, so a new
// announcement always starts clean, even mid-animation.
function announceClear(banner) {
	if (!announceCurrent) return;
	clearTimeout(announceCurrent.timer);
	announceCurrent.animations.forEach((a) => a.cancel());
	announceCurrent.extras.forEach((el) => el.remove());
	banner.classList.remove('show');
	announceCurrent = null;
}

// type: queen, winner, whiteSlam or blackSlam. side ('left' or 'right') is
// where the player sits on screen; kept for future use.
function playAnnouncement(type, text, side) {
	const banner = document.getElementById('queenPocketedMessage');
	const textEl = document.getElementById('queenPocketedText');
	if (!banner || !textEl) return;

	announceClear(banner);
	const run = { timer: null, animations: [], extras: [] };
	announceCurrent = run;

	const animate = (el, keyframes, options) => {
		const a = el.animate(keyframes, options);
		run.animations.push(a);
		return a;
	};
	const addBefore = (el, reference) => {
		reference.parentNode.insertBefore(el, reference);
		run.extras.push(el);
		return el;
	};
	const make = (className) => {
		const el = document.createElement('i');
		el.className = className;
		return el;
	};

	textEl.textContent = text;
	banner.classList.add('show');

	const base = 'translateX(-50%)';
	const reduced = announcePrefersReducedMotion();

	const emblemSpec = ANNOUNCE_EMBLEMS[type];
	if (emblemSpec) {
		// [rule] (emblem) text [rule]
		const ruleLeft = addBefore(make('announceRule left'), textEl);
		const emblem = addBefore(makeEmblem(emblemSpec), textEl);
		const ruleRight = addBefore(make('announceRule right'), textEl.nextSibling);

		if (reduced) {
			fadeIn(250);
		} else {
			// The banner drifts down into place.
			animate(banner, [
				{ opacity: 0, transform: `${base} translateY(-8px)` },
				{ opacity: 1, transform: `${base} translateY(0)` },
			], { duration: 600, easing: ANNOUNCE_EASE });

			// The emblem draws itself: ring, then the coin fills, then its symbol.
			const ring = emblem.querySelector('.qRing');
			const disc = emblem.querySelector('.qDisc');
			const crown = emblem.querySelector('.qCrown');
			animate(ring, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }],
				{ duration: 700, delay: 200, easing: 'cubic-bezier(0.45, 0, 0.2, 1)', fill: 'backwards' });
			animate(disc, [
				{ opacity: 0, transform: 'scale(0.3)' },
				{ opacity: 1, transform: 'scale(1)' },
			], { duration: 550, delay: 650, easing: ANNOUNCE_EASE, fill: 'backwards' });
			animate(crown, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }],
				{ duration: 650, delay: 1000, easing: 'cubic-bezier(0.45, 0, 0.2, 1)', fill: 'backwards' });

			// The letters start slightly spread and settle.
			const tracking = getComputedStyle(textEl).letterSpacing;
			const settle = animate(textEl, [
				{ opacity: 0, letterSpacing: '0.18em' },
				{ opacity: 1, letterSpacing: tracking === 'normal' ? '0px' : tracking },
			], { duration: 1100, delay: 250, easing: ANNOUNCE_EASE, fill: 'backwards' });
			// Chrome (and OBS, which uses it) can skip redrawing the text when this
			// animation ends, leaving it invisible. A tiny style change forces the
			// redraw.
			settle.finished.then(() => {
				if (announceCurrent !== run) return;
				textEl.style.outline = '0px solid transparent';
				requestAnimationFrame(() => { textEl.style.outline = ''; });
			}).catch(() => {});

			// The rules extend outward from the text.
			[ruleLeft, ruleRight].forEach((rule) => {
				animate(rule, [
					{ opacity: 0, transform: 'scaleX(0)' },
					{ opacity: 1, transform: 'scaleX(1)' },
				], { duration: 900, delay: 700, easing: ANNOUNCE_EASE, fill: 'backwards' });
			});

			// A board win gets a celebration: party poppers at both ends.
			if (type === 'winner') playPoppers();
		}
	} else {
		fadeIn(400);
	}

	run.timer = setTimeout(() => {
		const exit = animate(banner, [
			{ opacity: 1, transform: `${base} translateY(0)` },
			{ opacity: 0, transform: `${base} translateY(-4px)` },
		], { duration: 450, easing: 'ease-in', fill: 'forwards' });
		exit.onfinish = () => {
			if (announceCurrent === run) announceClear(banner);
		};
	}, ANNOUNCE_HOLD_MS);

	// Two party poppers, one at each end of the banner: a quick flash, then
	// confetti and streamers burst up and inward and drift down. The pieces sit
	// in their own layer above everything, so they show over the scoreboard.
	function playPoppers() {
		const rect = banner.getBoundingClientRect();
		const layer = document.createElement('div');
		layer.className = 'confettiLayer';
		document.body.appendChild(layer);
		run.extras.push(layer);

		const colours = ['#ffd54f', '#ffffff', '#ff5a52', '#4fc3f7', '#69f0ae', '#ffb300'];
		const shapes = ['piece', 'piece', 'dot', 'streamer'];
		const originY = rect.top + rect.height / 2;
		const popAt = 650;

		[
			{ x: rect.left + 24, dir: 1 },
			{ x: rect.right - 24, dir: -1 },
		].forEach((popper) => {
			const flash = document.createElement('i');
			flash.className = 'popFlash';
			flash.style.left = `${popper.x}px`;
			flash.style.top = `${originY}px`;
			layer.appendChild(flash);
			animate(flash, [
				{ opacity: 0, transform: 'translate(-50%, -50%) scale(0.2)' },
				{ opacity: 1, transform: 'translate(-50%, -50%) scale(1)', offset: 0.3 },
				{ opacity: 0, transform: 'translate(-50%, -50%) scale(1.6)' },
			], { duration: 450, delay: popAt, easing: 'ease-out', fill: 'both' });

			for (let i = 0; i < 34; i++) {
				const shape = shapes[i % shapes.length];
				const piece = document.createElement('i');
				piece.className = `confetti ${shape}`;
				piece.style.left = `${popper.x}px`;
				piece.style.top = `${originY}px`;
				piece.style.background = colours[Math.floor(Math.random() * colours.length)];
				layer.appendChild(piece);

				// Up and inward, then a slow fall with a little sideways drift.
				const angle = (15 + Math.random() * 60) * (Math.PI / 180);
				const speed = 140 + Math.random() * 230;
				const dx = Math.cos(angle) * speed * popper.dir;
				const dy = -Math.sin(angle) * speed;
				const fall = 200 + Math.random() * 180;
				const drift = (Math.random() - 0.5) * 80;
				const spin = (Math.random() < 0.5 ? -1 : 1) * (360 + Math.random() * 540);
				animate(piece, [
					{ opacity: 1, transform: 'translate(-50%, -50%) rotate(0deg) scale(0.6)' },
					{ opacity: 1, transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${spin * 0.4}deg) scale(1)`, offset: 0.28 },
					{ opacity: 1, transform: `translate(calc(-50% + ${dx * 1.15 + drift * 0.5}px), calc(-50% + ${dy + fall * 0.5}px)) rotate(${spin * 0.75}deg) scale(1)`, offset: 0.65 },
					{ opacity: 0, transform: `translate(calc(-50% + ${dx * 1.25 + drift}px), calc(-50% + ${dy + fall}px)) rotate(${spin}deg) scale(0.9)` },
				], {
					duration: 1900 + Math.random() * 900,
					delay: popAt + Math.random() * 120,
					easing: 'cubic-bezier(0.15, 0.6, 0.35, 1)',
					fill: 'both',
				});
			}
		});
	}

	function makeEmblem(spec) {
		const gradientId = 'announceDisc-' + type;
		const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
		svg.setAttribute('class', 'queenEmblem');
		svg.setAttribute('viewBox', '0 0 48 48');
		svg.setAttribute('aria-hidden', 'true');
		svg.innerHTML =
			'<defs><radialGradient id="' + gradientId + '" cx="38%" cy="32%" r="75%">' +
			'<stop offset="0%" stop-color="' + spec.disc[0] + '"></stop>' +
			'<stop offset="100%" stop-color="' + spec.disc[1] + '"></stop>' +
			'</radialGradient></defs>' +
			'<circle class="qRing" cx="24" cy="24" r="21" pathLength="1"></circle>' +
			'<circle class="qDisc" cx="24" cy="24" r="16" fill="url(#' + gradientId + ')"></circle>' +
			'<path class="qCrown" pathLength="1" stroke="' + spec.symbolColour + '" d="' + spec.symbol + '"></path>';
		return svg;
	}

	function fadeIn(duration) {
		animate(banner, [{ opacity: 0, transform: base }, { opacity: 1, transform: base }], { duration, easing: 'ease-out' });
	}
}
