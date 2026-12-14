document.addEventListener("DOMContentLoaded", () => {
	const body = document.documentElement;
	const hthemeInputs = document.querySelectorAll(".js--htheme-input");

	function applyTheme(theme, save = true) {
		body.classList.remove("dark-theme", "light-theme");
		body.classList.add(theme + "-theme");
		if (save) {
			document.cookie = "theme=" + theme + ";path=/;max-age=31536000";
		}
		hthemeInputs.forEach(input => {
			input.checked = (theme === "dark");
		});
	}

	hthemeInputs.forEach(input => {
		input.addEventListener("change", () => {
			applyTheme(input.checked ? "dark" : "light");
		});
	});


	function checkScroll() {
		const scrollPosition = window.scrollY;
		const blockHeader = document.querySelector('.js--nheader');
		if (blockHeader) {
			if ( scrollPosition>0 ) {
				blockHeader.classList.add('header__fixed')
			} else {
				blockHeader.classList.remove('header__fixed')
			}
		}
	}

	checkScroll()
	window.addEventListener('scroll', function () {
		checkScroll()
	})
	// /header scroll

	// Кнопка возврата наверх на страницах каталога: появляется после первого экрана.
	const catalogToTop = document.querySelector('[data-catalog-to-top]');
	if (catalogToTop) {
		const updateCatalogToTop = () => {
			catalogToTop.classList.toggle('is-visible', window.scrollY > window.innerHeight * 0.75);
		};

		updateCatalogToTop();
		window.addEventListener('scroll', updateCatalogToTop, { passive: true });
		catalogToTop.addEventListener('click', () => {
			window.scrollTo({ top: 0, behavior: 'smooth' });
		});
	}


const demoMenuButton = document.querySelector('.js--mobilemenu-btn');
const demoMenu = document.querySelector('.js--mobilemenu');
if (demoMenuButton && demoMenu) {
    demoMenu.id = 'demo-mobile-menu';
    demoMenuButton.setAttribute('aria-label', 'Меню');
    demoMenuButton.setAttribute('aria-controls', demoMenu.id);
    const setMenuOpen = (open) => {
        demoMenuButton.setAttribute('aria-expanded', String(open));
        demoMenuButton.classList.toggle('active', open);
        demoMenu.classList.toggle('mobilemenu__opened', open);
        demoMenuButton.closest('.header')?.classList.toggle('header__openmobmenu', open);
        document.body.classList.toggle('no-scroll', open);
    };
    setMenuOpen(false);
    demoMenuButton.addEventListener('click', () => setMenuOpen(demoMenuButton.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && demoMenuButton.getAttribute('aria-expanded') === 'true') {
            setMenuOpen(false);
            demoMenuButton.focus();
        }
    });
}

document.addEventListener('click', (event) => {
    if (event.target.closest('a[href="#"]')) event.preventDefault();
});
document.addEventListener('submit', (event) => event.preventDefault());
for (const form of document.querySelectorAll('form:not(.smartfilter)')) {
    for (const control of form.elements) control.disabled = true;
}

});
