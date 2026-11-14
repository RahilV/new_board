// Searchable dropdown for the country inputs on the
// International scoreboard. It enhances an existing <input> rather than
// replacing it, so the page's listeners, undo snapshots and swap logic keep
// working on the same element. Typed values that aren't in the list are allowed.
//
// The list is appended to <body> because #inputSection has overflow: hidden
// and a transform, which would clip anything positioned inside it.

// options: [{ name, code?, aliases? }] - a code means the option has a flag.
function findLocationOption(options, value) {
	const wanted = value.trim().toLowerCase();
	if (!wanted) return null;
	return options.find((option) =>
		option.name.toLowerCase() === wanted ||
		(option.aliases || []).some((alias) => alias.toLowerCase() === wanted)
	) || null;
}

function locationFlagUrl(code) {
	return `locations/flags/${code}.svg`;
}

// Square versions, designed for round crops (the scoreboard's corner badges).
function locationRoundFlagUrl(code) {
	return `locations/flags-1x1/${code}.svg`;
}

function attachLocationPicker(input, options) {
	const showsFlags = options.some((option) => option.code);

	input.setAttribute('autocomplete', 'off');
	input.setAttribute('role', 'combobox');
	input.setAttribute('aria-autocomplete', 'list');
	input.setAttribute('aria-expanded', 'false');

	const wrapper = document.createElement('div');
	wrapper.className = 'locationPicker';
	input.parentNode.insertBefore(wrapper, input);
	wrapper.appendChild(input);

	const caret = document.createElement('span');
	caret.className = 'locationPickerCaret';
	caret.setAttribute('aria-hidden', 'true');
	wrapper.appendChild(caret);

	let inputFlag = null;
	if (showsFlags) {
		wrapper.classList.add('hasFlagSlot');
		inputFlag = document.createElement('img');
		inputFlag.className = 'locationPickerInputFlag';
		inputFlag.alt = '';
		inputFlag.hidden = true;
		wrapper.appendChild(inputFlag);
	}

	const list = document.createElement('ul');
	list.className = 'locationPickerList';
	list.setAttribute('role', 'listbox');
	list.hidden = true;
	document.body.appendChild(list);

	let visibleOptions = [];
	let activeIndex = -1;

	function isOpen() {
		return !list.hidden;
	}

	function setActive(index, scroll) {
		const items = list.children;
		if (items[activeIndex]) items[activeIndex].classList.remove('active');
		activeIndex = index;
		if (items[activeIndex]) {
			items[activeIndex].classList.add('active');
			if (scroll) items[activeIndex].scrollIntoView({ block: 'nearest' });
		}
	}

	function render(filterText) {
		const needle = filterText.trim().toLowerCase();
		visibleOptions = !needle ? options : options.filter((option) =>
			option.name.toLowerCase().includes(needle) ||
			(option.aliases || []).some((alias) => alias.toLowerCase().includes(needle))
		);

		list.textContent = '';
		activeIndex = -1;
		visibleOptions.forEach((option, index) => {
			const item = document.createElement('li');
			item.setAttribute('role', 'option');
			if (option.code) {
				const flag = document.createElement('img');
				flag.src = locationFlagUrl(option.code);
				flag.alt = '';
				flag.loading = 'lazy';
				item.appendChild(flag);
			}
			item.appendChild(document.createTextNode(option.name));
			item.addEventListener('click', () => choose(index));
			list.appendChild(item);
		});

		if (!visibleOptions.length) {
			const empty = document.createElement('li');
			empty.className = 'locationPickerEmpty';
			empty.textContent = 'Not on the list: your typed text will be used';
			list.appendChild(empty);
		}
	}

	function position() {
		const rect = input.getBoundingClientRect();
		const margin = 8;
		const below = window.innerHeight - rect.bottom - margin;
		const above = rect.top - margin;
		const openUp = below < 300 && above > below;

		list.style.left = `${rect.left}px`;
		list.style.width = `${Math.max(rect.width, 280)}px`;
		list.style.maxHeight = `${Math.min(280, openUp ? above : below)}px`;
		list.style.top = openUp ? '' : `${rect.bottom + 4}px`;
		list.style.bottom = openUp ? `${window.innerHeight - rect.top + 4}px` : '';
	}

	function open(filterText) {
		render(filterText);
		list.hidden = false;
		input.setAttribute('aria-expanded', 'true');
		position();
		if (!filterText) {
			const currentIndex = visibleOptions.indexOf(findLocationOption(options, input.value));
			if (currentIndex >= 0) setActive(currentIndex, true);
			else list.scrollTop = 0;
		}
	}

	function close() {
		list.hidden = true;
		input.setAttribute('aria-expanded', 'false');
	}

	function choose(index) {
		const option = visibleOptions[index];
		if (!option) return;
		input.value = option.name;
		input.dispatchEvent(new Event('input', { bubbles: true }));
		close();
	}

	function refreshInputFlag() {
		if (!inputFlag) return;
		const option = findLocationOption(options, input.value);
		inputFlag.hidden = !(option && option.code);
		if (option && option.code) inputFlag.src = locationFlagUrl(option.code);
	}

	// Keeps focus in the input, so a click on a row or the scrollbar doesn't
	// blur it and close the list before the click lands.
	list.addEventListener('mousedown', (event) => event.preventDefault());

	input.addEventListener('focus', () => open(''));
	input.addEventListener('click', () => {
		if (!isOpen()) open('');
	});
	input.addEventListener('blur', close);

	input.addEventListener('input', (event) => {
		refreshInputFlag();
		// Swap and undo also fire 'input' on this element. Only real typing
		// should open the list.
		if (event.isTrusted) open(input.value);
	});

	input.addEventListener('keydown', (event) => {
		if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			event.preventDefault();
			if (!isOpen()) open('');
			if (!visibleOptions.length) return;
			const step = event.key === 'ArrowDown' ? 1 : -1;
			const count = visibleOptions.length;
			const start = activeIndex === -1 && step === -1 ? 0 : activeIndex;
			setActive((start + step + count) % count, true);
		} else if (event.key === 'Enter' && isOpen()) {
			event.preventDefault();
			if (activeIndex >= 0) choose(activeIndex);
			else close();
		} else if (event.key === 'Escape' && isOpen()) {
			event.preventDefault();
			close();
		}
	});

	window.addEventListener('resize', () => {
		if (isOpen()) position();
	});
}

// Shrinks long on-stream text (e.g. "Dadra and Nagar Haveli and Daman and Diu")
// until it fits its box. CSS ellipsizes anything still too long at minSize.
function fitLocationText(element, maxSize = 18, minSize = 10) {
	for (let size = maxSize; size >= minSize; size--) {
		element.style.setProperty('font-size', `${size}px`, 'important');
		if (element.scrollWidth <= element.clientWidth) return;
	}
}
