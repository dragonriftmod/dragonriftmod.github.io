// Comfort only: opening what a link points at, sorting, and which section you are in. The site works without this file.
(function () {
	'use strict';
	var all = function (what, where) { return Array.from((where || document).querySelectorAll(what)); };

	// ---- A link to a creature opens it ----
	var arrive = function () {
		var one = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
		if (one && one.tagName === 'DETAILS') { one.open = true; one.scrollIntoView(); }
	};
	window.addEventListener('hashchange', arrive);
	window.addEventListener('load', arrive);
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
