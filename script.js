const lenis = window.Lenis ? new Lenis({
    duration: 1.2,
    smoothWheel: true,
    smoothTouch: false,
    wheelMultiplier: 0.9
}) : null;

// Smooth scrolling for navigation links (Lenis if available, fallback otherwise).
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (!target) return;
        if (lenis) {
            lenis.scrollTo(target, { offset: -10 });
        } else {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// Soft drifting dots that gently follow the cursor (no external libraries).
const canvas = document.getElementById('threejs-canvas');
const ctx = canvas.getContext('2d');

const state = {
    width: window.innerWidth,
    height: window.innerHeight,
    dpr: window.devicePixelRatio || 1,
    mouseX: 0,
    mouseY: 0,
    targetMouseX: window.innerWidth * 0.5,
    targetMouseY: window.innerHeight * 0.45,
    particles: [],
    microParticles: [],
    density: 38
};

function resize() {
    state.width = window.innerWidth;
    state.height = window.innerHeight;
    state.dpr = window.devicePixelRatio || 1;
    canvas.width = state.width * state.dpr;
    canvas.height = state.height * state.dpr;
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
}

function buildParticle(baseX, baseY, isMicro) {
    const depth = 0.15 + Math.random() * 0.85;
    const size = isMicro ? 0.35 + Math.random() * 0.7 : 0.75 + Math.random() * 1.9;
    return {
        baseX,
        baseY,
        x: baseX,
        y: baseY,
        size,
        depth,
        alpha: isMicro ? 0.04 + Math.random() * 0.16 : 0.12 + Math.random() * 0.32,
        hue: 212 + Math.random() * 24,
        speed: 0.4 + Math.random() * 0.9,
        wobble: Math.random() * Math.PI * 2,
        flowX: (Math.random() - 0.5) * 0.05,
        flowY: (Math.random() - 0.5) * 0.05
    };
}

function createParticles() {
    state.particles = [];
    state.microParticles = [];
    const area = state.width * state.height;
    const baseCount = Math.max(240, Math.round(area / (state.density * state.density)));
    const microCount = Math.round(baseCount * 1.4);

    for (let i = 0; i < baseCount; i += 1) {
        const baseX = Math.random() * state.width;
        const baseY = Math.random() * state.height;
        state.particles.push(buildParticle(baseX, baseY, false));
    }

    for (let i = 0; i < microCount; i += 1) {
        const baseX = Math.random() * state.width;
        const baseY = Math.random() * state.height;
        state.microParticles.push(buildParticle(baseX, baseY, true));
    }
}

function updateParticles(time) {
    const centerX = state.width * 0.5;
    const centerY = state.height * 0.45;
    const offsetX = (state.mouseX - centerX) * 0.12;
    const offsetY = (state.mouseY - centerY) * 0.12;

    const updateList = (list, wobbleScale, driftScale) => {
        for (const p of list) {
            p.baseX += p.flowX;
            p.baseY += p.flowY;

            if (p.baseX < -60) p.baseX = state.width + 60;
            if (p.baseX > state.width + 60) p.baseX = -60;
            if (p.baseY < -60) p.baseY = state.height + 60;
            if (p.baseY > state.height + 60) p.baseY = -60;

            const wobbleX = Math.sin(time * p.speed + p.wobble) * wobbleScale * p.depth;
            const wobbleY = Math.cos(time * p.speed + p.wobble) * (wobbleScale - 2) * p.depth;
            const driftX = offsetX * p.depth * driftScale;
            const driftY = offsetY * p.depth * driftScale;

            p.x += (p.baseX + wobbleX + driftX - p.x) * 0.05;
            p.y += (p.baseY + wobbleY + driftY - p.y) * 0.05;
        }
    };

    updateList(state.particles, 14, 1.25);
    updateList(state.microParticles, 10, 1.05);
}

function drawParticles() {
    ctx.clearRect(0, 0, state.width, state.height);
    ctx.globalCompositeOperation = 'source-over';

    for (const p of state.microParticles) {
        ctx.beginPath();
        ctx.fillStyle = `hsla(${p.hue}, 92%, 58%, ${p.alpha})`;
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    }

    for (const p of state.particles) {
        ctx.beginPath();
        ctx.fillStyle = `hsla(${p.hue}, 92%, 56%, ${p.alpha})`;
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

function tick(time) {
    const t = time * 0.0004;
    state.mouseX += (state.targetMouseX - state.mouseX) * 0.06;
    state.mouseY += (state.targetMouseY - state.mouseY) * 0.06;
    updateParticles(t);
    drawParticles();
    requestAnimationFrame(tick);
}

window.addEventListener('mousemove', (event) => {
    state.targetMouseX = event.clientX;
    state.targetMouseY = event.clientY;
});

window.addEventListener('touchmove', (event) => {
    if (event.touches.length > 0) {
        state.targetMouseX = event.touches[0].clientX;
        state.targetMouseY = event.touches[0].clientY;
    }
}, { passive: true });

window.addEventListener('resize', () => {
    resize();
    state.targetMouseX = state.width * 0.5;
    state.targetMouseY = state.height * 0.45;
    createParticles();
});

resize();
createParticles();
requestAnimationFrame(tick);

// Subtle tilt interaction for cards (if library is available).
if (window.VanillaTilt) {
    VanillaTilt.init(document.querySelectorAll('.tilt'), {
        max: 6,
        speed: 600,
        glare: true,
        'max-glare': 0.12
    });
}

// Reveal animations without external dependencies.
const revealGroups = document.querySelectorAll('.reveal-group');
revealGroups.forEach((group) => {
    const items = group.querySelectorAll('.reveal-item');
    items.forEach((item, index) => {
        item.style.transitionDelay = `${index * 80}ms`;
    });
});

document.body.classList.add('reveal-ready');

const revealTargets = document.querySelectorAll('.reveal, .reveal-item');
const countTargets = document.querySelectorAll('[data-count]');

const animateCount = (el) => {
    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || '';
    const format = el.dataset.format || '';
    const duration = 1600;
    const start = performance.now();

    const formatValue = (value) => {
        if (format === 'k') {
            const scaled = value / 1000;
            const text = scaled >= 10 ? Math.round(scaled) : Math.round(scaled * 10) / 10;
            return `${text}k${suffix}`;
        }
        return `${Math.round(value)}${suffix}`;
    };

    const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = formatValue(eased * target);
        if (progress < 1) {
            requestAnimationFrame(step);
        }
    };
    requestAnimationFrame(step);
};

if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.2, rootMargin: '0px 0px -10% 0px' });

    revealTargets.forEach((el) => revealObserver.observe(el));

    const countObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            animateCount(entry.target);
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.6 });

    countTargets.forEach((el) => countObserver.observe(el));
} else {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
    countTargets.forEach((el) => animateCount(el));
}

if (lenis) {
    const raf = (time) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
}
