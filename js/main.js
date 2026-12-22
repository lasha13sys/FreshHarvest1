/**
 * Fresh Harvest - Main JavaScript
 * Dynamic content generation from JSON
 * No external libraries - vanilla JavaScript only
 */

(function() {
    'use strict';

    // ============================================
    // CONFIGURATION
    // ============================================
    const CONFIG = {
        dataUrl: 'assets/data/products.json',
        slideTransition: 300,
        debounceDelay: 150
    };

    // ============================================
    // STATE MANAGEMENT
    // ============================================
    const state = {
        data: null,
        mobileMenuOpen: false,
        mobileDropdownOpen: false,
        currentSlide: 0,
        isTouch: false,
        touchStartX: 0,
        touchEndX: 0
    };

    // ============================================
    // UTILITY FUNCTIONS
    // ============================================
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    function getUrlParam(param) {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get(param);
    }

    function getBasePath() {
        const path = window.location.pathname;
        return path.includes('/pages/') ? '../' : '';
    }

    function formatPrice(price) {
        return Number(price).toFixed(2);
    }

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    // ============================================
    // DATA LOADER MODULE
    // ============================================
    const DataLoader = {
        async fetchData() {
            try {
                const basePath = getBasePath();
                const response = await fetch(`${basePath}${CONFIG.dataUrl}`, {
                    method: 'GET',
                    cache: 'no-cache'
                });

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                const data = await response.json();
                state.data = data;
                return data;
            } catch (error) {
                console.error('Error loading data:', error);
                return null;
            }
        },

        getProduct(slug) {
            if (!state.data || !state.data.products || !state.data.products[slug]) {
                return null;
            }
            return state.data.products[slug];
        },

        getAllProducts() {
            if (!state.data || !state.data.products) return [];
            return Object.values(state.data.products);
        }
    };

    // ============================================
    // CONTENT GENERATOR MODULE
    // ============================================
    const ContentGenerator = {
        generateProductCard(product, basePath = '') {
            const slug = encodeURIComponent(product.slug);
            const pagePath = basePath
                ? `${basePath}pages/product.html?slug=${slug}`
                : `pages/product.html?slug=${slug}`;
            const name = escapeHtml(product.name);
            const image = escapeHtml(`${basePath}${product.image}`);
            const currency = escapeHtml(product.currency || '€');
            const unit = escapeHtml(product.unit || 'kg');

            return `
                <article class="product-card" data-price-slug="${escapeHtml(product.slug)}">
                    <a href="${pagePath}" class="product-link" draggable="false">
                        <div class="product-image">
                            <img src="${image}" alt="${name}" loading="lazy" draggable="false">
                        </div>
                        <div class="product-info">
                            <h3 class="product-name">${name}</h3>
                            <p class="product-price">
                                <span class="price-value">${formatPrice(product.price)}</span>
                                <span class="price-currency">${currency}</span> /
                                <span class="price-unit">${unit}</span>
                            </p>
                        </div>
                    </a>
                </article>
            `;
        },

        generateRelatedProducts(currentSlug, basePath = '') {
            const product = DataLoader.getProduct(currentSlug);
            if (!product || !Array.isArray(product.related)) return '';

            const relatedProducts = product.related
                .map(slug => DataLoader.getProduct(slug))
                .filter(p => p !== null);

            if (relatedProducts.length === 0) return '';

            const cardsHtml = relatedProducts.map(p => this.generateProductCard(p, basePath)).join('');

            return `
                <section class="related-products-section">
                    <div class="container">
                        <h2 class="section-title">მსგავსი პროდუქტები</h2>
                        <div class="slider-container">
                            <button class="slider-arrow slider-arrow-prev" type="button" aria-label="წინა პროდუქტები">
                                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                    <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" fill="currentColor"/>
                                </svg>
                            </button>
                            <div class="slider-wrapper">
                                <div class="slider-track" id="related-slider">
                                    ${cardsHtml}
                                </div>
                            </div>
                            <button class="slider-arrow slider-arrow-next" type="button" aria-label="შემდეგი პროდუქტები">
                                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                    <path d="M8.59 16.59L10 18l6-6-6-6-1.41 1.41L13.17 12z" fill="currentColor"/>
                                </svg>
                            </button>
                        </div>
                        <div class="slider-dots" id="related-slider-dots" aria-hidden="true"></div>
                    </div>
                </section>
            `;
        },

        generateProductDetail(slug, basePath = '') {
            const product = DataLoader.getProduct(slug);
            if (!product) {
                return `
                    <section class="product-detail-section">
                        <div class="container">
                            <div class="product-not-found">
                                <h2>პროდუქტი ვერ მოიძებნა</h2>
                                <p>სამწუხაროდ, მოთხოვნილი პროდუქტი ვერ მოიძებნა. გთხოვთ, აირჩიოთ პროდუქტი ჩვენი კატალოგიდან.</p>
                                <a href="${basePath}index.html#products" class="btn btn-primary">ყველა პროდუქტი</a>
                            </div>
                        </div>
                    </section>
                `;
            }

            const nutritionList = Array.isArray(product.nutrition)
                ? product.nutrition.map(n => `<li>${escapeHtml(n)}</li>`).join('')
                : '';

            return `
                <section class="product-detail-section">
                    <div class="container">
                        <div class="product-detail">
                            <div class="product-detail-image">
                                <img src="${escapeHtml(`${basePath}${product.image}`)}" alt="${escapeHtml(product.name)}" loading="eager">
                            </div>
                            <div class="product-detail-info">
                                <h2 class="product-detail-name">${escapeHtml(product.name)}</h2>
                                <p class="product-detail-price">
                                    <span class="price-value">${formatPrice(product.price)}</span>
                                    <span class="price-currency">${escapeHtml(product.currency || '€')}</span> /
                                    <span class="price-unit">${escapeHtml(product.unit || 'kg')}</span>
                                </p>
                                <div class="product-detail-description">
                                    <p>${escapeHtml(product.shortDescription)}</p>
                                    <h3>პროდუქტის აღწერა</h3>
                                    <p>${escapeHtml(product.fullDescription)}</p>
                                    <h3>კვებითი ღირებულება</h3>
                                    <ul>${nutritionList}</ul>
                                    <h3>გამოყენების რეკომენდაციები</h3>
                                    <p>${escapeHtml(product.usage)}</p>
                                    <h3>შენახვის პირობები</h3>
                                    <p>${escapeHtml(product.storage)}</p>
                                </div>
                                <div class="product-detail-actions">
                                    <a href="${basePath}index.html#products" class="btn btn-primary">ყველა პროდუქტი</a>
                                    <a href="${basePath}pages/contact.html" class="btn btn-secondary">დაგვიკავშირდით</a>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            `;
        },

        generateProductsSlider(basePath = '') {
            const products = DataLoader.getAllProducts();
            if (products.length === 0) return '';

            const cardsHtml = products.map(p => this.generateProductCard(p, basePath)).join('');

            return `
                <section class="products-section" id="products">
                    <div class="container">
                        <h2 class="section-title">პროდუქტები</h2>
                        <div class="slider-container">
                            <button class="slider-arrow slider-arrow-prev" type="button" aria-label="წინა პროდუქტები">
                                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                    <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" fill="currentColor"/>
                                </svg>
                            </button>
                            <div class="slider-wrapper">
                                <div class="slider-track" id="product-slider">
                                    ${cardsHtml}
                                </div>
                            </div>
                            <button class="slider-arrow slider-arrow-next" type="button" aria-label="შემდეგი პროდუქტები">
                                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                    <path d="M8.59 16.59L10 18l6-6-6-6-1.41 1.41L13.17 12z" fill="currentColor"/>
                                </svg>
                            </button>
                        </div>
                        <div class="slider-dots" id="slider-dots" aria-hidden="true"></div>
                    </div>
                </section>
            `;
        },

        generateNavDropdownItems(basePath = '', isMobile = false) {
            const products = DataLoader.getAllProducts();
            const linkClass = isMobile ? 'dropdown-link-mobile' : 'dropdown-link';
            return products.map(p =>
                `<li><a href="${basePath}pages/product.html?slug=${encodeURIComponent(p.slug)}" class="${linkClass}" role="menuitem">${escapeHtml(p.name)}</a></li>`
            ).join('');
        },

        generateDataError() {
            return `
                <section class="products-section" id="products">
                    <div class="container">
                        <div class="data-error-box">
                            <h2>მონაცემების ჩატვირთვა ვერ მოხერხდა</h2>
                            <p>გთხოვთ, გახსნათ საიტი ლოკალური სერვერით (მაგ. Live Server) ან ვებ-ჰოსტინგზე.</p>
                        </div>
                    </div>
                </section>
            `;
        }
    };

    // ============================================
    // NAVIGATION MODULE
    // ============================================
    const Navigation = {
        hamburger: null,
        mobileMenu: null,
        dropdownToggle: null,
        dropdownMenu: null,
        dropdownToggleMobile: null,
        dropdownMenuMobile: null,

        init() {
            this.hamburger = document.getElementById('hamburger');
            this.mobileMenu = document.getElementById('mobile-menu');
            this.dropdownToggle = document.querySelector('.dropdown-toggle');
            this.dropdownMenu = document.querySelector('.dropdown-menu');
            this.dropdownToggleMobile = document.querySelector('.dropdown-toggle-mobile');
            this.dropdownMenuMobile = document.querySelector('.dropdown-menu-mobile');

            this.bindEvents();
        },

        bindEvents() {
            if (this.hamburger) {
                this.hamburger.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.toggleMobileMenu();
                });
            }

            if (this.dropdownToggle) {
                this.dropdownToggle.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.toggleDesktopDropdown();
                });

                const dropdownParent = this.dropdownToggle.closest('.nav-dropdown');
                if (dropdownParent) {
                    dropdownParent.addEventListener('mouseleave', () => {
                        dropdownParent.classList.remove('force-closed');
                        this.closeDesktopDropdown();
                    });
                }
            }

            if (this.dropdownToggleMobile) {
                this.dropdownToggleMobile.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.toggleMobileDropdown();
                });
            }

            document.querySelectorAll('.dropdown-link-mobile, .dropdown-link').forEach(link => {
                link.addEventListener('click', () => {
                    this.closeAllMenus();
                });
            });

            document.addEventListener('click', (e) => {
                if (!e.target.closest('.header')) {
                    this.closeAllMenus();
                }
            });

            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    this.closeAllMenus();
                }
            });

            window.addEventListener('resize', debounce(() => {
                if (window.innerWidth >= 768) {
                    this.closeMobileMenu();
                }
            }, CONFIG.debounceDelay));
        },

        toggleMobileMenu() {
            state.mobileMenuOpen = !state.mobileMenuOpen;

            if (this.hamburger) {
                this.hamburger.classList.toggle('active', state.mobileMenuOpen);
                this.hamburger.setAttribute('aria-expanded', String(state.mobileMenuOpen));
            }

            if (this.mobileMenu) {
                this.mobileMenu.classList.toggle('menu-open', state.mobileMenuOpen);
            }

            if (!state.mobileMenuOpen) {
                this.closeMobileDropdown();
            }

            document.body.classList.toggle('menu-open', state.mobileMenuOpen);
        },

        closeMobileMenu() {
            state.mobileMenuOpen = false;

            if (this.hamburger) {
                this.hamburger.classList.remove('active');
                this.hamburger.setAttribute('aria-expanded', 'false');
            }

            if (this.mobileMenu) {
                this.mobileMenu.classList.remove('menu-open');
            }

            this.closeMobileDropdown();
            document.body.classList.remove('menu-open');
        },

        toggleDesktopDropdown() {
            const dropdownParent = this.dropdownToggle.closest('.nav-dropdown');
            if (dropdownParent) dropdownParent.classList.remove('force-closed');
            const isOpen = this.dropdownToggle.getAttribute('aria-expanded') === 'true';
            this.dropdownToggle.setAttribute('aria-expanded', String(!isOpen));
            if (this.dropdownMenu) {
                this.dropdownMenu.classList.toggle('active', !isOpen);
            }
        },

        closeDesktopDropdown(forceClose = false) {
            if (this.dropdownToggle) {
                this.dropdownToggle.setAttribute('aria-expanded', 'false');
            }
            if (this.dropdownMenu) {
                this.dropdownMenu.classList.remove('active');
            }
            const dropdownParent = this.dropdownToggle?.closest('.nav-dropdown');
            if (forceClose && dropdownParent) {
                dropdownParent.classList.add('force-closed');
                if (document.activeElement && dropdownParent.contains(document.activeElement)) {
                    document.activeElement.blur();
                }
            }
        },

        toggleMobileDropdown() {
            state.mobileDropdownOpen = !state.mobileDropdownOpen;

            if (this.dropdownToggleMobile) {
                this.dropdownToggleMobile.classList.toggle('active', state.mobileDropdownOpen);
                this.dropdownToggleMobile.setAttribute('aria-expanded', String(state.mobileDropdownOpen));
            }

            if (this.dropdownMenuMobile) {
                this.dropdownMenuMobile.classList.toggle('active', state.mobileDropdownOpen);
            }
        },

        closeMobileDropdown() {
            state.mobileDropdownOpen = false;

            if (this.dropdownToggleMobile) {
                this.dropdownToggleMobile.classList.remove('active');
                this.dropdownToggleMobile.setAttribute('aria-expanded', 'false');
            }

            if (this.dropdownMenuMobile) {
                this.dropdownMenuMobile.classList.remove('active');
            }
        },

        closeAllMenus(forceClose = false) {
            this.closeMobileMenu();
            this.closeDesktopDropdown(forceClose);
        }
    };

    // ============================================
    // SLIDER MODULE
    // ============================================
    const Slider = {
        slider: null,
        track: null,
        prevBtn: null,
        nextBtn: null,
        dotsContainer: null,
        cards: [],
        cardWidth: 0,
        gap: 24,
        maxSlide: 0,
        currentSliderId: null,
        didDrag: false,

        init(sliderId = 'product-slider') {
            this.slider = document.getElementById(sliderId);
            if (!this.slider) return;

            state.currentSlide = 0;
            this.currentSliderId = sliderId;
            this.track = this.slider;

            const container = this.slider.closest('.slider-container');
            this.prevBtn = container?.querySelector('.slider-arrow-prev') || null;
            this.nextBtn = container?.querySelector('.slider-arrow-next') || null;
            this.dotsContainer = container?.parentElement?.querySelector('.slider-dots') || null;
            this.cards = Array.from(this.track.children);

            if (this.cards.length === 0) return;

            this.calculateDimensions();
            this.bindEvents();
            this.createDots();
            this.updateSliderPosition();
        },

        calculateDimensions() {
            if (this.cards.length === 0) return;

            const firstCard = this.cards[0];
            const trackStyle = window.getComputedStyle(this.track);

            this.cardWidth = firstCard.getBoundingClientRect().width;
            this.gap = parseFloat(trackStyle.columnGap || trackStyle.gap) || 24;

            const visibleCards = this.getVisibleCardsCount();
            this.maxSlide = Math.max(0, this.cards.length - visibleCards);
        },

        getVisibleCardsCount() {
            const width = window.innerWidth;
            if (width >= 1024) return 4;
            if (width >= 768) return 3;
            if (width >= 480) return 2;
            return 1;
        },

        bindEvents() {
            if (this.prevBtn) {
                this.prevBtn.addEventListener('click', () => this.slidePrev());
            }
            if (this.nextBtn) {
                this.nextBtn.addEventListener('click', () => this.slideNext());
            }

            // Touch events (reset touchEndX to avoid false swipe on simple tap)
            this.track.addEventListener('touchstart', (e) => {
                state.isTouch = true;
                state.touchStartX = e.touches[0].clientX;
                state.touchEndX = state.touchStartX;
            }, { passive: true });

            this.track.addEventListener('touchmove', (e) => {
                if (!state.isTouch) return;
                state.touchEndX = e.touches[0].clientX;
            }, { passive: true });

            this.track.addEventListener('touchend', () => {
                if (!state.isTouch) return;
                state.isTouch = false;
                this.handleSwipe();
            });

            // Mouse drag events
            let isDragging = false;
            let startX = 0;

            this.track.addEventListener('mousedown', (e) => {
                isDragging = true;
                this.didDrag = false;
                startX = e.clientX;
                this.track.style.cursor = 'grabbing';
            });

            document.addEventListener('mousemove', (e) => {
                if (!isDragging) return;
                if (Math.abs(startX - e.clientX) > 10) {
                    this.didDrag = true;
                }
            });

            document.addEventListener('mouseup', (e) => {
                if (!isDragging) return;
                isDragging = false;
                this.track.style.cursor = 'grab';

                const diff = startX - e.clientX;
                if (Math.abs(diff) > 50) {
                    if (diff > 0) {
                        this.slideNext();
                    } else {
                        this.slidePrev();
                    }
                }
            });

            // Prevent accidental link navigation right after dragging
            this.track.addEventListener('click', (e) => {
                if (this.didDrag) {
                    e.preventDefault();
                    this.didDrag = false;
                }
            }, true);

            // Recalculate dimensions & regenerate dots on resize
            window.addEventListener('resize', debounce(() => {
                const prevMax = this.maxSlide;
                this.calculateDimensions();
                state.currentSlide = Math.min(state.currentSlide, this.maxSlide);
                if (prevMax !== this.maxSlide) {
                    this.createDots();
                }
                this.updateSliderPosition();
            }, CONFIG.debounceDelay));
        },

        handleSwipe() {
            const diff = state.touchStartX - state.touchEndX;
            const threshold = 50;

            if (Math.abs(diff) > threshold) {
                if (diff > 0) {
                    this.slideNext();
                } else {
                    this.slidePrev();
                }
            }
        },

        slidePrev() {
            if (state.currentSlide > 0) {
                state.currentSlide--;
                this.updateSliderPosition();
            }
        },

        slideNext() {
            if (state.currentSlide < this.maxSlide) {
                state.currentSlide++;
                this.updateSliderPosition();
            }
        },

        slideTo(index) {
            state.currentSlide = Math.max(0, Math.min(index, this.maxSlide));
            this.updateSliderPosition();
        },

        updateSliderPosition() {
            const offset = -(state.currentSlide * (this.cardWidth + this.gap));
            this.track.style.transform = `translateX(${offset}px)`;
            this.updateArrowVisibility();
            this.updateDots();
        },

        updateArrowVisibility() {
            const hideArrows = this.maxSlide === 0;
            if (this.prevBtn) {
                this.prevBtn.style.opacity = hideArrows || state.currentSlide === 0 ? '0.4' : '1';
                this.prevBtn.style.pointerEvents = hideArrows || state.currentSlide === 0 ? 'none' : 'auto';
                this.prevBtn.disabled = hideArrows || state.currentSlide === 0;
            }
            if (this.nextBtn) {
                this.nextBtn.style.opacity = hideArrows || state.currentSlide >= this.maxSlide ? '0.4' : '1';
                this.nextBtn.style.pointerEvents = hideArrows || state.currentSlide >= this.maxSlide ? 'none' : 'auto';
                this.nextBtn.disabled = hideArrows || state.currentSlide >= this.maxSlide;
            }
        },

        createDots() {
            if (!this.dotsContainer) return;

            this.dotsContainer.innerHTML = '';
            const dotCount = this.maxSlide + 1;
            if (dotCount <= 1) return;

            for (let i = 0; i < dotCount; i++) {
                const dot = document.createElement('button');
                dot.type = 'button';
                dot.className = 'slider-dot';
                dot.setAttribute('aria-label', `სლაიდი ${i + 1}`);
                dot.addEventListener('click', () => this.slideTo(i));
                this.dotsContainer.appendChild(dot);
            }

            this.updateDots();
        },

        updateDots() {
            if (!this.dotsContainer) return;

            const dots = this.dotsContainer.querySelectorAll('.slider-dot');
            dots.forEach((dot, index) => {
                dot.classList.toggle('active', index === state.currentSlide);
            });
        }
    };

    // ============================================
    // CONTACT FORM MODULE
    // ============================================
    const ContactForm = {
        init() {
            const form = document.getElementById('contact-form');
            const status = document.getElementById('form-status');
            if (!form || !status) return;

            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const name = form.querySelector('#name')?.value.trim();
                const email = form.querySelector('#email')?.value.trim();
                const message = form.querySelector('#message')?.value.trim();

                if (!name || !email || !message) {
                    status.textContent = 'გთხოვთ, შეავსოთ ყველა სავალდებულო ველი.';
                    status.className = 'form-status error';
                    return;
                }

                status.textContent = `გმადლობთ, ${name}! თქვენი შეტყობინება მიღებულია. ჩვენ მალე დაგიკავშირდებით.`;
                status.className = 'form-status success';
                form.reset();
            });
        }
    };

    // ============================================
    // HEADER SCROLL EFFECT
    // ============================================
    const HeaderScroll = {
        header: null,
        scrollThreshold: 50,

        init() {
            this.header = document.getElementById('header');
            if (!this.header) return;

            window.addEventListener('scroll', debounce(() => {
                this.handleScroll();
            }, 10), { passive: true });

            this.handleScroll();
        },

        handleScroll() {
            this.header.classList.toggle('scrolled', window.scrollY > this.scrollThreshold);
        }
    };

    // ============================================
    // SMOOTH SCROLL
    // ============================================
    const SmoothScroll = {
        init() {
            document.querySelectorAll('a[href^="#"]').forEach(anchor => {
                anchor.addEventListener('click', (e) => {
                    const href = anchor.getAttribute('href');
                    if (href === '#') return;

                    const target = document.querySelector(href);
                    if (target) {
                        e.preventDefault();
                        target.scrollIntoView({
                            behavior: 'smooth',
                            block: 'start'
                        });
                    }
                });
            });
        }
    };

    // ============================================
    // PAGE INITIALIZERS
    // ============================================
    const PageInitializer = {
        initHomepage() {
            const productsContainer = document.getElementById('dynamic-products');
            if (productsContainer) {
                productsContainer.innerHTML = ContentGenerator.generateProductsSlider();
            }
        },

        initProductPage() {
            const productDetailContainer = document.getElementById('dynamic-product-detail');
            const relatedProductsContainer = document.getElementById('dynamic-related-products');
            if (!productDetailContainer && !relatedProductsContainer) return;

            const slug = getUrlParam('slug');
            const basePath = getBasePath();

            if (productDetailContainer) {
                productDetailContainer.innerHTML = ContentGenerator.generateProductDetail(slug, basePath);
            }

            if (relatedProductsContainer) {
                relatedProductsContainer.innerHTML = slug
                    ? ContentGenerator.generateRelatedProducts(slug, basePath)
                    : '';
            }

            const product = slug ? DataLoader.getProduct(slug) : null;
            document.title = product
                ? `${product.name} - Fresh Harvest`
                : 'პროდუქტი ვერ მოიძებნა - Fresh Harvest';
        },

        updateNavigation() {
            const desktopDropdown = document.querySelector('.dropdown-menu');
            const mobileDropdown = document.querySelector('.dropdown-menu-mobile');
            const basePath = getBasePath();

            if (desktopDropdown) {
                desktopDropdown.innerHTML = ContentGenerator.generateNavDropdownItems(basePath, false);
            }

            if (mobileDropdown) {
                mobileDropdown.innerHTML = ContentGenerator.generateNavDropdownItems(basePath, true);
            }
        }
    };

    // ============================================
    // MAIN INITIALIZATION
    // ============================================
    async function init() {
        Navigation.init();
        HeaderScroll.init();
        SmoothScroll.init();
        ContactForm.init();

        await DataLoader.fetchData();

        if (!state.data) {
            const productsContainer = document.getElementById('dynamic-products');
            const detailContainer = document.getElementById('dynamic-product-detail');
            if (productsContainer) {
                productsContainer.innerHTML = ContentGenerator.generateDataError();
            }
            if (detailContainer) {
                detailContainer.innerHTML = ContentGenerator.generateDataError();
            }
            return;
        }

        PageInitializer.initHomepage();
        PageInitializer.initProductPage();
        PageInitializer.updateNavigation();

        // Bind close action to dynamically injected dropdown links
        document.querySelectorAll('.dropdown-link-mobile, .dropdown-link').forEach(link => {
            link.addEventListener('click', () => Navigation.closeAllMenus(true));
        });

        requestAnimationFrame(() => {
            if (document.getElementById('product-slider')) {
                Slider.init('product-slider');
            } else if (document.getElementById('related-slider')) {
                Slider.init('related-slider');
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
