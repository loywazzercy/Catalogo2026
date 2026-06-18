window.addEventListener('load', () => {
    gsap.registerPlugin(ScrollTrigger);
    document.body.classList.add('loading');

    // 00. Timeline del Preloader
    const preTl = gsap.timeline({
        onComplete: () => {
            document.body.classList.remove('loading');
            initMainAnims();
        }
    });

    preTl.to(".pre-bar", { width: "100%", duration: 1.5, ease: "power2.inOut" })
         .to(".preloader", { 
            yPercent: -100, 
            duration: 1, 
            ease: "power4.inOut",
            delay: 0.2 
         });
    
    // Animamos la escala inicial del filtro de distorsión
    preTl.fromTo("#distort-map", { attr: { scale: 100 } }, { attr: { scale: 0 }, duration: 2 }, "-=1");

    function initMainAnims() {
    // 0. Cursor y parallax unificados para evitar trabajo duplicado por frame
    const cursor = document.querySelector('.custom-cursor');
    const heroContent = document.querySelector('.hero-content');
    let mouseFrame = null;
    let latestMouseX = window.innerWidth / 2;
    let latestMouseY = window.innerHeight / 2;

    window.addEventListener('mousemove', (e) => {
        latestMouseX = e.clientX;
        latestMouseY = e.clientY;

        if (mouseFrame) return;

        mouseFrame = requestAnimationFrame(() => {
            gsap.to(cursor, {
                x: latestMouseX,
                y: latestMouseY,
                duration: 0.35,
                ease: "power3.out"
            });

            const xMove = (latestMouseX / window.innerWidth - 0.5) * 30;
            const yMove = (latestMouseY / window.innerHeight - 0.5) * 30;

            gsap.to(heroContent, {
                x: xMove,
                y: yMove,
                duration: 0.8,
                ease: "power2.out"
            });

            // Movemos la distorsión sin crear un listener extra.
            gsap.to("#distort-map", {
                attr: { scale: Math.abs(xMove) + 5 },
                duration: 0.35
            });

            mouseFrame = null;
        });
    });

    // Interacción del cursor con botones
    const interactiveElements = document.querySelectorAll('a, .btn-main');
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => cursor.classList.add('cursor-active'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('cursor-active'));
    });

    // 1. Animación de entrada con GSAP
    const tl = gsap.timeline();

    tl.from(".reveal", {
        y: 150,
        duration: 1.5,
        stagger: 0.2,
        ease: "power4.out"
    })
    .from(".hero-sub", {
        opacity: 0,
        y: 20,
        duration: 1
    }, "-=1")
    .from(".navbar", {
        y: -50,
        opacity: 0,
        duration: 1
    }, "-=1");

    // 2. Fondo dinámico del Dragón Caneloni
    const canvas = document.getElementById('scales-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });

    let colors = ['#ff4d00', '#880000', '#ffcc00', '#220000'];
    let mouseX = 0, mouseY = 0;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    class Energy {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 150 + 40;
            this.color = colors[Math.floor(Math.random() * colors.length)];
            this.speedX = Math.random() * 1 - 0.5;
            this.speedY = Math.random() * 1 - 0.5;
            this.rotation = Math.random() * Math.PI;
            this.rotationSpeed = (Math.random() - 0.5) * 0.01;
            this.baseAlpha = 0.15;
        }
        update() {
            // Interacción con mouse
            let dx = mouseX - this.x;
            let dy = mouseY - this.y;
            let dist = Math.sqrt(dx*dx + dy*dy);
            
            if(dist < 300) {
                this.x -= dx * 0.01;
                this.y -= dy * 0.01;
                this.alpha = 0.4;
            } else {
                this.alpha = this.baseAlpha;
            }

            this.x += this.speedX;
            this.y += this.speedY;
            this.rotation += this.rotationSpeed;

            // Rebote simple para que no se escapen del canvas
            if (this.x < -this.size) this.x = canvas.width + this.size;
            if (this.x > canvas.width + this.size) this.x = -this.size;
            if (this.y < -this.size) this.y = canvas.height + this.size;
            if (this.y > canvas.height + this.size) this.y = -this.size;
        }
        draw() {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation);
            
            ctx.beginPath();
            // Dibujamos una forma de diamante/escama
            ctx.moveTo(0, -this.size);
            ctx.lineTo(this.size * 0.6, 0);
            ctx.lineTo(0, this.size);
            ctx.lineTo(-this.size * 0.6, 0);
            ctx.closePath();

            // Gradiente interno para efecto de brillo de armadura
            const grad = ctx.createLinearGradient(0, -this.size, 0, this.size);
            grad.addColorStop(0, this.color);
            grad.addColorStop(1, '#000000');
            
            ctx.fillStyle = grad;
            ctx.globalAlpha = this.alpha;
            ctx.fill();
            ctx.restore();
        }
    }

    const particles = Array.from({ length: 100 }, () => new Energy());

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        requestAnimationFrame(animate);
    }
    animate();

    // 3. Animación del Marquee
    gsap.to(".marquee-content", {
        xPercent: -50,
        repeat: -1,
        duration: 20,
        ease: "none"
    });
    } // Fin initMainAnims
});
