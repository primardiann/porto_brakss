(() => {
    "use strict";

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const connection = navigator.connection || {};
    const saveData = Boolean(connection.saveData) || /(^|-)2g$/.test(connection.effectiveType || "");

    /* ---------------------------------------------------------
       Reveal on scroll
    --------------------------------------------------------- */
    const revealElements = document.querySelectorAll(".reveal");

    if ("IntersectionObserver" in window) {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) {
                        return;
                    }

                    entry.target.classList.add("visible");
                    observer.unobserve(entry.target);
                });
            },
            { threshold: 0.12 }
        );

        revealElements.forEach((element) => revealObserver.observe(element));
    } else {
        revealElements.forEach((element) => element.classList.add("visible"));
    }

    /* ---------------------------------------------------------
       Mobile menu
    --------------------------------------------------------- */
    const menuToggle = document.querySelector(".menu-toggle");
    const mobileMenu = document.getElementById("mobile-menu");

    const setMenu = (open) => {
        if (!menuToggle || !mobileMenu) {
            return;
        }

        menuToggle.setAttribute("aria-expanded", String(open));
        menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        mobileMenu.setAttribute("aria-hidden", String(!open));
        mobileMenu.classList.toggle("open", open);
        document.body.classList.toggle("menu-open", open);
    };

    if (menuToggle && mobileMenu) {
        menuToggle.addEventListener("click", () => {
            setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                setMenu(false);
            }
        });

        window.matchMedia("(min-width: 769px)").addEventListener("change", (event) => {
            if (event.matches) {
                setMenu(false);
            }
        });
    }

    /* ---------------------------------------------------------
       Smooth anchors (closes the mobile menu too)
    --------------------------------------------------------- */
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
        link.addEventListener("click", (event) => {
            const targetId = link.getAttribute("href");

            if (!targetId || targetId === "#") {
                return;
            }

            const target = document.querySelector(targetId);

            if (!target) {
                return;
            }

            event.preventDefault();
            setMenu(false);

            // Wait one frame so body scroll is unlocked before scrolling.
            requestAnimationFrame(() => {
                target.scrollIntoView({
                    behavior: prefersReducedMotion ? "auto" : "smooth",
                    block: "start"
                });
            });

            history.replaceState(null, "", targetId);
        });
    });

    /* ---------------------------------------------------------
       Gallery videos: load only when near the viewport,
       play when visible, pause when not.
    --------------------------------------------------------- */
    const galleryVideos = document.querySelectorAll(".media-item video");

    galleryVideos.forEach((video) => {
        const wrapper = video.closest(".media-item");

        video.addEventListener("playing", () => {
            wrapper && wrapper.classList.add("is-playing");
        });

        if (saveData || prefersReducedMotion) {
            // Respect data saver / reduced motion: let the visitor tap to play.
            video.controls = true;
            video.removeAttribute("loop");
        }
    });

    if ("IntersectionObserver" in window && !saveData && !prefersReducedMotion) {
        const videoObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    const video = entry.target;

                    if (entry.isIntersecting) {
                        video.play().catch(() => {});
                    } else {
                        video.pause();
                    }
                });
            },
            { rootMargin: "120px 0px", threshold: 0.25 }
        );

        galleryVideos.forEach((video) => videoObserver.observe(video));
    }

    // Pause everything when the tab is hidden.
    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            galleryVideos.forEach((video) => video.pause());
        }
    });

    /* ---------------------------------------------------------
       SoundCloud: load the iframe only on demand
    --------------------------------------------------------- */
    const soundcloudButton = document.getElementById("soundcloud-load");
    const soundcloudEmbed = document.getElementById("soundcloud-embed");

    const loadSoundcloud = () => {
        if (!soundcloudEmbed || soundcloudEmbed.classList.contains("loaded")) {
            return;
        }

        const iframe = document.createElement("iframe");
        iframe.src = soundcloudEmbed.dataset.src;
        iframe.title = "BRAKSSSSS on SoundCloud";
        iframe.loading = "lazy";
        iframe.allow = "autoplay";
        iframe.setAttribute("scrolling", "no");
        iframe.setAttribute("frameborder", "no");

        soundcloudEmbed.appendChild(iframe);
        soundcloudEmbed.classList.add("loaded");

        if (soundcloudButton) {
            soundcloudButton.querySelector("span").textContent = "Player Loaded";
            soundcloudButton.disabled = true;
        }
    };

    if (soundcloudButton) {
        soundcloudButton.addEventListener("click", loadSoundcloud);
    }

    /* ---------------------------------------------------------
       Logo fallback: if logo.png is missing, show the text only
    --------------------------------------------------------- */
    document.querySelectorAll(".site-logo-img, .footer-logo").forEach((img) => {
        const hide = () => {
            img.style.display = "none";
        };

        img.addEventListener("error", hide);

        if (img.complete && img.naturalWidth === 0) {
            hide();
        }
    });

    /* ---------------------------------------------------------
       Active nav link
    --------------------------------------------------------- */
    const navLinks = document.querySelectorAll('.site-nav a[href^="#"]');
    const trackedSections = Array.from(navLinks)
        .map((link) => document.querySelector(link.getAttribute("href")))
        .filter(Boolean);

    if ("IntersectionObserver" in window) {
        const sectionObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) {
                        return;
                    }

                    const activeId = `#${entry.target.id}`;

                    navLinks.forEach((link) => {
                        link.classList.toggle("active", link.getAttribute("href") === activeId);
                    });
                });
            },
            { rootMargin: "-35% 0px -50% 0px", threshold: 0.01 }
        );

        trackedSections.forEach((section) => sectionObserver.observe(section));
    }

    /* ---------------------------------------------------------
       Scroll effects: progress bar, header, hero parallax, FAB
    --------------------------------------------------------- */
    const scrollProgressBar = document.querySelector(".scroll-progress");
    const siteHeader = document.querySelector(".site-header");
    const heroBackground = document.querySelector(".hero-background");
    const fab = document.querySelector(".fab-whatsapp");

    let ticking = false;

    const updateScrollEffects = () => {
        const scrollY = window.scrollY;

        if (siteHeader) {
            siteHeader.classList.toggle("scrolled", scrollY > 30);
        }

        if (scrollProgressBar) {
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = docHeight > 0 ? Math.min(Math.max(scrollY / docHeight, 0), 1) : 0;
            scrollProgressBar.style.transform = `scaleX(${progress})`;
        }

        if (heroBackground && !prefersReducedMotion && scrollY < window.innerHeight * 1.2) {
            heroBackground.style.setProperty("--parallax", `${scrollY * 0.18}px`);
        }

        if (fab) {
            fab.classList.toggle("show", scrollY > window.innerHeight * 0.6);
        }

        ticking = false;
    };

    const requestScrollUpdate = () => {
        if (!ticking) {
            ticking = true;
            requestAnimationFrame(updateScrollEffects);
        }
    };

    window.addEventListener("scroll", requestScrollUpdate, { passive: true });
    window.addEventListener("resize", requestScrollUpdate, { passive: true });
    updateScrollEffects();
})();