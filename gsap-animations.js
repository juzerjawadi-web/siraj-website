/**
 * GSAP & ScrollTrigger Choreography for Siraj — #1 in All Over Mumbai Commentator
 * GPU-composited transforms & opacity, integrated with Three.js scroll scrubs.
 */
(function () {
    'use strict';

    if (typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);
    gsap.config({ force3D: true });
    ScrollTrigger.config({ ignoreMobileResize: true });

    function initHeroAnimations() {
        const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        heroTl
            .from('header', { y: -24, opacity: 0, duration: 0.75, clearProps: 'transform' })
            .from('.hero-content h1', { y: 42, opacity: 0, duration: 0.9, clearProps: 'transform' }, '-=0.45')
            .from('.hero-content p', { y: 26, opacity: 0, duration: 0.75, clearProps: 'transform' }, '-=0.55')
            .from('#listen-demo-btn', { scale: 0.9, y: 18, opacity: 0, duration: 0.65, ease: 'back.out(1.6)', clearProps: 'transform' }, '-=0.45');

        // Scrub Hero 3D camera + subtle hero text parallax on scroll
        ScrollTrigger.create({
            trigger: '.hero-bg',
            start: 'top top',
            end: 'bottom top',
            scrub: 0.8,
            onUpdate: (self) => {
                if (window.__sirajThreeHero && typeof window.__sirajThreeHero.setScrollProgress === 'function') {
                    window.__sirajThreeHero.setScrollProgress(self.progress);
                }
            }
        });

        gsap.to('.hero-content', {
            y: -60,
            opacity: 0.25,
            ease: 'none',
            scrollTrigger: {
                trigger: '.hero-bg',
                start: 'top top',
                end: 'bottom top',
                scrub: 0.6
            }
        });
    }

    function initSixesSection() {
        const sec = document.querySelector('.squiggly-section');
        if (!sec) return;

        gsap.from('.squiggly-section h2', {
            y: 45,
            scale: 0.94,
            opacity: 0,
            duration: 0.9,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
                trigger: sec,
                start: 'top 78%',
                once: true
            }
        });

        ScrollTrigger.create({
            trigger: sec,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.8,
            onUpdate: (self) => {
                if (window.__sirajThreeSixes && typeof window.__sirajThreeSixes.setScrollProgress === 'function') {
                    window.__sirajThreeSixes.setScrollProgress(self.progress);
                }
            }
        });
    }

    function initSectionReveals() {
        // Section Headers (line draw + title slide)
        document.querySelectorAll('.section-header').forEach((header) => {
            const title = header.querySelector('h2');
            const line = header.querySelector('.section-line');
            const icon = header.querySelector('.section-icon');

            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: header,
                    start: 'top 84%',
                    once: true
                }
            });

            if (title) tl.from(title, { x: -28, opacity: 0, duration: 0.7, ease: 'power3.out', clearProps: 'transform' });
            if (line) tl.from(line, { scaleX: 0, transformOrigin: 'left center', duration: 0.75, ease: 'power2.out' }, '-=0.45');
            if (icon) tl.from(icon, { x: -16, opacity: 0, duration: 0.5, ease: 'power2.out', clearProps: 'transform' }, '-=0.4');
        });

        // About Section
        if (document.querySelector('.about-left')) {
            gsap.from('.about-left', {
                x: -40,
                opacity: 0,
                duration: 0.85,
                ease: 'power3.out',
                clearProps: 'transform',
                scrollTrigger: { trigger: '.about-grid', start: 'top 78%', once: true }
            });
        }
        if (document.querySelector('.about-right')) {
            gsap.from('.about-right .about-desc', {
                y: 28,
                opacity: 0,
                duration: 0.75,
                stagger: 0.14,
                ease: 'power3.out',
                clearProps: 'transform',
                scrollTrigger: { trigger: '.about-grid', start: 'top 78%', once: true }
            });
        }

        // Stats Cards (3D tilt stagger)
        const statCards = document.querySelectorAll('.stat-card');
        if (statCards.length) {
            gsap.from(statCards, {
                y: 44,
                opacity: 0,
                scale: 0.94,
                duration: 0.75,
                stagger: 0.14,
                ease: 'back.out(1.4)',
                clearProps: 'transform',
                scrollTrigger: {
                    trigger: '#stats',
                    start: 'top 80%',
                    once: true
                }
            });
        }

        // Flip Board
        if (document.querySelector('.flip-board-section')) {
            gsap.from('.flip-board-section h2, #flip-board', {
                y: 36,
                opacity: 0,
                duration: 0.8,
                stagger: 0.18,
                ease: 'power3.out',
                clearProps: 'transform',
                scrollTrigger: { trigger: '.flip-board-section', start: 'top 80%', once: true }
            });
        }

        // Video Highlights Header & Cards
        if (document.querySelector('.video-header')) {
            gsap.from('.video-header > *', {
                y: 28,
                opacity: 0,
                duration: 0.7,
                stagger: 0.1,
                ease: 'power3.out',
                clearProps: 'transform',
                scrollTrigger: { trigger: '.video-header', start: 'top 82%', once: true }
            });
        }
        const videoCards = document.querySelectorAll('.video-card');
        if (videoCards.length) {
            gsap.from(videoCards, {
                y: 42,
                opacity: 0,
                duration: 0.75,
                stagger: 0.12,
                ease: 'power3.out',
                clearProps: 'transform',
                scrollTrigger: { trigger: '.video-grid', start: 'top 80%', once: true }
            });
        }

        // Testimonials Section
        if (document.querySelector('#testimonials')) {
            gsap.from('#testimonials .testi-header, #testimonials .testi-grid-wrapper', {
                y: 36,
                opacity: 0,
                duration: 0.8,
                stagger: 0.15,
                ease: 'power3.out',
                clearProps: 'transform',
                scrollTrigger: { trigger: '#testimonials', start: 'top 80%', once: true }
            });
        }

        // Timeline Section
        const timelineItems = document.querySelectorAll('#timeline .timeline-item, #timeline .timeline-card');
        if (timelineItems.length) {
            gsap.from(timelineItems, {
                y: 36,
                opacity: 0,
                duration: 0.7,
                stagger: 0.12,
                ease: 'power3.out',
                clearProps: 'transform',
                scrollTrigger: { trigger: '#timeline', start: 'top 78%', once: true }
            });
        }

        // Client Reviews & Apple Hello Sections
        ['#client-reviews', '#apple-hello'].forEach((sel) => {
            const el = document.querySelector(sel);
            if (!el) return;
            gsap.from(el, {
                y: 32,
                opacity: 0.35,
                duration: 0.8,
                ease: 'power2.out',
                clearProps: 'transform',
                scrollTrigger: { trigger: el, start: 'top 85%', once: true }
            });
        });
    }

    function boot() {
        initHeroAnimations();
        initSixesSection();
        initSectionReveals();
        window.addEventListener('load', () => {
            ScrollTrigger.refresh();
        }, { once: true });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
})();
