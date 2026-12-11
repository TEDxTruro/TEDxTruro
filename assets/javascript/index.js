document.addEventListener("DOMContentLoaded", function () {
    const menuIcon = document.getElementById("nav-menu-icon");
    const navLinks = document.querySelector(".nav-links");

    if (menuIcon && navLinks) {
        menuIcon.addEventListener("click", () => {
            navLinks.classList.toggle("open");
        });

        document.addEventListener("click", (e) => {
            if (
                window.innerWidth <= 900 &&
                !navLinks.contains(e.target) &&
                !menuIcon.contains(e.target)
            ) {
                navLinks.classList.remove("open");
            }
        });
    }

    // Slideshow modal logic for img elements (only if modal exists)
    const modal = document.getElementById("slideshow-modal");
    if (modal) {
        const images = Array.from(
            document.querySelectorAll("#home-memorable-moments-photos img")
        );
        const modalImg = document.getElementById("slideshow-img");
        const closeBtn = document.querySelector(".slideshow-close");
        const prevBtn = document.querySelector(".slideshow-prev");
        const nextBtn = document.querySelector(".slideshow-next");
        let currentIndex = 0;
        // The slideshow shows an image's larger copy (data-full) when it has one.
        const fullSrc = (img) => img.dataset.full || img.src;

        const counter = document.createElement("div");
        counter.className = "slideshow-counter";
        modal.appendChild(counter);

        function updateCounter() {
            counter.textContent = `${currentIndex + 1} / ${images.length}`;
        }

        function openModal(index) {
            currentIndex = index;
            modalImg.src = fullSrc(images[currentIndex]);
            modal.classList.add("active");
            modal.style.display = "flex";
            updateCounter();
        }
        function closeModal() {
            modal.classList.remove("active");
            modal.style.display = "none";
        }
        function showPrev() {
            currentIndex = (currentIndex - 1 + images.length) % images.length;
            modalImg.src = fullSrc(images[currentIndex]);
            updateCounter();
        }
        function showNext() {
            currentIndex = (currentIndex + 1) % images.length;
            modalImg.src = fullSrc(images[currentIndex]);
            updateCounter();
        }

        images.forEach((img, idx) => {
            img.addEventListener("click", () => openModal(idx));
        });
        closeBtn.addEventListener("click", closeModal);
        prevBtn.addEventListener("click", showPrev);
        nextBtn.addEventListener("click", showNext);

        modal.addEventListener("click", (e) => {
            if (e.target === modal) closeModal();
        });
        document.addEventListener("keydown", (e) => {
            if (!modal.classList.contains("active")) return;
            if (e.key === "Escape") closeModal();
            if (e.key === "ArrowLeft") showPrev();
            if (e.key === "ArrowRight") showNext();
        });

        // Touch events for slideshow navigation
        let touchStartX = 0;
        let touchEndX = 0;

        modal.addEventListener("touchstart", function (e) {
            if (e.touches.length === 1) {
                touchStartX = e.touches[0].clientX;
            }
        });

        modal.addEventListener("touchend", function (e) {
            touchEndX = e.changedTouches[0].clientX;
            if (touchEndX < touchStartX - 40) {
                showNext();
            } else if (touchEndX > touchStartX + 40) {
                showPrev();
            }
        });
    }

    // Disable parallax effect if iOS device
    var platform = navigator.platform.toLowerCase();
    if (platform.includes("ipad") || platform.includes("iphone")) {
        document.querySelectorAll(".parallax").forEach((el) => {
            el.style.backgroundAttachment = "scroll";
        });
    }

    // Dropdown collapsible logic
    document.querySelectorAll('.dropdown > .dropbtn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const parent = btn.parentElement;
            parent.classList.toggle('open');
            document.querySelectorAll('.dropdown').forEach(d => {
                if (d !== parent) d.classList.remove('open');
            });
        });
    });

    document.addEventListener('click', function(e) {
        if (!e.target.closest('.dropdown')) {
            document.querySelectorAll('.dropdown').forEach(d => d.classList.remove('open'));
        }
    });

    // Speakers page collapsible year sections
    // Collapsible helper used by speakers and partners
    function setUpCollapsibleSection(heading, section, isExpandedDefault) {
        if (!heading || !section) return;

        const sectionId = section.id || `section-${Math.random().toString(36).slice(2, 8)}`;
        section.id = sectionId;
        heading.setAttribute("role", "button");
        heading.setAttribute("tabindex", "0");
        heading.setAttribute("aria-controls", sectionId);

        const setExpanded = (isExpanded) => {
            section.classList.toggle("collapsed", !isExpanded);
            heading.classList.toggle("collapsed", !isExpanded);
            heading.setAttribute("aria-expanded", isExpanded ? "true" : "false");
        };

        setExpanded(Boolean(isExpandedDefault));

        const toggleSection = () => {
            const isExpanded = heading.getAttribute("aria-expanded") === "true";
            setExpanded(!isExpanded);
        };

        heading.addEventListener("click", toggleSection);
        heading.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                toggleSection();
            }
        });
    }

    // Speakers page collapsible year sections (2026, 2025): closed by default. The 2027 section above them is always open.
    const speakerSections = document.querySelectorAll("#speakers-landing-page .speakers");
    speakerSections.forEach((section) => {
        const heading = section.querySelector("h2");
        if (!heading) return;
        setUpCollapsibleSection(heading, section, false);
    });

    // Partners page: 2027 always open; 2026 collapsible and open; 2025 collapsible and closed
    const partnersContainer = document.getElementById("partners-landing-page");
    if (partnersContainer) {
        const heading2026 = partnersContainer.querySelector("#partners-2026");
        const list2026 = document.getElementById("partners-2026-list");
        setUpCollapsibleSection(heading2026, list2026, true);

        const heading = partnersContainer.querySelector("#partners-2025");
        const section = heading ? heading.nextElementSibling : null;
        if (heading && section && section.classList.contains("partner-section")) {
            setUpCollapsibleSection(heading, section, false);
        }
    }

    // Talks page collapsible year sections
    const talks2026Container = document.getElementById("talks-2026-container");
    if (talks2026Container) {
        const heading = talks2026Container.querySelector("h2");
        setUpCollapsibleSection(heading, talks2026Container, true);
    }

    const talks2025Container = document.getElementById("talks-2025-container");
    if (talks2025Container) {
        const heading = talks2025Container.querySelector("h2");
        setUpCollapsibleSection(heading, talks2025Container, false);
    }
});

// Speaker applications close at 23:59 on 28 December 2026 (UK time). After that, hide the Apply buttons
// and show the "applications closed" lines, with no change to the site needed on the day.
(function () {
    var closesAt = Date.parse('2026-12-28T23:59:00Z');
    if (isNaN(closesAt) || Date.now() < closesAt) return;
    var open = document.querySelectorAll('[data-apply="open"]');
    for (var i = 0; i < open.length; i++) open[i].style.display = 'none';
    var closed = document.querySelectorAll('[data-apply="closed"]');
    for (var j = 0; j < closed.length; j++) closed[j].hidden = false;
})();
