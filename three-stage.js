/**
 * Three.js WebGL Experiences for Siraj — #1 in All Over Mumbai Commentator
 * 1. Hero 3D Electric Voice Core, Equalizer Ring & Stadium Floodlight Particles
 * 2. Sixes Section 3D Stadium Dome & Orbiting Sixes Spheres
 * Both scenes use IntersectionObserver auto-pause and cap pixel ratio for 60fps.
 */
(function () {
    'use strict';

    if (typeof window.THREE === 'undefined') return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const THREE = window.THREE;

    function createGlowTexture() {
        const size = 64;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
        grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
        grad.addColorStop(0.25, 'rgba(0, 240, 255, 0.85)');
        grad.addColorStop(0.6, 'rgba(0, 240, 255, 0.2)');
        grad.addColorStop(1, 'rgba(0, 240, 255, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, size, size);
        const tex = new THREE.CanvasTexture(canvas);
        return tex;
    }

    // =========================================================================
    // 1. HERO 3D ELECTRIC VOICE & STADIUM STAGE
    // =========================================================================
    function initHeroStage() {
        const canvas = document.getElementById('three-hero-canvas');
        const container = document.querySelector('.hero-bg');
        if (!canvas || !container) return;

        let renderer;
        try {
            renderer = new THREE.WebGLRenderer({
                canvas,
                alpha: true,
                antialias: true,
                powerPreference: 'high-performance'
            });
        } catch (e) {
            return; // Graceful WebGL fallback
        }

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(48, container.clientWidth / (container.clientHeight || 1), 0.1, 100);
        camera.position.set(0, 0, 7.5);

        const isMobileInit = window.innerWidth < 768;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileInit ? 1.5 : 2));
        renderer.setSize(container.clientWidth, container.clientHeight);

        // Lighting
        const ambient = new THREE.AmbientLight(0x0a2e24, 1.4);
        scene.add(ambient);

        const cyanLight = new THREE.PointLight(0x00f0ff, 3.2, 20);
        cyanLight.position.set(3, 2, 4);
        scene.add(cyanLight);

        const emeraldLight = new THREE.PointLight(0x10b981, 2.2, 18);
        emeraldLight.position.set(-4, -2, 3);
        scene.add(emeraldLight);

        // Core Group (shifted right on desktop to balance left-aligned hero copy)
        const coreGroup = new THREE.Group();
        const isMobile = window.innerWidth < 900;
        coreGroup.position.set(isMobile ? 0 : 2.1, isMobile ? -0.3 : 0.1, 0);
        coreGroup.scale.setScalar(isMobile ? 0.72 : 1);
        scene.add(coreGroup);

        // Inner dark crystal core
        const innerGeo = new THREE.IcosahedronGeometry(0.88, 1);
        const innerMat = new THREE.MeshStandardMaterial({
            color: 0x05241b,
            emissive: 0x005566,
            emissiveIntensity: 0.7,
            roughness: 0.25,
            metalness: 0.85,
            flatShading: true
        });
        const innerCore = new THREE.Mesh(innerGeo, innerMat);
        coreGroup.add(innerCore);

        // Outer electric cyan wireframe geodesic shell
        const wireGeo = new THREE.IcosahedronGeometry(1.18, 2);
        const wireMat = new THREE.MeshBasicMaterial({
            color: 0x00f0ff,
            wireframe: true,
            transparent: true,
            opacity: 0.38,
            blending: THREE.AdditiveBlending
        });
        const wireShell = new THREE.Mesh(wireGeo, wireMat);
        coreGroup.add(wireShell);

        // 3 Orbiting Stadium Light Rings
        const rings = [];
        const ringConfigs = [
            { radius: 1.65, tube: 0.016, color: 0x00f0ff, opacity: 0.65, tiltX: 1.15, tiltY: 0.4 },
            { radius: 2.05, tube: 0.012, color: 0x10b981, opacity: 0.45, tiltX: -0.9, tiltY: 0.7 },
            { radius: 2.45, tube: 0.009, color: 0x00f0ff, opacity: 0.28, tiltX: 0.45, tiltY: -1.1 }
        ];
        ringConfigs.forEach((cfg) => {
            const rGeo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 12, 96);
            const rMat = new THREE.MeshBasicMaterial({
                color: cfg.color,
                transparent: true,
                opacity: cfg.opacity,
                blending: THREE.AdditiveBlending
            });
            const ring = new THREE.Mesh(rGeo, rMat);
            ring.rotation.set(cfg.tiltX, cfg.tiltY, 0);
            coreGroup.add(ring);
            rings.push(ring);
        });

        // 20-bar Circular Voice Equalizer Ring
        const eqGroup = new THREE.Group();
        const eqBars = [];
        const barCount = 20;
        const barGeo = new THREE.BoxGeometry(0.05, 0.28, 0.05);
        for (let i = 0; i < barCount; i++) {
            const angle = (i / barCount) * Math.PI * 2;
            const barMat = new THREE.MeshBasicMaterial({
                color: i % 2 === 0 ? 0x00f0ff : 0x34d399,
                transparent: true,
                opacity: 0.75,
                blending: THREE.AdditiveBlending
            });
            const bar = new THREE.Mesh(barGeo, barMat);
            const radius = 1.42;
            bar.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
            bar.rotation.z = angle + Math.PI / 2;
            eqGroup.add(bar);
            eqBars.push({ mesh: bar, phase: i * 0.45 });
        }
        eqGroup.rotation.x = 0.35;
        coreGroup.add(eqGroup);

        // Stadium Floodlight Particle Field (scaled for mobile 60fps)
        const particleCount = isMobileInit ? 160 : 360;
        const positions = new Float32Array(particleCount * 3);
        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 18;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 11;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 9 - 1.5;
        }
        const pGeo = new THREE.BufferGeometry();
        pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const pMat = new THREE.PointsMaterial({
            size: 0.14,
            map: createGlowTexture(),
            transparent: true,
            opacity: 0.65,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        });
        const particles = new THREE.Points(pGeo, pMat);
        scene.add(particles);

        // State for mouse parallax & GSAP scroll scrub
        const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
        const demoStatusEl = document.getElementById('demo-player-status');
        let scrollProgress = 0;
        let isVisible = true;
        let isTickerActive = false;
        let rafId = null;
        const clock = new THREE.Clock();

        if (!isMobileInit) {
            window.addEventListener('pointermove', (e) => {
                pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
                pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
            }, { passive: true });
        }

        function handleResize() {
            const w = container.clientWidth;
            const h = container.clientHeight || 1;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
            const mobile = w < 900;
            coreGroup.position.x = mobile ? 0 : 2.1;
            coreGroup.position.y = mobile ? -0.3 : 0.1;
            coreGroup.scale.setScalar(mobile ? 0.72 : 1);
        }
        window.addEventListener('resize', handleResize, { passive: true });

        function renderFrame() {
            if (!isVisible || document.hidden) {
                stopLoop();
                return;
            }

            const t = clock.getElapsedTime();
            const isDemoPlaying = demoStatusEl && demoStatusEl.style.display !== 'none';
            const energy = isDemoPlaying ? 2.4 : 1.0;

            pointer.x += (pointer.tx - pointer.x) * 0.05;
            pointer.y += (pointer.ty - pointer.y) * 0.05;

            // Core rotation + voice pulse
            innerCore.rotation.y = t * 0.35 * energy;
            innerCore.rotation.x = t * 0.2;
            const pulse = 1 + Math.sin(t * 3.2 * energy) * (isDemoPlaying ? 0.09 : 0.03);
            wireShell.scale.setScalar(pulse);
            wireShell.rotation.y = -t * 0.22 * energy + scrollProgress * 2.2;
            wireShell.rotation.z = t * 0.14;

            // Rings orbit
            rings[0].rotation.z = t * 0.4 * energy;
            rings[1].rotation.z = -t * 0.3 * energy;
            rings[2].rotation.x += 0.003 * energy;

            // Equalizer bars react to voice demo
            eqGroup.rotation.z = t * 0.15;
            for (let i = 0; i < eqBars.length; i++) {
                const b = eqBars[i];
                const wave = Math.sin(t * (isDemoPlaying ? 9.5 : 3.0) + b.phase);
                const sy = isDemoPlaying ? 0.7 + Math.abs(wave) * 2.1 : 0.55 + Math.abs(wave) * 0.65;
                b.mesh.scale.y = sy;
            }

            // Particles drift
            particles.rotation.y = t * 0.025 + pointer.x * 0.08;
            particles.rotation.x = pointer.y * 0.05;

            // Camera parallax + GSAP ScrollTrigger scrub
            camera.position.x = pointer.x * 0.45;
            camera.position.y = -pointer.y * 0.3 + scrollProgress * 1.1;
            camera.position.z = 7.5 - scrollProgress * 2.4;
            camera.lookAt(coreGroup.position.x * 0.35, 0, 0);

            renderer.render(scene, camera);

            if (!window.gsap && isVisible && !document.hidden) {
                rafId = requestAnimationFrame(renderFrame);
            }
        }

        function startLoop() {
            if (isTickerActive || rafId) return;
            clock.getDelta();
            if (window.gsap && window.gsap.ticker) {
                isTickerActive = true;
                window.gsap.ticker.add(renderFrame);
            } else {
                rafId = requestAnimationFrame(renderFrame);
            }
        }

        function stopLoop() {
            if (isTickerActive && window.gsap && window.gsap.ticker) {
                window.gsap.ticker.remove(renderFrame);
                isTickerActive = false;
            }
            if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                isVisible = entry.isIntersecting;
                if (isVisible && !document.hidden) {
                    startLoop();
                } else {
                    stopLoop();
                }
            });
        }, { threshold: 0.02 });
        observer.observe(container);

        document.addEventListener('visibilitychange', () => {
            if (!document.hidden && isVisible) {
                startLoop();
            } else {
                stopLoop();
            }
        });

        canvas.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            stopLoop();
        });

        window.addEventListener('pagehide', () => {
            stopLoop();
            observer.disconnect();
            renderer.dispose();
        }, { once: true });

        window.__sirajThreeHero = {
            setScrollProgress(p) {
                scrollProgress = Math.max(0, Math.min(1, p));
            }
        };

        startLoop();
    }

    // =========================================================================
    // 2. SIXES SECTION 3D STADIUM ORBIT STAGE
    // =========================================================================
    function initSixesStage() {
        const canvas = document.getElementById('three-sixes-canvas');
        const section = document.querySelector('.squiggly-section');
        if (!canvas || !section) return;

        let renderer;
        try {
            renderer = new THREE.WebGLRenderer({
                canvas,
                alpha: true,
                antialias: true,
                powerPreference: 'high-performance'
            });
        } catch (e) {
            return;
        }

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(45, section.clientWidth / (section.clientHeight || 1), 0.1, 100);
        camera.position.set(0, 0.5, 7);

        const isMobileSixes = window.innerWidth < 768;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileSixes ? 1.5 : 2));
        renderer.setSize(section.clientWidth, section.clientHeight);

        const light1 = new THREE.PointLight(0x00f0ff, 2.8, 20);
        light1.position.set(4, 3, 4);
        scene.add(light1);

        const light2 = new THREE.PointLight(0x10b981, 2.0, 20);
        light2.position.set(-4, -3, 3);
        scene.add(light2);

        const stageGroup = new THREE.Group();
        scene.add(stageGroup);

        // Stadium Wireframe Torus Knot
        const knotGeo = new THREE.TorusKnotGeometry(1.55, 0.32, isMobileSixes ? 64 : 100, isMobileSixes ? 10 : 14);
        const knotMat = new THREE.MeshBasicMaterial({
            color: 0x00f0ff,
            wireframe: true,
            transparent: true,
            opacity: 0.14,
            blending: THREE.AdditiveBlending
        });
        const knot = new THREE.Mesh(knotGeo, knotMat);
        stageGroup.add(knot);

        // 6 Orbiting "Sixes" Spheres
        const sixSpheres = [];
        const sphereGeo = new THREE.SphereGeometry(0.14, 16, 16);
        const sphereMat = new THREE.MeshStandardMaterial({
            color: 0x00f0ff,
            emissive: 0x00f0ff,
            emissiveIntensity: 0.9,
            roughness: 0.2,
            metalness: 0.8
        });
        for (let i = 0; i < 6; i++) {
            const s = new THREE.Mesh(sphereGeo, sphereMat);
            stageGroup.add(s);
            sixSpheres.push({ mesh: s, offset: (i / 6) * Math.PI * 2 });
        }

        let scrollProgress = 0;
        let isVisible = false;
        let isTickerActive = false;
        let rafId = null;
        const clock = new THREE.Clock();

        window.addEventListener('resize', () => {
            const w = section.clientWidth;
            const h = section.clientHeight || 1;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
        }, { passive: true });

        function renderFrame() {
            if (!isVisible || document.hidden) {
                stopLoop();
                return;
            }

            const t = clock.getElapsedTime();
            stageGroup.rotation.y = t * 0.18 + scrollProgress * Math.PI * 1.4;
            stageGroup.rotation.x = Math.sin(t * 0.25) * 0.2 + (scrollProgress - 0.5) * 0.6;

            for (let i = 0; i < sixSpheres.length; i++) {
                const item = sixSpheres[i];
                const a = t * 0.85 + item.offset;
                item.mesh.position.set(
                    Math.cos(a) * 2.55,
                    Math.sin(a * 2) * 0.65,
                    Math.sin(a) * 2.55
                );
            }

            renderer.render(scene, camera);

            if (!window.gsap && isVisible && !document.hidden) {
                rafId = requestAnimationFrame(renderFrame);
            }
        }

        function startLoop() {
            if (isTickerActive || rafId) return;
            clock.getDelta();
            if (window.gsap && window.gsap.ticker) {
                isTickerActive = true;
                window.gsap.ticker.add(renderFrame);
            } else {
                rafId = requestAnimationFrame(renderFrame);
            }
        }

        function stopLoop() {
            if (isTickerActive && window.gsap && window.gsap.ticker) {
                window.gsap.ticker.remove(renderFrame);
                isTickerActive = false;
            }
            if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                isVisible = entry.isIntersecting;
                if (isVisible && !document.hidden) {
                    startLoop();
                } else {
                    stopLoop();
                }
            });
        }, { threshold: 0.02 });
        observer.observe(section);

        document.addEventListener('visibilitychange', () => {
            if (!document.hidden && isVisible) {
                startLoop();
            } else {
                stopLoop();
            }
        });

        window.addEventListener('pagehide', () => {
            stopLoop();
            observer.disconnect();
            renderer.dispose();
        }, { once: true });

        window.__sirajThreeSixes = {
            setScrollProgress(p) {
                scrollProgress = Math.max(0, Math.min(1, p));
            }
        };
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            initHeroStage();
            initSixesStage();
        });
    } else {
        initHeroStage();
        initSixesStage();
    }
})();
