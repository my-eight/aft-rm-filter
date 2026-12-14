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


	const inputLine = document.querySelectorAll('.js--form-input');

if (inputLine) {
	Array.prototype.forEach.call(inputLine, (input) => {

		input.onfocus = function() {
			input.classList.add('active')
			input.classList.remove('inputfull')
			if (input.closest('div').classList.contains('form__double__first')) {
				input.closest('div').classList.add('active')
			}
		}
		input.onblur = function() {
			if (!input.value.length) {
				input.classList.remove('inputfull')
				input.classList.remove('active')
				if (input.closest('div').classList.contains('form__double__first')) {
					input.closest('div').classList.remove('active')
				}
			} else {
				input.classList.add('inputfull')
				if (input.closest('div').classList.contains('form__double__first')) {
					input.closest('div').classList.add('active')
				}
			}
		}

		// 23.06.2025
		input.oninput = function() {
			if (input.classList.contains('error')) {
				input.classList.remove('error')
				let nextText = input.nextElementSibling;
				nextText.classList.remove('active')
			}
		}
		// /23.06.2025

		if (!input.value.length) {
			input.classList.remove('inputfull')
			if (input.closest('div').classList.contains('form__double__first')) {
				input.closest('div').classList.remove('active')
			}
		} else {
			input.classList.add('inputfull')
			if (input.closest('div').classList.contains('form__double__first')) {
				input.closest('div').classList.add('active')
			}
		}
	})
}

const selectLabel = document.querySelectorAll('.js--select-label');

if (selectLabel) {
	Array.prototype.forEach.call(selectLabel, (btnOpen) => {
		btnOpen.addEventListener('click', function() {
			let selectWrap = btnOpen.closest('.js--select');
			if (!selectWrap.classList.contains('form__select__disabled')) {
				selectWrap.classList.toggle('active')
			}
		})
	})
}

const brandSearchInputs = document.querySelectorAll('[data-role="brand-filter-search"]');
brandSearchInputs.forEach((input) => {
	let desktopQuery = '';
	const filterBrands = (value) => {
		const query = value.trim().toLocaleLowerCase();
		const dropdown = input.closest('.js--select').querySelector('.form__select__dropdown');
		const options = dropdown.querySelectorAll('[data-role="brand-filter-option"]');
		const emptyMessage = dropdown.querySelector('[data-role="brand-filter-empty"]');
		let visibleOptions = 0;

		options.forEach((option) => {
			const matches = option.textContent.toLocaleLowerCase().includes(query);
			option.hidden = !matches;
			if (matches) {
				visibleOptions++;
			}
		});

		emptyMessage.hidden = visibleOptions !== 0;
	};
	input.addEventListener('input', () => {
		desktopQuery = input.value;
		filterBrands(desktopQuery);
	});
	input.addEventListener('catalog-picker-search', (event) => filterBrands(event.detail ?? desktopQuery));
});

const modelSearchInputs = document.querySelectorAll('[data-role="model-filter-search"]');
modelSearchInputs.forEach((input) => {
	const dropdown = input.closest('.js--select').querySelector('.form__select__dropdown');
	const groups = dropdown.querySelectorAll('[data-role="model-filter-group"]');
	const emptyMessage = dropdown.querySelector('[data-role="model-filter-empty"]');
	// The input also displays the selected models; only typing sets a search query.
	let desktopQuery = '';
	let mobileQuery = null;

	const refreshModels = () => {
		const query = mobileQuery ?? desktopQuery;
		const selectedBrands = Array.from(input.closest('.smartfilter').querySelectorAll('[data-role="brand-filter-option"] input:checked')).map((control) => control.id);
		let visibleOptions = 0;
		groups.forEach((group) => {
			let visibleInGroup = 0;
			const brandAllowed = selectedBrands.length === 0 || selectedBrands.includes(group.getAttribute('data-brand-control'));
			group.querySelectorAll('[data-role="model-filter-option"]').forEach((option) => {
				const label = option.querySelector('label');
				const available = label && !label.classList.contains('disabled');
				const visible = brandAllowed && available && option.textContent.toLocaleLowerCase().includes(query);
				option.hidden = !visible;
				if (visible) {
					visibleInGroup++;
					visibleOptions++;
				}
			});
			group.hidden = visibleInGroup === 0;
		});
		if (emptyMessage) emptyMessage.hidden = visibleOptions !== 0;
	};

	input.addEventListener('input', () => {
		desktopQuery = input.value.trim().toLocaleLowerCase();
		refreshModels();
	});
	input.addEventListener('catalog-picker-search', (event) => {
		mobileQuery = event.detail === null ? null : event.detail.trim().toLocaleLowerCase();
		refreshModels();
	});
    const form = input.closest('.smartfilter');
    form.addEventListener('change', (event) => {
        const control = event.target;
        if (control.hasAttribute('data-model-control')) {
            dropdown.querySelectorAll('[data-model-control]').forEach((copy) => {
                if (copy.name === control.name) copy.checked = control.checked;
            });
            textMultiple();
        }
        refreshModels();
    });
    form.addEventListener('input', (event) => {
        if (event.target.matches('[data-role="brand-filter-search"]')) refreshModels();
    });
	// SmartFilter changes label classes after AJAX; refresh groups once per mutation batch.
	const availabilityObserver = new MutationObserver(refreshModels);
	groups.forEach((group) => {
		group.querySelectorAll('[data-role="model-filter-option"] label').forEach((label) => {
			availabilityObserver.observe(label, { attributes: true, attributeFilter: ['class'] });
		});
	});
	refreshModels();
});
const selectClear = document.querySelectorAll('.js--select-clear');
selectClear.forEach((btnClear) => {
	btnClear.addEventListener('click', function() {
		const selectWrap = btnClear.closest('.js--select');
		const controls = selectWrap.querySelectorAll('.js--select-check, .js--select-radio');
		const label = selectWrap.querySelector('.js--select-label [data-role="brand-filter-search"], .js--select-label [data-role="model-filter-search"], .js--select-label span');

		controls.forEach((control) => {
			control.checked = false;
		});
		selectWrap.classList.remove('active');
		checkprogress();

		if (label) {
			if (label.matches('[data-role="brand-filter-search"], [data-role="model-filter-search"]')) {
				label.value = '';
				label.dispatchEvent(new Event('input', { bubbles: true }));
			} else if (label.hasAttribute('data-label')) {
				label.textContent = label.getAttribute('data-label');
			}
		}

	});
});
// Native search clearing must reset the selection as well as the search text.
// The synthetic input event from the "Any" button must not trigger another reset.
document.querySelectorAll('[data-role="brand-filter-search"], [data-role="model-filter-search"]').forEach((input) => {
    input.addEventListener('input', (event) => {
        if (!event.isTrusted) return;
        const selectWrap = input.closest('.js--select');
        if (input.value !== '') {
            if (!selectWrap.classList.contains('form__select__disabled')) {
                selectWrap.classList.add('active');
            }
            return;
        }
        const clearButton = selectWrap.querySelector('.js--select-clear');
        if (clearButton) clearButton.click();
    });
});
const selectClearInput = document.querySelectorAll('.js--select-clearinput');
if (selectClearInput) {
	Array.prototype.forEach.call(selectClearInput, (btnClearInput) => {
		btnClearInput.addEventListener('click', function() {
			let selectWrap = btnClearInput.closest('.js--select');
			let inputWrap = selectWrap.querySelector('.js--form-line');
			let input = selectWrap.querySelector('.js--form-input');

			selectWrap.classList.remove('active')
			inputWrap.classList.remove('active')
			input.value = ''

		})
	})
}

// multiple
	function checkprogress() {
		let checksWrap = document.querySelectorAll('.js--select');

		checksWrap.forEach((wrap) => {
			let checksTrue = wrap.querySelectorAll('input:checked');

			if (checksTrue.length > 0 ) {
				wrap.classList.add('dubleactive');

				let doubleselect = wrap.closest('.form__double__first');
				if (doubleselect) {
					doubleselect.classList.add('active');
				}
			} else {
				wrap.classList.remove('dubleactive');

				let doubleselect = wrap.closest('.form__double__first');
				if (doubleselect) {
					doubleselect.classList.remove('active');
				}
			}
		});
	}

	document.querySelectorAll('.js--select input').forEach((input) => {
		input.addEventListener('change', checkprogress);
	});

	checkprogress();


function setSelectLabelValue(label, value) {
	if (label.matches('[data-role="brand-filter-search"], [data-role="model-filter-search"]')) {
		label.value = value;
	} else {
		label.textContent = value;
	}
}

function textMultiple() {
	let checksWrap = document.querySelectorAll('.js--select');

	checksWrap.forEach(checkwrap => {
		let checksTrue = Array.from(checkwrap.querySelectorAll('.js--select-miltiple:checked'));
        const seenModels = new Set();
        checksTrue = checksTrue.filter((control) => {
            if (!control.hasAttribute('data-model-control')) return true;
            if (seenModels.has(control.name)) return false;
            seenModels.add(control.name);
            return true;
        });
		let checksLabel = checkwrap.querySelector('.js--select-label [data-role="brand-filter-search"], .js--select-label [data-role="model-filter-search"], .js--select-label span');

		if (checksTrue.length > 0 ) {

			let newText = '';

			checksTrue.forEach(check => {
				
				let ncheckWrap = check.closest('.js--select-wrap');
				let ncheckText = ncheckWrap.querySelector('.js--select-miltiple-text').textContent;
				if (ncheckText) {
					
					if ( newText == '' ) {
						ncheckText = ncheckText.replace(/\s+/g, '');

						newText = ncheckText
					} else {
						ncheckText = ncheckText.replace(/\s+/g, '');
						newText = newText + ', ' + ncheckText
					}
					 
					setSelectLabelValue(checksLabel, newText)
				} else {
					console.log('Не хватает класса для вывода текста')
				}

			})
		} else {
			let checknul = checkwrap.querySelector('.js--select-miltiple');

			if (checknul) {
				let checksLabelText = checksLabel.getAttribute("data-label");
				if (checksLabel.matches('[data-role="brand-filter-search"], [data-role="model-filter-search"]')) {
					setSelectLabelValue(checksLabel, '')
				} else {
					setSelectLabelValue(checksLabel, checksLabelText)
				}
			}
		}
	})
}

textMultiple()

let selectMultiple = document.querySelectorAll('.js--select-miltiple');
if (selectMultiple) {
	Array.prototype.forEach.call(selectMultiple, (ckeckBox) => {

		ckeckBox.addEventListener('change', function() {

			textMultiple()

		})
	})
}



document.addEventListener("click", function(e) {
	let selectsPopupOpened = document.querySelectorAll(".js--select.active");

	selectsPopupOpened.forEach(selectPopup => {
		let selectWrap = selectPopup.closest('.js--select');

		if (selectPopup && e.target !== selectPopup && !selectPopup.contains(e.target)) {
			selectWrap.classList.remove("active");

			checkprogress()
		}
	})
})
// dropdown

// check group
const groupsChecks = document.querySelectorAll('.js--checks-group');
if (groupsChecks) {

	groupsChecks.forEach(group => {
		let checkMaster = group.querySelector('.js--checks-group-master');
		let checksChild = group.querySelectorAll('.js--checks-group-child');
		let count = checksChild.length;

		checkMaster.addEventListener('click', function() {
			if (group.closest('.catalog-picker')) {
				const available = Array.from(checksChild).filter((control) => !control.closest('label').classList.contains('disabled'));
				const selectAll = available.some((control) => !control.checked);
				available.forEach((control) => {
					if (control.checked !== selectAll) control.click();
				});
				return;
			}
			if (checkMaster.checked) {

				checkMaster.classList.remove('check-hulf');
				Array.prototype.forEach.call(checksChild, (check) => {
					check.checked = true
					check.click();
				})
			} else {
				checkMaster.classList.remove('check-hulf');
				Array.prototype.forEach.call(checksChild, (check) => {
					check.checked = false
				})
			}
		})
		Array.prototype.forEach.call(checksChild, (check) => {
			check.addEventListener('click', function() {
				let countCheckeds = checkboxes(checksChild);

				if (countCheckeds==0) {
					checkMaster.checked = false
					checkMaster.classList.remove('check-hulf');
				}
				else if (countCheckeds < count && countCheckeds != 0) {
					checkMaster.checked = false
					checkMaster.classList.add('check-hulf');
				} else {
					checkMaster.checked = true
					checkMaster.classList.remove('check-hulf');
				}
			})
		})
	})

	function checkboxes(checks) {
        let count = 0;

        for (var i=0; i<checks.length; i++) {
           if (checks[i].type == "checkbox" && checks[i].checked == true){
              count++;
           }
        }
		return count;
	}
}


document.addEventListener('mouseover', function(event) {
		const thumb = event.target.closest('.js-gcard-thumb');
		if (!thumb) return;
		const card = thumb.closest('.js-gcard');
		if (!card) return;
		const thumbactive = card.querySelector('.js-gcard-thumb.active');
		if (thumbactive) thumbactive.classList.remove('active');
		thumb.classList.add('active');
	});

	document.addEventListener('mouseout', function(event) {
		const card = event.target.closest('.js-gcard');
		if (!card || (event.relatedTarget && card.contains(event.relatedTarget))) return;
		const thumbFirst = card.querySelector('.js-gcard-thumb-first');
		if (!thumbFirst) return;
		const thumbactive = card.querySelector('.js-gcard-thumb.active');
		if (thumbactive) thumbactive.classList.remove('active');
		thumbFirst.classList.add('active');
	});
	// /catalog images


let sliderСatalog__card = document.querySelectorAll('.js--catalog__card__img-slider');

sliderСatalog__card.forEach(sliderСatalog__card => {
	if(sliderСatalog__card) {
		const Сatalog__cardSwiper = new Swiper(sliderСatalog__card, {
			loop: false,
			init: false,
			spaceBetween: 10,
			slidesPerView: 'auto',
			navigation: {
				nextEl: '.js--gallery-next',
				prevEl: '.js--gallery-prev',
			},
		})
		Сatalog__cardSwiper.init();
	};
});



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

const mobileCatalogFilter = window.matchMedia('(max-width: 991px)');

function trackCatalogViewport(dialog) {
    const viewport = window.visualViewport;
    const fit = () => {
        dialog.style.setProperty('--catalog-picker-height', viewport.height + 'px');
        dialog.style.setProperty('--catalog-picker-top', viewport.offsetTop + 'px');
    };
    if (viewport) {
        fit();
        viewport.addEventListener('resize', fit);
        viewport.addEventListener('scroll', fit);
    }
    return () => {
        viewport?.removeEventListener('resize', fit);
        viewport?.removeEventListener('scroll', fit);
    };
}

function createCatalogYearWheel(options, label, confirm, onSelection) {
    const wheel = document.createElement('div');
    wheel.className = 'catalog-year-wheel';
    options.before(wheel);
    wheel.append(options);
    options.setAttribute('role', 'listbox');
    options.setAttribute('aria-label', label);
    options.tabIndex = 0;

    const id = options.closest('dialog').id;
    let controls = [];
    let rows = [];
    let selected = -1;

    function selectAt(index) {
        if (index === selected) return;
        rows[selected]?.setAttribute('aria-selected', 'false');
        selected = index;
        rows[selected].setAttribute('aria-selected', 'true');
        options.setAttribute('aria-activedescendant', rows[selected].id);
        onSelection(controls[selected]);
    }

    function syncScroll() {
        const height = rows[0]?.offsetHeight;
        if (height) selectAt(Math.min(rows.length - 1, Math.max(0, Math.round(options.scrollTop / height))));
    }

    function center(index) {
        index = Math.min(rows.length - 1, Math.max(0, index));
        options.scrollTop = index * rows[0].offsetHeight;
        selectAt(index);
    }

    function show(years, preferred) {
        controls = [null, ...years];
        rows = controls.map((control, index) => {
            const row = document.createElement('div');
            row.className = 'catalog-year-wheel__option';
            row.id = id + '-year-' + index;
            row.setAttribute('role', 'option');
            row.setAttribute('aria-selected', 'false');
            row.textContent = control ? control.value : 'Любой год';
            return row;
        });
        options.replaceChildren(...rows);
        selected = -1;
        center(controls.indexOf(preferred));
    }

    options.addEventListener('scroll', syncScroll, { passive: true });
    options.addEventListener('click', (event) => {
        const index = rows.indexOf(event.target);
        if (index !== -1) center(index);
    });
    options.addEventListener('keydown', (event) => {
        const targets = { ArrowUp: selected - 1, ArrowDown: selected + 1, Home: 0, End: rows.length - 1 };
        if (Object.hasOwn(targets, event.key)) {
            event.preventDefault();
            center(targets[event.key]);
        } else if (event.key === 'Enter') {
            event.preventDefault();
            confirm();
        }
    });

    return {
        show,
        refresh(years) {
            if (controls.length === years.length + 1 && years.every((year, index) => year === controls[index + 1])) return;
            show(years, controls[selected]);
        },
        clear() {
            center(0);
        },
        get selection() {
            syncScroll();
            return controls[selected];
        }
    };
}

function prepareCatalogColorOptions(rows) {
    const order = ['белый', 'черный', 'красный', 'серебро', 'серый', 'бежевый', 'коричневый',
        'синий', 'лазурь', 'зеленый', 'фиолетовый', 'желтый'];
    const tones = new Map([
        ['лазурь', [58, 173, 227]],
        ['коричневый', [128, 87, 63]],
        ['желтый', [255, 234, 0]],
    ]);

    return rows.map((row) => {
        const swatch = row.querySelector('.form__check__color > span');
        const name = swatch?.querySelector('b')?.textContent.trim().toLowerCase().replaceAll('ё', 'е');
        const position = order.indexOf(name);

        if (swatch) {
            const configuredColor = swatch.style.backgroundColor;
            if (configuredColor) swatch.style.setProperty('--catalog-option-color', configuredColor);
            const rgb = getComputedStyle(swatch).backgroundColor.match(/^rgb\(([\d.]+),\s*([\d.]+),\s*([\d.]+)\)$/);
            let tone = tones.get(name);

            if (!tone && rgb) {
                const channels = rgb.slice(1).map(Number);
                const min = Math.min(...channels);
                const max = Math.max(...channels);
                const midpoint = (min + max) / 2;
                const saturation = 1 - 0.42 * (max - min) / 255;
                tone = channels.map((channel) => Math.round(midpoint + (channel - midpoint) * saturation));
            }

            if (tone) {
                swatch.style.setProperty('--catalog-option-color', 'rgb(' + tone.join(', ') + ')');
                const [red, green, blue] = tone.map((value) => {
                    const channel = value / 255;
                    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
                });
                const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
                swatch.style.setProperty('--catalog-option-ink', luminance > 0.179 ? '#000' : '#fff');
                swatch.style.setProperty('--catalog-option-label-bg', 'transparent');
            }
        }

        return { row, rank: position === -1 ? order.length : position };
    }).sort((first, second) => first.rank - second.rank).map(({ row }) => row);
}

function createCatalogColorScrollbar(options, list) {
    const wrapper = document.createElement('div');
    wrapper.className = 'catalog-color-scroll';
    const track = document.createElement('span');
    track.className = 'catalog-color-scroll__track';
    track.setAttribute('aria-hidden', 'true');
    track.hidden = true;
    const thumb = document.createElement('span');
    track.append(thumb);
    options.before(wrapper);
    wrapper.append(options, track);

    function update() {
        const maxScroll = options.scrollHeight - options.clientHeight;
        track.hidden = maxScroll <= 0;
        wrapper.classList.toggle('has-overflow', !track.hidden);
        if (track.hidden) return;

        const trackHeight = track.clientHeight;
        const thumbHeight = Math.min(trackHeight, Math.max(20, trackHeight * options.clientHeight / options.scrollHeight));
        const progress = Math.max(0, Math.min(1, options.scrollTop / maxScroll));
        thumb.style.height = thumbHeight + 'px';
        thumb.style.transform = 'translateY(' + (trackHeight - thumbHeight) * progress + 'px)';
    }

    const resize = new ResizeObserver(update);
    options.addEventListener('scroll', update, { passive: true });
    return {
        observe() {
            resize.observe(options);
            resize.observe(list);
            update();
        },
        disconnect() {
            resize.disconnect();
        }
    };
}

document.querySelectorAll(':is(.catalog-filter-primary, .catalog-filter-more__fields) .js--select').forEach((select, index) => {
    const originalLabel = select.querySelector('.js--select-label');
    const originalValue = originalLabel?.querySelector('[data-label]');
    const dropdown = select.querySelector('.form__select__dropdown');
    const list = dropdown?.querySelector('.form__select__dropdown__list');
    const clearSelection = dropdown?.querySelector('.js--select-clear');
    if (!originalValue || !list || !clearSelection) return;

    const hasSearch = originalValue.type === 'search';
    const isYear = list.hasAttribute('data-year-property');
    const isFromYear = list.dataset.mini === 'U_YEAR_FIRST';
    const isColor = list.dataset.mini === 'U_COLOR';
    const label = isYear ? (isFromYear ? 'Год от' : 'Год до') : originalValue.dataset.label;
    let closePicker;

    function createPicker() {
        const dialog = document.createElement('dialog');
        dialog.className = 'catalog-picker';
        if (!hasSearch) dialog.classList.add('catalog-picker--compact');
        if (isYear) dialog.classList.add('catalog-picker--year');
        if (isColor) dialog.classList.add('catalog-picker--color');
        dialog.id = 'catalog-picker-' + index;
        dialog.setAttribute('aria-labelledby', dialog.id + '-title');
        dialog.innerHTML = `
            <div class="catalog-picker__panel">
                <header class="catalog-picker__header">
                    <h2 id="${dialog.id}-title"></h2>
                    <button class="catalog-picker__close" type="button" aria-label="Закрыть" autofocus>×</button>
                </header>
                <input class="catalog-picker__search" type="search" autocomplete="off">
                <div class="catalog-picker__options"><p class="catalog-picker__empty">Нет доступных вариантов</p></div>
                <div class="catalog-picker__actions">
                    <button class="catalog-picker__clear" type="button">Сбросить выбор</button>
                    <button class="catalog-picker__done" type="button">Готово</button>
                </div>
            </div>`;
        dialog.querySelector('h2').textContent = label;
        const search = dialog.querySelector('input');
        if (hasSearch) {
            search.placeholder = originalValue.dataset.role === 'brand-filter-search' ? 'Найти марку' : 'Найти модель';
            search.setAttribute('aria-label', search.placeholder);
        } else {
            search.remove();
        }
        const originalColorRows = isColor ? Array.from(list.children) : null;
        const colorRows = originalColorRows ? prepareCatalogColorOptions(originalColorRows) : null;
        const options = dialog.querySelector('.catalog-picker__options');
        const colorScrollbar = isColor ? createCatalogColorScrollbar(options, list) : null;
        const clearButton = dialog.querySelector('.catalog-picker__clear');
        const doneButton = dialog.querySelector('.catalog-picker__done');
        const gearboxGroup = list.querySelector('.js--checks-group-master');
        const yearWheel = isYear ? createCatalogYearWheel(options, label, () => doneButton.click(), (year) => {
            clearButton.disabled = !year && !list.querySelector('input:checked');
        }) : null;
        const form = select.closest('.smartfilter');

        function availableYears() {
            const other = isFromYear ? 'U_YEAR_LAST' : 'U_YEAR_FIRST';
            const bound = select.closest('.form__double').querySelector('[data-mini="' + other + '"] input:checked');
            return Array.from(list.querySelectorAll('label:not(.disabled) > input[type="radio"]'))
                .filter((control) => control.checked || !bound || (isFromYear ? +control.value <= +bound.value : +control.value >= +bound.value))
                .sort((first, second) => +second.value - +first.value);
        }

        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'form__select__label catalog-picker-trigger';
        trigger.setAttribute('aria-haspopup', 'dialog');
        trigger.setAttribute('aria-controls', dialog.id);
        const value = document.createElement('span');
        trigger.append(value, originalLabel.querySelector('i').cloneNode(true));
        select.append(trigger, dialog);

        const syncSelection = () => {
            const values = new Map();
            list.querySelectorAll('input[name]:checked').forEach((control) => {
                const text = control.labels[0].querySelector('.js--select-miltiple-text').textContent.trim();
                values.set(control.name, text);
            });
            const summary = [...values.values()].join(', ');
            value.textContent = summary || label;
            trigger.setAttribute('aria-label', summary ? label + ': ' + summary : label);
            trigger.classList.toggle('has-selection', values.size > 0);
            clearButton.disabled = values.size === 0;
            if (gearboxGroup) {
                const available = Array.from(list.querySelectorAll('label:not(.disabled) > .js--checks-group-child'));
                const allChecked = available.length > 0 && available.every((control) => control.checked);
                const partial = !allChecked && available.some((control) => control.checked);
                gearboxGroup.checked = allChecked;
                gearboxGroup.indeterminate = partial;
                gearboxGroup.classList.toggle('check-hulf', partial);
            }
        };
        const filterOptions = (query) => {
            if (hasSearch) originalValue.dispatchEvent(new CustomEvent('catalog-picker-search', { detail: query }));
        };

        let releaseViewport;

        let listParent;
        let listNext;
        let dropdownNext;
        trigger.addEventListener('click', () => {
            select.classList.remove('active');

            if (!yearWheel) {
                // Keep the original controls in the Bitrix form and reuse them in the dialog.
                listParent = list.parentNode;
                listNext = list.nextSibling;
                dropdownNext = dropdown.nextSibling;
                dropdown.append(list);
                options.append(dropdown);
                if (colorRows) list.append(...colorRows);
            }

            search.value = '';
            filterOptions('');
            syncSelection();
            document.documentElement.classList.add('catalog-picker-open');
            dialog.showModal();
            releaseViewport = trackCatalogViewport(dialog);
            if (yearWheel) {
                yearWheel.show(availableYears(), list.querySelector('input:checked'));
            } else {
                options.scrollTop = 0;
            }
            colorScrollbar?.observe();
        });
        closePicker = () => {
            if (!dialog.open) return;
            colorScrollbar?.disconnect();
            dialog.close();
            if (!yearWheel) {
                if (originalColorRows) list.append(...originalColorRows);
                listParent.insertBefore(list, listNext);
                select.insertBefore(dropdown, dropdownNext);
                filterOptions(null);
            }
            releaseViewport();
            document.documentElement.classList.remove('catalog-picker-open');
        };

        form.addEventListener('change', (event) => {
            if (list.contains(event.target)) syncSelection();
        });
        if (yearWheel) {
            form.addEventListener('catalog-filter-updated', () => {
                if (dialog.open) yearWheel.refresh(availableYears());
            });
        }
        search.addEventListener('input', () => {
            filterOptions(search.value);
            options.scrollTop = 0;
        });
        search.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' && !event.isComposing) {
                event.preventDefault();
                search.blur();
            }
        });
        clearButton.addEventListener('click', () => {
            if (!yearWheel || list.querySelector('input:checked')) clearSelection.click();
            search.value = '';
            filterOptions('');
            if (yearWheel) yearWheel.clear();
            else options.scrollTop = 0;
            syncSelection();
            doneButton.focus({ preventScroll: true });
        });
        dialog.querySelector('.catalog-picker__close').addEventListener('click', closePicker);
        doneButton.addEventListener('click', () => {
            if (yearWheel) {
                const year = yearWheel.selection;
                if (year && !year.checked) year.click();
                if (!year && !clearButton.disabled) clearSelection.click();
                syncSelection();
            }
            closePicker();
        });
        dialog.addEventListener('cancel', (event) => {
            event.preventDefault();
            closePicker();
        });
        dialog.addEventListener('click', (event) => {
            if (event.target === dialog) closePicker();
        });
        return syncSelection;
    }

    let syncSelection;
    const updateLayout = () => {
        if (mobileCatalogFilter.matches) {
            syncSelection ??= createPicker();
            syncSelection();
            select.classList.remove('active');
            select.classList.add('catalog-mobile-select');
        } else {
            closePicker?.();
            select.classList.remove('catalog-mobile-select');
        }
    };
    if (typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
        mobileCatalogFilter.addEventListener('change', updateLayout);
        updateLayout();
    }
});



const demoForm = document.querySelector('.smartfilter');
const demoProducts = Array.from(document.querySelectorAll('[data-demo-filters]'), (card) => ({
    id: card.dataset.demoProduct,
    ...JSON.parse(card.dataset.demoFilters)
}));
const demoViews = Array.from(document.querySelectorAll('[data-demo-view]'), (view) => ({
    view,
    products: Array.from(view.querySelectorAll('[data-demo-product]')),
    orderCards: Array.from(view.querySelectorAll('[data-demo-order-card]'))
}));
const demoEmpty = document.getElementById('demo-empty');
const demoApply = demoForm.querySelector('#view_butn');
const demoApplyLabel = demoApply.textContent.trim();
const demoNumberFormat = new Intl.NumberFormat('ru-RU');

function demoMatches() {
    const choices = Array.from(demoForm.querySelectorAll('ul[data-mini]:not([data-year-property])'), (list) => ({
        code: list.dataset.mini,
        selected: Array.from(list.querySelectorAll('input[name]:checked'), (input) => input.name)
    })).filter(({ selected }) => selected.length > 0);
    const ranges = Array.from(demoForm.querySelectorAll('input[type="text"][data-mini], ul[data-year-property]'), (field) => {
        const input = field.matches('input') ? field : field.querySelector('input:checked');
        const text = input?.value.trim().replace(/[\s\u00a0\u202f]+/g, '').replace(',', '.');
        const value = Number(text);
        const [code, direction] = field.dataset.mini.match(/^(.*)_(FIRST|LAST)$/).slice(1);
        return { code, direction, value: text && Number.isFinite(value) ? value : null };
    }).filter(({ value }) => value !== null);
    const ids = new Set(demoProducts.filter((product) => (
        (!product.supplemental || choices.some(({ code, selected }) =>
            (code === 'U_MARKA' || code === 'U_MODEL')
            && selected.some((value) => product.choices[code]?.includes(value))
        ))
        && choices.every(({ code, selected }) => selected.some((value) => product.choices[code]?.includes(value)))
        && ranges.every(({ code, direction, value }) =>
            Number.isFinite(product.numeric[code])
            && (direction === 'FIRST' ? product.numeric[code] >= value : product.numeric[code] <= value)
        )
    )).map(({ id }) => id));
    return { ids, active: choices.length > 0 || ranges.length > 0 };
}

function updateDemoCount({ids, active} = demoMatches()) {
    demoApply.textContent = active ? demoApplyLabel + ' ' + demoNumberFormat.format(ids.size) + ' авто' : demoApplyLabel;
}

function applyDemoFilter() {
    const matches = demoMatches();
    updateDemoCount(matches);
    for (const {view, products, orderCards} of demoViews) {
        const visible = [];
        for (const card of products) {
            card.hidden = !matches.ids.has(card.dataset.demoProduct);
            if (!card.hidden) visible.push(card);
        }
        view.prepend(orderCards[0]);
        orderCards[0].hidden = visible.length === 0;
        for (const [index, card] of orderCards.entries()) {
            if (index === 0) continue;
            const preceding = visible[index * 7 - 1];
            card.hidden = !preceding;
            if (preceding) preceding.after(card);
        }
        if (!view.hidden) {
            visible.forEach((card) => card.querySelector('.swiper')?.swiper?.update());
        }
    }
    demoEmpty.hidden = matches.ids.size > 0;
}

demoForm.addEventListener('input', () => updateDemoCount());
demoForm.addEventListener('change', () => updateDemoCount());
demoForm.addEventListener('click', (event) => {
    if (event.target.closest('.js--select-clear, .js--select-clearinput')) updateDemoCount();
});

demoApply.addEventListener('click', (event) => {
    event.preventDefault();
    applyDemoFilter();
    requestAnimationFrame(() => document.getElementById('catalog-results')?.scrollIntoView());
});
demoForm.addEventListener('submit', (event) => {
    event.preventDefault();
    demoApply.click();
});

demoForm.querySelector('#del_filter').addEventListener('click', () => {
    demoForm.reset();
    demoForm.querySelectorAll('[data-role$="-filter-search"]').forEach((input) => {
        input.dispatchEvent(new Event('input'));
    });
    demoForm.querySelectorAll('.js--select').forEach((item) => {
        const master = item.querySelector('.js--checks-group-master');
        if (master) {
            master.checked = false;
            master.indeterminate = false;
            master.classList.remove('check-hulf');
        }
        item.classList.remove('active');
        item.querySelector('input[name]')?.dispatchEvent(new Event('change', { bubbles: true }));
    });
    demoForm.querySelectorAll('input[type="text"][data-mini]').forEach((input) => {
        input.classList.remove('inputfull');
    });
    textMultiple();
    applyDemoFilter();
    demoForm.dispatchEvent(new CustomEvent('catalog-filter-updated'));
});

const demoViewButtons = Array.from(document.querySelectorAll('[data-demo-view-button]'));
for (const button of demoViewButtons) {
    button.addEventListener('click', () => {
        for (const {view} of demoViews) {
            view.hidden = view.dataset.demoView !== button.dataset.demoViewButton;
            if (!view.hidden) view.querySelectorAll('.swiper').forEach((slider) => slider.swiper?.update());
        }
        for (const item of demoViewButtons) {
            const active = item === button;
            item.classList.toggle('active', active);
            item.setAttribute('aria-pressed', String(active));
        }
    });
}
updateDemoCount();

if (demoForm) {
    const form = demoForm;
    const numericInputs = form.querySelectorAll('input[type="text"][data-mini]');
    let panel, closePanel;
    const toggle = form.querySelector('[data-catalog-filter-toggle]');
    if (!toggle) return;
    const fields = document.getElementById(toggle.getAttribute('aria-controls'));
    if (!fields) return;
    const primary = form.querySelector('.catalog-filter-primary');
    const footer = toggle.closest('.form__foot');

    const updateLayout = () => {
        if (!mobileCatalogFilter.matches) {
            closePanel?.();
            form.classList.remove('has-mobile-catalog-filter');
            numericInputs.forEach((input) => input.removeAttribute('inputmode'));
            toggle.removeAttribute('aria-haspopup');
            toggle.setAttribute('aria-controls', fields.id);
            return;
        }

        fields.hidden = !panel?.open;
        toggle.setAttribute('aria-expanded', String(!fields.hidden));
        form.classList.add('has-mobile-catalog-filter');
        numericInputs.forEach((input) => {
            input.inputMode = primary.contains(input) ? 'numeric' : 'decimal';
        });
        toggle.setAttribute('aria-haspopup', 'dialog');
        if (panel) toggle.setAttribute('aria-controls', panel.id);
    };

    function createPanel() {
        panel = document.createElement('dialog');
        panel.className = 'catalog-filter-panel';
        panel.id = fields.id + '-dialog';
        toggle.setAttribute('aria-controls', panel.id);
        const titleId = panel.id + '-title';
        panel.setAttribute('aria-labelledby', titleId);
        panel.innerHTML = `
            <div class="catalog-filter-panel__layout">
                <header class="catalog-picker__header catalog-filter-panel__header">
                    <h2 id="${titleId}">Фильтры</h2>
                    <button class="catalog-picker__close" type="button" aria-label="Закрыть фильтры" autofocus>×</button>
                </header>
                <div class="catalog-filter-panel__body"></div>
            </div>`;
        const layout = panel.querySelector('.catalog-filter-panel__layout');
        const body = panel.querySelector('.catalog-filter-panel__body');
        form.append(panel);
        let releaseViewport;
        closePanel = () => {
            if (!panel.open) return;
            panel.close();
            document.documentElement.classList.remove('catalog-filter-panel-open');
            releaseViewport();
            fields.hidden = true;
            form.prepend(primary, fields, footer);
            toggle.setAttribute('aria-expanded', 'false');
            toggle.focus({ preventScroll: true });
        };
        panel.querySelector('button').addEventListener('click', closePanel);
        panel.addEventListener('cancel', (event) => {
            event.preventDefault();
            closePanel();
        });
        return () => {
            fields.hidden = false;
            body.append(primary, fields);
            layout.append(footer);
            toggle.setAttribute('aria-expanded', 'true');
            document.documentElement.classList.add('catalog-filter-panel-open');
            panel.showModal();
            releaseViewport = trackCatalogViewport(panel);
            body.scrollTop = 0;
        };
    }

    let openPanel;
    const supportsDialog = typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal;
    toggle.addEventListener('click', (event) => {
        if (supportsDialog && mobileCatalogFilter.matches) {
            openPanel ??= createPanel();
            openPanel();
            return;
        }

        const expanded = fields.hidden;
        fields.hidden = !expanded;
        toggle.setAttribute('aria-expanded', String(expanded));
        if (expanded && event.detail === 0) {
            fields.focus({ preventScroll: true });
        }
    });
    if (supportsDialog) {
        mobileCatalogFilter.addEventListener('change', updateLayout);
        updateLayout();
    }
    form.querySelector('#view_butn').addEventListener('click', () => closePanel?.());
}

});
