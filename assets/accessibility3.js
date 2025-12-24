document.addEventListener('DOMContentLoaded', () => {
    //Function to implement aria-pressed behavior at product vertical slider at product page
    function initVerticalSliderAria() {

        function initializeOnceReady(container, items) {

            const initialObserver = new MutationObserver(() => {

            const activeItem = container.querySelector('.js-sl-item.is-nav-selected');

            if (activeItem) {

                // apply aria-pressed
                items.forEach(item => {
                const isActive = item.classList.contains('is-nav-selected');
                item.setAttribute('aria-pressed', isActive ? 'true' : 'false');
                });

                // disconect observer
                initialObserver.disconnect();
            }
            });

            // observer inside the container
            initialObserver.observe(container, {
            attributes: true,
            subtree: true,
            attributeFilter: ["class"]
            });
        }

        function tryInitialize() {
            const container = document.querySelector('.col_nav.nav_medium');

            if (!container) {
            return false;
            }

            const items = container.querySelectorAll('.js-sl-item');

            if (!items || items.length === 0) {
            return false;
            }


            // --------------------
            // adaptative observer
            // --------------------
            initializeOnceReady(container, items);

            // interactions
            function activateItem(item) {
            items.forEach(i => {
                i.classList.remove('is-nav-selected');
                i.setAttribute('aria-pressed', 'false');
            });

            item.classList.add('is-nav-selected');
            item.setAttribute('aria-pressed', 'true');
            }

            // click
            items.forEach(item => {
            item.addEventListener('click', () => activateItem(item));
            });

            // keyboard enter
            items.forEach(item => {
            item.addEventListener('keydown', (e) => {
                if (e.key === "Enter") {
                e.preventDefault();
                activateItem(item);
                }
            });
            });

            return true;
        }

        // first try
        if (tryInitialize()) return;

        const bootstrapObserver = new MutationObserver(() => {
            if (tryInitialize()) {
            bootstrapObserver.disconnect();
            }
        });

        bootstrapObserver.observe(document.body, { childList: true, subtree: true });
    }

    //Function to remove product img alt at accessories section in product page
    function initProductImageAltFix() {
        function processImages(container) {
            const imgs = container.querySelectorAll('img:not([data-alt-fixed])');

            imgs.forEach(img => {
                img.setAttribute('alt', '');
                img.setAttribute('data-alt-fixed', 'true');
            });
        }

        // process existing elements
        document.querySelectorAll('.sg-pro-access-product').forEach(processImages);

        // Observe futures changes
        const observer = new MutationObserver(mutations => {
            mutations.forEach(mutation => {
                mutation.addedNodes.forEach(node => {
                    if (!(node instanceof HTMLElement)) return;

                    // Si se agrega directamente un contenedor
                    if (node.matches('.sg-pro-access-product')) {
                        processImages(node);
                    }

                    // Si dentro de un nodo agregado existen contenedores
                    const nestedContainers = node.querySelectorAll?.('.sg-pro-access-product');
                    nestedContainers?.forEach(processImages);

                    // También cubre casos donde se agregan IMG directamente
                    if (node.tagName === 'IMG' && node.closest('.sg-pro-access-product')) {
                        processImages(node.closest('.sg-pro-access-product'));
                    }
                });
            });
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    //Function add tabIndex 0 to product accessory link 
    function addTabIndexProductAccessoryLink(){
        function processQuickViewLinks(container) {
            const links = container.querySelectorAll('a.sg-pro-access-quick-view-btn:not([data-tabindex-fixed])');

            links.forEach(link => {
                link.setAttribute('tabindex', '0');
                link.setAttribute('data-tabindex-fixed', 'true');
            });
        }

        // Process existing containers 
        document.querySelectorAll('.sg-pro-access-product').forEach(processQuickViewLinks);

        // Lookin for DOM changes
        const observer = new MutationObserver(mutations => {
            mutations.forEach(mutation => {
                mutation.addedNodes.forEach(node => {
                    if (!(node instanceof HTMLElement)) return;

                    // Case 1: the added node IS the main container
                    if (node.matches('.sg-pro-access-product')) {
                        processQuickViewLinks(node);
                    }

                    // Case 2: the added node CONTAINS main containers
                    const nestedContainers = node.querySelectorAll?.('.sg-pro-access-product');
                    nestedContainers?.forEach(processQuickViewLinks);

                    // Case 3: the <a> is added directly without its container
                    if (
                        node.tagName === 'A' &&
                        node.classList.contains('sg-pro-access-quick-view-btn')
                    ) {
                        const parent = node.closest('.sg-pro-access-product');
                        if (parent) processQuickViewLinks(parent);
                    }
                });
            });
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    //Function to add aria-describedby to product accessory quick view link button
    function addAriaDescribedByProductAccessoryQuickViewButton(){
        //counter for IDs
        let uniqueIdCounter = 1;

        function processProductContainer(container) {
            if (!container || container.dataset.sgDescribedbyProcessed) return;
            // Mark container as processed to avoid reprocessing
            container.dataset.sgDescribedbyProcessed = "true";

            // --- 1. Find the product title link ---
            const titleLink = container.querySelector('.sg-pro-access-product-right .sg-pro-access-product-title');
            if (!titleLink) return;

            // Assign ID if missing
            if (!titleLink.id) {
                titleLink.id = `sg-title-${uniqueIdCounter++}`;
            }

            // --- 2. Find all Quick View buttons inside this product ---
            const quickViewLinks = container.querySelectorAll('a.sg-pro-access-quick-view-btn');

            quickViewLinks.forEach(link => {
                // Prevent double processing
                if (link.dataset.sgDescribedbyApplied) return;

                link.setAttribute('aria-describedby', titleLink.id);

                // Mark as processed
                link.dataset.sgDescribedbyApplied = "true";
            });
        }

        // --- Process already existing containers ---
        document.querySelectorAll('.sg-pro-access-product').forEach(container => {
            processProductContainer(container);
        });

        // --- Observe for async additions ---
        const observer = new MutationObserver(mutations => {
            mutations.forEach(mutation => {
                mutation.addedNodes.forEach(node => {
                    if (!(node instanceof HTMLElement)) return;

                    // Case 1: node IS the container
                    if (node.matches('.sg-pro-access-product')) {
                        processProductContainer(node);
                    }

                    // Case 2: node contains containers
                    const nestedContainers = node.querySelectorAll?.('.sg-pro-access-product');
                    nestedContainers?.forEach(processProductContainer);

                    // Case 3: Quick View link added alone
                    if (node.matches('a.sg-pro-access-quick-view-btn')) {
                        const parent = node.closest('.sg-pro-access-product');
                        if (parent) processProductContainer(parent);
                    }

                    // Case 4: Title link added alone
                    if (node.matches('.sg-pro-access-product-title')) {
                        const parent = node.closest('.sg-pro-access-product');
                        if (parent) processProductContainer(parent);
                    }
                });
            });
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    //Function to set focus to Frequently Bought Together title after click Bundle Your Order button
    function redirectFocusToFrenquenlyTittle(){
       const actionButton = document.querySelector('.button1');
       if(!actionButton) return;
       actionButton.addEventListener('click', function() {
        const titleToFocus = document.querySelector('.rebuy-widget-content > .primary-title');
            if (titleToFocus) {
                setTimeout(() => {
                    titleToFocus.setAttribute('tabindex', '-1');
                    titleToFocus.focus();
                    titleToFocus.removeAttribute('tabindex');
                }, 100);
            }
        });
    }

    //Function to add aria-hidden to true to divs with class pr oh
    function applyAriaHiddenTrue(){
        function applyAriaHidden() {
            const items = document.querySelectorAll('.product-image div.pr.oh');
            items.forEach(el => el.setAttribute('aria-hidden', 'true'));
        }

        // Apply to loaded elements
        applyAriaHidden();

        // Observe DOM for changes
        const observer = new MutationObserver(() => {
            applyAriaHidden();
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    //Function to upgrade p to h1 in add to cart modal
    function upgradePtoH1(){
        function upgradeToH1() {
            const container = document.querySelector('.added-to-cart');
            if (!container) return;

            const p = container.querySelector('p');
            if (!p || p.tagName === 'H1') return;

            const h1 = document.createElement('h1');
            h1.textContent = p.textContent;

            // Only copy selected visual styles
            const importantStyles = [
                'font-family',
                'font-size',
                'font-weight',
                'line-height',
                'color',
                'margin',
                'padding',
                'text-align',
                'letter-spacing',
                'text-transform'
            ];

            const computed = window.getComputedStyle(p);
            importantStyles.forEach(prop => {
                h1.style[prop] = computed.getPropertyValue(prop);
            });

            p.replaceWith(h1);
        }

        // Run
        upgradeToH1();

        // Handle async popup
        const observer = new MutationObserver(() => upgradeToH1());
        observer.observe(document.body, { childList: true, subtree: true });
    }

    //Function Add AriaLabel to close button
    function AddAriaLabelRemoveTitleModalCloseButton() {
        function protectButton(btn) {
            if (!btn) return;

            const applyFix = () => {
                btn.setAttribute('aria-label', 'close');
                btn.removeAttribute('title');
            };

            applyFix();

            // Prevent multiple observers
            if (btn.__fixed) return;
            btn.__fixed = true;

            // Watch for any attribute change on the button
            const attrObserver = new MutationObserver(() => applyFix());

            attrObserver.observe(btn, {
                attributes: true,
                attributeFilter: ['title', 'aria-label']
            });
        }

        const globalObserver = new MutationObserver((mutations) => {
            for (const m of mutations) {
                for (const node of m.addedNodes) {
                    if (!(node instanceof HTMLElement)) continue;

                    // If the button itself appears
                    if (node.matches('.mfp-close')) {
                        protectButton(node);
                    }

                    // If it appears nested inside a larger injected fragment
                    const nested = node.querySelector?.('.mfp-close');
                    if (nested) {
                        protectButton(nested);
                    }
                }
            }
        });

        globalObserver.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    //Function remove tabindex from rating span
    function removeTabIndexFromRatingSpan(){
        const items = document.querySelectorAll('.jdgm-rev__rating');
        if(!items) return;
        items.forEach(element => {
            element.removeAttribute('tabindex');
        });
    }

    //Function to concat stars word next to the end of the rating content
    function nestStartsWord(){
        function processLinks(container = document) {
            const links = container.querySelectorAll("a.jdgm-link");

            links.forEach(link => {
                // Avoid duplicates
                if (link.querySelector(".visually-hidden")) return;

                const span = document.createElement("span");
                span.className = "visually-hidden";
                span.textContent = "stars";

                link.appendChild(span);
            });
        }

        // Process existing items
        processLinks();

        // MutationObserver to check future elements
        const observer = new MutationObserver(mutations => {
            mutations.forEach(mutation => {
                mutation.addedNodes.forEach(node => {
                    if (!(node instanceof HTMLElement)) return;

                    // link node
                    if (node.matches?.("a.jdgm-link")) {
                        processLinks(node.parentElement);
                    }

                    // link inside node
                    if (node.querySelectorAll) {
                        processLinks(node);
                    }
                });
            });
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    //Function to add aria-modal true property to add to cart modal container
    function addAriaModalTrueToModal(){
        const observer = new MutationObserver(() => {
        const popup = document.querySelector('.white-popup.add-to-cart-popup.popup-added_to_cart');
            if (popup) {
                popup.setAttribute('aria-modal', 'true');
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    initVerticalSliderAria();

    initProductImageAltFix();

    addTabIndexProductAccessoryLink();

    addAriaDescribedByProductAccessoryQuickViewButton();

    redirectFocusToFrenquenlyTittle();

    applyAriaHiddenTrue();

    upgradePtoH1();

    AddAriaLabelRemoveTitleModalCloseButton();

    removeTabIndexFromRatingSpan();

    nestStartsWord();

    addAriaModalTrueToModal();
});