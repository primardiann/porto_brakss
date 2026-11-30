const revealElements = document.querySelectorAll(".reveal");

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
    {
        threshold: 0.12
    }
);

revealElements.forEach((element) => {
    revealObserver.observe(element);
});


const anchorLinks = document.querySelectorAll(
    'a[href^="#"]'
);

anchorLinks.forEach((link) => {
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

        target.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

        history.replaceState(
            null,
            "",
            targetId
        );
    });
});


const galleryVideos = document.querySelectorAll(
    ".media-item video"
);

const videoObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.play().catch(() => {});
            } else {
                entry.target.pause();
            }
        });
    },
    {
        threshold: 0.25
    }
);

galleryVideos.forEach((video) => {
    videoObserver.observe(video);
});


const navLinks = document.querySelectorAll('.site-nav a[href^="#"]');
const trackedSections = Array.from(navLinks)
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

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
    {
        rootMargin: "-35% 0px -50% 0px",
        threshold: 0.01
    }
);

trackedSections.forEach((section) => {
    sectionObserver.observe(section);
});


const scrollProgressBar = document.querySelector(".scroll-progress");
const siteHeader = document.querySelector(".site-header");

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
};

window.addEventListener("scroll", updateScrollEffects, { passive: true });
window.addEventListener("resize", updateScrollEffects, { passive: true });
updateScrollEffects();


const musicTracks = document.querySelectorAll(".track");
const youtubePlayer = document.querySelector(".youtube-player");
const youtubeFallback = document.querySelector(".youtube-fallback");

let currentVideoId = null;
let youtubeTimeout = null;

musicTracks.forEach((track) => {
    track.addEventListener("click", (event) => {
        const videoId = track.dataset.videoId;

        if (!videoId || typeof loadYouTubeVideo !== "function") {
            return;
        }

        event.preventDefault();

        musicTracks.forEach((item) => {
            item.classList.remove("active");
        });

        track.classList.add("active");
        currentVideoId = videoId;

        loadYouTubeVideo(videoId);

        if (youtubePlayer) {
            youtubePlayer.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        }
    });
});

if (youtubePlayer) {
    youtubePlayer.addEventListener(
        "load",
        () => {
            clearTimeout(youtubeTimeout);

            if (!currentVideoId) {
                return;
            }

            if (youtubeFallback) {
                youtubeFallback.classList.remove("visible");
            }
        }
    );
}