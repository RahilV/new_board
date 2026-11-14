// Announcement banner animations. Shared by scoreboardV7.html and
// scoreboardInternational.html; uses the existing #queenPocketedMessage and
// #queenPocketedText elements.
//
//   queen      soft drift in, letters settle, a small queen coin and a hairline
//   others     a plain fade (to be designed one at a time)

// How long a banner stays on screen before it starts to fade out.
const ANNOUNCE_HOLD_MS = 5000;
const ANNOUNCE_EASE = 'cubic-bezier(0.2, 0.7, 0.2, 1)';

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

// side ('left' or 'right') is where the player sits on screen; kept for the
// announcement types still to be designed.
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

	if (type === 'queen') {
		// [rule] (emblem) text [rule]
		const ruleLeft = addBefore(make('announceRule left'), textEl);
		const emblem = addBefore(makeQueenEmblem(), textEl);
		const ruleRight = addBefore(make('announceRule right'), textEl.nextSibling);

		if (reduced) {
			fadeIn(250);
		} else {
			// The banner drifts down into place.
			animate(banner, [
				{ opacity: 0, transform: `${base} translateY(-8px)` },
				{ opacity: 1, transform: `${base} translateY(0)` },
			], { duration: 600, easing: ANNOUNCE_EASE });

			// The emblem draws itself: ring, then the coin fills, then the crown.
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
			animate(textEl, [
				{ opacity: 0, letterSpacing: '0.18em' },
				{ opacity: 1, letterSpacing: tracking === 'normal' ? '0px' : tracking },
			], { duration: 1100, delay: 250, easing: ANNOUNCE_EASE, fill: 'backwards' });

			// The rules extend outward from the text.
			[ruleLeft, ruleRight].forEach((rule) => {
				animate(rule, [
					{ opacity: 0, transform: 'scaleX(0)' },
					{ opacity: 1, transform: 'scaleX(1)' },
				], { duration: 900, delay: 700, easing: ANNOUNCE_EASE, fill: 'backwards' });
			});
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

	function makeQueenEmblem() {
		const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
		svg.setAttribute('class', 'queenEmblem');
		svg.setAttribute('viewBox', '0 0 48 48');
		svg.setAttribute('aria-hidden', 'true');
		svg.innerHTML =
			'<defs><radialGradient id="queenDiscGradient" cx="38%" cy="32%" r="75%">' +
			'<stop offset="0%" stop-color="#ef5350"></stop>' +
			'<stop offset="100%" stop-color="#b71c1c"></stop>' +
			'</radialGradient></defs>' +
			'<circle class="qRing" cx="24" cy="24" r="21" pathLength="1"></circle>' +
			'<circle class="qDisc" cx="24" cy="24" r="16"></circle>' +
			'<path class="qCrown" pathLength="1" d="M15.5 29.5 L17 19.5 L21 24.5 L24 16.5 L27 24.5 L31 19.5 L32.5 29.5 Z"></path>';
		return svg;
	}

	function fadeIn(duration) {
		animate(banner, [{ opacity: 0, transform: base }, { opacity: 1, transform: base }], { duration, easing: 'ease-out' });
	}
}
