/**
 * Unified Lenis + GSAP + ScrollTrigger Choreography
 * Single animation ticker, responsive matchMedia(), GPU-composited transforms,
 * and automatic media/scroll synchronization.
 */
(function () {
    'use strict';

    if (typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') return;

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);
    gsap.config({ force3D: true });
    ScrollTrigger.config({ ignoreMobileResize: true });

    const prefersReducedMotion = Boolean(
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );

    let lenis = null;
    let tickerCallback = null;
    let gsapCtx = null;
    let mm = null;

    function initLenis() {
        if (prefersReducedMotion || typeof window.Lenis === 'undefined') return;

        lenis = new window.Lenis({
            autoRaf: false,
            lerp: 0.1,
            smoothWheel: true,
            wheelMultiplier: 1,
            touchMultiplier: 1,
            syncTouch: false
        });

        lenis.on('scroll', ScrollTrigger.update);

        tickerCallback = (time) => {
            if (lenis) lenis.raf(time * 1000);
        };
        gsap.ticker.add(tickerCallback);
        gsap.ticker.lagSmoothing(0);

        window.__sirajLenis = lenis;

        // Smooth anchor navigation without breaking modal/button triggers
        document.addEventListener('click', (e) => {
            const link = e.target.closest('a[href^="#"]');
            if (!link) return;
            const href = link.getAttribute('href');
            if (!href || href === '#' || href === '#signin' || href === '#auth' || href === '#auth-modal' || href === '#listen-demo-btn') {
                return;
            }
            const targetId = href.split('?')[0];
            const targetEl = document.querySelector(targetId);
            if (targetEl && lenis) {
                e.preventDefault();
                lenis.scrollTo(targetEl, { offset: 0, duration: 1.1 });
            }
        });
    }

    function initVideoViewportGuard() {
        const videos = document.querySelectorAll('video');
        if (!videos.length || !('IntersectionObserver' in window)) return;

        const vObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                const video = entry.target;
                if (!entry.isIntersecting && !video.paused) {
                    video.pause();
                }
            });
        }, { threshold: 0.05 });

        videos.forEach((v) => vObserver.observe(v));
    }

    function initChoreography() {
        if (prefersReducedMotion) return;

        mm = gsap.matchMedia();

        mm.add(
            {
                isDesktop: '(min-width: 768px)',
                isMobile: '(max-width: 767px)'
            },
            (context) => {
                const { isMobile } = context.conditions;
                const yDist = isMobile ? 22 : 38;
                const xDist = isMobile ? 20 : 38;

                // 1. Hero Entrance Timeline with coordinated labels
                const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
                heroTl
                    .addLabel('heroStart')
                    .from('header', { y: -18, autoAlpha: 0, duration: 0.65, clearProps: 'transform,visibility' }, 'heroStart')
                    .from('.hero-content h1', { y: yDist, autoAlpha: 0, duration: 0.85, clearProps: 'transform,visibility' }, 'heroStart+=0.15')
                    .from('.hero-content p', { y: 20, autoAlpha: 0, duration: 0.7, clearProps: 'transform,visibility' }, 'heroStart+=0.32')
                    .from('#listen-demo-btn', { scale: 0.92, y: 14, autoAlpha: 0, duration: 0.6, ease: 'back.out(1.5)', clearProps: 'transform,visibility' }, 'heroStart+=0.45');

                // Scrub Hero 3D camera + subtle hero text parallax
                ScrollTrigger.create({
                    trigger: '.hero-bg',
                    start: 'top top',
                    end: 'bottom top',
                    scrub: 0.6,
                    invalidateOnRefresh: true,
                    onUpdate: (self) => {
                        if (window.__sirajThreeHero && typeof window.__sirajThreeHero.setScrollProgress === 'function') {
                            window.__sirajThreeHero.setScrollProgress(self.progress);
                        }
                    }
                });

                if (!isMobile) {
                    gsap.to('.hero-content', {
                        y: -50,
                        opacity: 0.28,
                        ease: 'none',
                        scrollTrigger: {
                            trigger: '.hero-bg',
                            start: 'top top',
                            end: 'bottom top',
                            scrub: 0.6,
                            invalidateOnRefresh: true
                        }
                    });
                }

                // 2. Sixes Section + Three.js Stadium Orbit Scrub
                const sixesSec = document.querySelector('.squiggly-section');
                if (sixesSec) {
                    gsap.from('.squiggly-section h2', {
                        y: yDist,
                        scale: 0.95,
                        opacity: 0,
                        duration: 0.8,
                        ease: 'power3.out',
                        clearProps: 'transform',
                        scrollTrigger: { trigger: sixesSec, start: 'top 82%', once: true }
                    });

                    ScrollTrigger.create({
                        trigger: sixesSec,
                        start: 'top bottom',
                        end: 'bottom top',
                        scrub: 0.6,
                        invalidateOnRefresh: true,
                        onUpdate: (self) => {
                            if (window.__sirajThreeSixes && typeof window.__sirajThreeSixes.setScrollProgress === 'function') {
                                window.__sirajThreeSixes.setScrollProgress(self.progress);
                            }
                        }
                    });
                }

                // 3. Section Headers
                document.querySelectorAll('.section-header').forEach((header) => {
                    const title = header.querySelector('h2');
                    const line = header.querySelector('.section-line');
                    const icon = header.querySelector('.section-icon');

                    const tl = gsap.timeline({
                        scrollTrigger: { trigger: header, start: 'top 86%', once: true }
                    });

                    if (title) tl.from(title, { x: -xDist * 0.7, opacity: 0, duration: 0.65, ease: 'power3.out', clearProps: 'transform' });
                    if (line) tl.from(line, { scaleX: 0, transformOrigin: 'left center', duration: 0.7, ease: 'power2.out' }, '-=0.4');
                    if (icon) tl.from(icon, { x: -12, opacity: 0, duration: 0.45, ease: 'power2.out', clearProps: 'transform' }, '-=0.35');
                });

                // 4. About Section
                if (document.querySelector('.about-left')) {
                    gsap.from('.about-left', {
                        x: isMobile ? 0 : -xDist,
                        y: isMobile ? yDist : 0,
                        opacity: 0,
                        duration: 0.75,
                        ease: 'power3.out',
                        clearProps: 'transform',
                        scrollTrigger: { trigger: '.about-grid', start: 'top 82%', once: true }
                    });
                }
                if (document.querySelector('.about-right')) {
                    gsap.from('.about-right .about-desc', {
                        y: 22,
                        opacity: 0,
                        duration: 0.7,
                        stagger: 0.12,
                        ease: 'power3.out',
                        clearProps: 'transform',
                        scrollTrigger: { trigger: '.about-grid', start: 'top 82%', once: true }
                    });
                }

                // 5. Stats Cards
                const statCards = document.querySelectorAll('.stat-card');
                if (statCards.length) {
                    gsap.from(statCards, {
                        y: yDist,
                        opacity: 0,
                        scale: 0.95,
                        duration: 0.7,
                        stagger: 0.12,
                        ease: 'back.out(1.3)',
                        clearProps: 'transform',
                        scrollTrigger: { trigger: '#stats', start: 'top 84%', once: true }
                    });
                }

                // 6. Flip Board
                if (document.querySelector('.flip-board-section')) {
                    gsap.from('.flip-board-section h2, #flip-board', {
                        y: yDist,
                        opacity: 0,
                        duration: 0.75,
                        stagger: 0.15,
                        ease: 'power3.out',
                        clearProps: 'transform',
                        scrollTrigger: { trigger: '.flip-board-section', start: 'top 84%', once: true }
                    });
                }

                // 7. Video Highlights
                if (document.querySelector('.video-header')) {
                    gsap.from('.video-header > *', {
                        y: 24,
                        opacity: 0,
                        duration: 0.65,
                        stagger: 0.1,
                        ease: 'power3.out',
                        clearProps: 'transform',
                        scrollTrigger: { trigger: '.video-header', start: 'top 85%', once: true }
                    });
                }
                const videoCards = document.querySelectorAll('.video-card');
                if (videoCards.length) {
                    gsap.from(videoCards, {
                        y: yDist,
                        opacity: 0,
                        duration: 0.7,
                        stagger: 0.1,
                        ease: 'power3.out',
                        clearProps: 'transform',
                        scrollTrigger: { trigger: '.video-grid', start: 'top 84%', once: true }
                    });
                }

                // 8. Testimonials & Timeline
                if (document.querySelector('#testimonials')) {
                    gsap.from('#testimonials .testi-header, #testimonials .testi-grid-wrapper', {
                        y: yDist,
                        opacity: 0,
                        duration: 0.75,
                        stagger: 0.12,
                        ease: 'power3.out',
                        clearProps: 'transform',
                        scrollTrigger: { trigger: '#testimonials', start: 'top 84%', once: true }
                    });
                }

                const timelineItems = document.querySelectorAll('#timeline .timeline-item, #timeline .timeline-card');
                if (timelineItems.length) {
                    gsap.from(timelineItems, {
                        y: yDist,
                        opacity: 0,
                        duration: 0.65,
                        stagger: 0.1,
                        ease: 'power3.out',
                        clearProps: 'transform',
                        scrollTrigger: { trigger: '#timeline', start: 'top 82%', once: true }
                    });
                }

                // 9. Client Reviews & Apple Hello Signature
                ['#client-reviews', '#apple-hello'].forEach((sel) => {
                    const el = document.querySelector(sel);
                    if (!el) return;
                    gsap.from(el, {
                        y: 26,
                        opacity: 0.45,
                        duration: 0.75,
                        ease: 'power2.out',
                        clearProps: 'transform,opacity',
                        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
                    });
                });
            }
        );
    }

    function cleanup() {
        if (tickerCallback) {
            gsap.ticker.remove(tickerCallback);
            tickerCallback = null;
        }
        if (lenis) {
            lenis.destroy();
            lenis = null;
            window.__sirajLenis = null;
        }
        if (mm) {
            mm.revert();
            mm = null;
        }
        if (gsapCtx) {
            gsapCtx.revert();
            gsapCtx = null;
        }
    }

    function boot() {
        initLenis();
        initVideoViewportGuard();
        gsapCtx = gsap.context(() => {
            initChoreography();
        });

        window.addEventListener('load', () => {
            ScrollTrigger.refresh();
            if (lenis) lenis.resize();
        }, { once: true });

        window.addEventListener('orientationchange', () => {
            setTimeout(() => {
                ScrollTrigger.refresh();
                if (lenis) lenis.resize();
            }, 250);
        }, { passive: true });

        window.addEventListener('pagehide', cleanup, { once: true });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
})();
