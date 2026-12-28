// Comfort only: search and filters, sorting, and which section you are in. The site works without this file.
(function () {
	'use strict';
	var all = function (what, where) { return Array.from((where || document).querySelectorAll(what)); };

	// ---- Bestiary: search and filters ----
	var finder = document.querySelector('.finder');
	if (finder) {
		var search = finder.querySelector('input'), found = document.querySelector('.found'), tiles = all('.tiles > li'), realms = all('.index section');
		var chosen = { tier: 'all', kind: 'all' };
		var plain = function (text) { return text.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, ''); };
		var show = function () {
			var words = plain(search.value).split(' ').filter(Boolean), count = 0;
			tiles.forEach(function (tile) {
				var names = plain(tile.dataset.names);
				var fits = (chosen.tier === 'all' || tile.dataset.tier === chosen.tier) && (chosen.kind === 'all' || tile.dataset.kind === chosen.kind)
					&& words.every(function (word) { return names.indexOf(word) >= 0; });
				tile.hidden = !fits;
				if (fits) count++;
			});
			realms.forEach(function (realm) { realm.hidden = !realm.querySelector('.tiles > li:not([hidden])'); });
			found.textContent = count === 0 ? 'No creature found. Try a shorter name or another filter.' : count === 1 ? '1 creature' : count + ' creatures';
		};
		search.addEventListener('input', show);
		all('button[data-set]', finder).forEach(function (button) {
			button.addEventListener('click', function () {
				chosen[button.dataset.set] = button.dataset.value;
				all('button[data-set=' + button.dataset.set + ']', finder).forEach(function (other) { other.setAttribute('aria-pressed', String(other === button)); });
				show();
			});
		});
		finder.hidden = false;
		show();
		// Whoever opens an entry goes on reading there, also with a screen reader
		var arrive = function () {
			var entry = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
			if (entry && entry.classList.contains('entry')) entry.focus({ preventScroll: true });
		};
		window.addEventListener('hashchange', arrive);
		window.addEventListener('load', arrive);
	}

	// ---- Dungeon: sort the tables ----
	all('.goods').forEach(function (table) {
		var body = table.tBodies[0], heads = all('thead th', table);
		[['name', 0, 'ascending'], ['chance', 2, 'descending']].forEach(function (sort) {
			var head = heads[sort[1]], button = document.createElement('button');
			button.type = 'button'; button.textContent = head.textContent; head.textContent = ''; head.appendChild(button);
			button.addEventListener('click', function () {
				var way = head.getAttribute('aria-sort') === sort[2] ? (sort[2] === 'ascending' ? 'descending' : 'ascending') : sort[2], sign = way === 'ascending' ? 1 : -1;
				heads.forEach(function (h) { h.removeAttribute('aria-sort'); });
				head.setAttribute('aria-sort', way);
				Array.from(body.rows).sort(function (a, b) {
					return sign * (sort[0] === 'name' ? a.cells[0].textContent.localeCompare(b.cells[0].textContent) : a.dataset.chance - b.dataset.chance);
				}).forEach(function (row) { body.appendChild(row); });
			});
		});
	});

	// ---- Dungeon: mark the section you are reading ----
	var links = all('.sections a');
	if (links.length && 'IntersectionObserver' in window) {
		var strip = document.querySelector('.sections ul');
		var watch = new IntersectionObserver(function (seen) {
			seen.forEach(function (one) {
				if (!one.isIntersecting) return;
				links.forEach(function (link) {
					var here = link.hash === '#' + one.target.id;
					if (here) { link.setAttribute('aria-current', 'true'); strip.scrollLeft = link.offsetLeft - strip.clientWidth / 3; } else link.removeAttribute('aria-current');
				});
			});
		}, { rootMargin: '-35% 0px -60% 0px' });
		links.forEach(function (link) { var part = document.querySelector(link.hash); if (part) watch.observe(part); });
	}
})();
