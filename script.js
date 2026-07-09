/* ==========================================================================
   THREE.JS 3D NEURAL NETWORK BACKGROUND
   ========================================================================== */
class NeuralNetwork3D {
    constructor() {
        this.container = document.getElementById('canvas-container');
        this.canvas = document.getElementById('webgl');
        
        if (!this.canvas) return;
        
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.nodesGroup = null;
        this.robotGroup = null;
        
        // Settings
        this.particleCount = window.innerWidth < 768 ? 60 : 120;
        this.connectionDistance = 110;
        this.nodes = [];
        
        // Mouse interaction
        this.mouseX = 0;
        this.mouseY = 0;
        this.targetMouseX = 0;
        this.targetMouseY = 0;
        
        // Scroll interaction
        this.scrollFraction = 0;
        
        this.init();
    }
    
    init() {
        // Scene setup
        this.scene = new THREE.Scene();
        
        // Camera setup
        const fov = 75;
        const aspect = window.innerWidth / window.innerHeight;
        const near = 0.1;
        const far = 1000;
        this.camera = new THREE.PerspectiveCamera(fov, aspect, near, far);
        this.camera.position.z = 400;
        
        // Renderer setup
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            alpha: true,
            antialias: true
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        
        // Nodes group (particle network)
        this.nodesGroup = new THREE.Group();
        this.scene.add(this.nodesGroup);
        
        // Create network
        this.createNetwork();
        
        // Create Robot model
        this.createRobotModel();
        
        // Events
        window.addEventListener('resize', this.onWindowResize.bind(this));
        window.addEventListener('mousemove', this.onMouseMove.bind(this));
        window.addEventListener('scroll', this.onScroll.bind(this));
        
        // Init scroll state
        this.onScroll();
        
        // Start animation loop
        this.animate();
    }
    
    createNetwork() {
        const width = 800;
        const height = 600;
        const depth = 500;
        
        // Create node positions and velocities
        for (let i = 0; i < this.particleCount; i++) {
            const x = (Math.random() - 0.5) * width;
            const y = (Math.random() - 0.5) * height;
            const z = (Math.random() - 0.5) * depth;
            
            this.nodes.push({
                position: new THREE.Vector3(x, y, z),
                velocity: new THREE.Vector3(
                    (Math.random() - 0.5) * 0.4,
                    (Math.random() - 0.5) * 0.4,
                    (Math.random() - 0.5) * 0.4
                ),
                initialY: y,
                angle: Math.random() * Math.PI * 2
            });
        }
        
        // Points Geometry for rendering nodes
        const pointsGeometry = new THREE.BufferGeometry();
        const positions = new Float32Array(this.particleCount * 3);
        const colors = new Float32Array(this.particleCount * 3);
        
        // Set node positions and colors (cyan to purple gradient colors)
        for (let i = 0; i < this.particleCount; i++) {
            positions[i * 3] = this.nodes[i].position.x;
            positions[i * 3 + 1] = this.nodes[i].position.y;
            positions[i * 3 + 2] = this.nodes[i].position.z;
            
            // Randomly assign cyan or purple colors
            const isCyan = Math.random() > 0.5;
            colors[i * 3] = isCyan ? 0.0 : 0.6;      // R
            colors[i * 3 + 1] = isCyan ? 0.95 : 0.3; // G
            colors[i * 3 + 2] = isCyan ? 1.0 : 0.86; // B
        }
        
        pointsGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        pointsGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        
        // Points Material (glow circle)
        const pointsMaterial = new THREE.PointsMaterial({
            size: window.innerWidth < 768 ? 3.5 : 5,
            vertexColors: true,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending
        });
        
        this.points = new THREE.Points(pointsGeometry, pointsMaterial);
        this.nodesGroup.add(this.points);
        
        // Line segments for connections
        this.linesGeometry = new THREE.BufferGeometry();
        const linesMaterial = new THREE.LineBasicMaterial({
            color: 0x00f2fe,
            transparent: true,
            opacity: 0.15,
            blending: THREE.AdditiveBlending
        });
        
        this.lines = new THREE.LineSegments(this.linesGeometry, linesMaterial);
        this.nodesGroup.add(this.lines);
    }
    
    createRobotModel() {
        this.robotGroup = new THREE.Group();
        
        // Add low-poly Head geometry (faceted sci-fi look)
        const headGeo = new THREE.IcosahedronGeometry(55, 1);
        
        // Inner face shell (dark technical blue)
        const headMat = new THREE.MeshBasicMaterial({
            color: 0x05051a,
            transparent: true,
            opacity: 0.75,
            flatShading: true
        });
        const headMesh = new THREE.Mesh(headGeo, headMat);
        
        // Outer glowing wireframe outline
        const wireframeMat = new THREE.MeshBasicMaterial({
            color: 0x00f2fe,
            wireframe: true,
            transparent: true,
            opacity: 0.45
        });
        const wireframeMesh = new THREE.Mesh(headGeo, wireframeMat);
        headMesh.add(wireframeMesh);
        this.robotGroup.add(headMesh);
        
        // Glowing AI Brain Core
        const coreGeo = new THREE.SphereGeometry(20, 16, 16);
        this.coreMat = new THREE.MeshBasicMaterial({
            color: 0xff007f, // Neon Magenta
            transparent: true,
            opacity: 0.85
        });
        this.coreMesh = new THREE.Mesh(coreGeo, this.coreMat);
        this.robotGroup.add(this.coreMesh);
        
        // Cylindrical Ear/Antenna Nodes
        const antennaGeo = new THREE.CylinderGeometry(2, 4, 30, 8);
        const antennaMat = new THREE.MeshBasicMaterial({
            color: 0x9d4edd, // Neon Purple
            wireframe: true,
            transparent: true,
            opacity: 0.4
        });
        
        const antennaL = new THREE.Mesh(antennaGeo, antennaMat);
        antennaL.position.set(-60, 20, 0);
        antennaL.rotation.z = Math.PI / 4;
        this.robotGroup.add(antennaL);
        
        const antennaR = new THREE.Mesh(antennaGeo, antennaMat);
        antennaR.position.set(60, 20, 0);
        antennaR.rotation.z = -Math.PI / 4;
        this.robotGroup.add(antennaR);
        
        // Cybernetic Eyes (cyan emissive spheres)
        const eyeGeo = new THREE.SphereGeometry(6, 16, 16);
        const eyeMat = new THREE.MeshBasicMaterial({
            color: 0x00f5d4, // Bright Neon Teal
            transparent: true,
            opacity: 0.95
        });
        
        this.eyeLeft = new THREE.Mesh(eyeGeo, eyeMat);
        this.eyeLeft.position.set(-20, 8, 44);
        this.robotGroup.add(this.eyeLeft);
        
        this.eyeRight = new THREE.Mesh(eyeGeo, eyeMat);
        this.eyeRight.position.set(20, 8, 44);
        this.robotGroup.add(this.eyeRight);
        
        // Technical Spine support
        const spineGeo = new THREE.CylinderGeometry(14, 20, 45, 6);
        const spineMat = new THREE.MeshBasicMaterial({
            color: 0x00f2fe,
            wireframe: true,
            transparent: true,
            opacity: 0.25
        });
        const spineMesh = new THREE.Mesh(spineGeo, spineMat);
        spineMesh.position.set(0, -60, -5);
        this.robotGroup.add(spineMesh);
        
        // Orbiting HUD Rings
        this.orbitRings = [];
        
        const ringMat1 = new THREE.MeshBasicMaterial({
            color: 0x00f2fe,
            wireframe: true,
            transparent: true,
            opacity: 0.2
        });
        const ringGeo1 = new THREE.TorusGeometry(90, 1.5, 6, 32);
        const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
        ring1.rotation.x = Math.PI / 2.5;
        this.robotGroup.add(ring1);
        this.orbitRings.push(ring1);
        
        const ringMat2 = new THREE.MeshBasicMaterial({
            color: 0xff007f,
            wireframe: true,
            transparent: true,
            opacity: 0.15
        });
        const ringGeo2 = new THREE.TorusGeometry(110, 1.0, 6, 40);
        const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
        ring2.rotation.y = Math.PI / 4;
        this.robotGroup.add(ring2);
        this.orbitRings.push(ring2);
        
        // Set initial state & add to scene
        this.robotGroup.position.set(200, 0, 100);
        this.scene.add(this.robotGroup);
    }
    
    onScroll() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
        this.scrollFraction = scrollHeight > 0 ? scrollTop / scrollHeight : 0;
    }
    
    getInterpolatedKeyframe(fraction) {
        const isMobile = window.innerWidth < 768;
        
        // Coordinate points mapping for each section
        const keyframes = [
            // State 0: Hero section (Top) - Float right
            { fraction: 0.00, x: isMobile ? 0 : 200,   y: isMobile ? -60 : 15,    z: 150, rx: 0.1,  ry: -0.4, rz: 0.0,  s: isMobile ? 0.7 : 1.1 },
            // State 1: About section - Shift left (behind dossier card)
            { fraction: 0.25, x: isMobile ? 0 : -250,  y: isMobile ? -230 : -10,   z: 100, rx: 0.2,  ry: 0.5,  rz: 0.0,  s: isMobile ? 0.75 : 1.35 },
            // State 2: Skills section - Back center facing backward
            { fraction: 0.50, x: 0,                    y: isMobile ? -100 : 40,   z: -80, rx: 0.4,  ry: 3.14, rz: 0.0,  s: isMobile ? 0.6 : 0.9 },
            // State 3: Projects section - Float right again
            { fraction: 0.75, x: isMobile ? 0 : 250,   y: isMobile ? 120 : -50,   z: 50,  rx: -0.2, ry: -0.8, rz: 0.1,  s: isMobile ? 0.7 : 1.05 },
            // State 4: Contact section (Bottom) - Close center facing forward
            { fraction: 1.00, x: 0,                    y: isMobile ? -60 : 0,     z: 120, rx: 0.0,  ry: 0.0,  rz: 0.0,  s: isMobile ? 0.85 : 1.25 }
        ];
        
        if (fraction <= keyframes[0].fraction) return keyframes[0];
        if (fraction >= keyframes[keyframes.length - 1].fraction) return keyframes[keyframes.length - 1];
        
        let i = 0;
        for (i = 0; i < keyframes.length - 1; i++) {
            if (fraction >= keyframes[i].fraction && fraction <= keyframes[i+1].fraction) {
                break;
            }
        }
        
        const k1 = keyframes[i];
        const k2 = keyframes[i+1];
        
        const segmentLength = k2.fraction - k1.fraction;
        const segmentFactor = (fraction - k1.fraction) / segmentLength;
        
        // Easing interpolation
        const t = segmentFactor * segmentFactor * (3 - 2 * segmentFactor);
        
        return {
            x: k1.x + (k2.x - k1.x) * t,
            y: k1.y + (k2.y - k1.y) * t,
            z: k1.z + (k2.z - k1.z) * t,
            rx: k1.rx + (k2.rx - k1.rx) * t,
            ry: k1.ry + (k2.ry - k1.ry) * t,
            rz: k1.rz + (k2.rz - k1.rz) * t,
            s: k1.s + (k2.s - k1.s) * t
        };
    }
    
    updateLines() {
        const positions = [];
        const colors = [];
        const colorCyan = new THREE.Color(0x00f2fe);
        const colorPurple = new THREE.Color(0x9d4edd);
        
        for (let i = 0; i < this.particleCount; i++) {
            for (let j = i + 1; j < this.particleCount; j++) {
                const dist = this.nodes[i].position.distanceTo(this.nodes[j].position);
                
                if (dist < this.connectionDistance) {
                    positions.push(
                        this.nodes[i].position.x, this.nodes[i].position.y, this.nodes[i].position.z,
                        this.nodes[j].position.x, this.nodes[j].position.y, this.nodes[j].position.z
                    );
                    
                    // Connection line color opacity matches distance
                    const alpha = 1.0 - (dist / this.connectionDistance);
                    const lineColor = colorCyan.clone().lerp(colorPurple, i / this.particleCount);
                    
                    colors.push(
                        lineColor.r, lineColor.g, lineColor.b,
                        lineColor.r, lineColor.g, lineColor.b
                    );
                }
            }
        }
        
        this.linesGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        this.linesGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
        this.linesGeometry.computeBoundingSphere();
        this.linesGeometry.computeBoundingBox();
    }
    
    animate() {
        requestAnimationFrame(this.animate.bind(this));
        
        // 1. Node movement & bounds check
        const positions = this.points.geometry.attributes.position.array;
        const width = 800;
        const height = 600;
        const depth = 500;
        
        for (let i = 0; i < this.particleCount; i++) {
            const node = this.nodes[i];
            
            node.angle += 0.003;
            node.position.add(node.velocity);
            node.position.y = node.initialY + Math.sin(node.angle) * 30;
            
            if (Math.abs(node.position.x) > width / 2) node.velocity.x *= -1;
            if (Math.abs(node.position.y) > height / 2) node.velocity.y *= -1;
            if (Math.abs(node.position.z) > depth / 2) node.velocity.z *= -1;
            
            positions[i * 3] = node.position.x;
            positions[i * 3 + 1] = node.position.y;
            positions[i * 3 + 2] = node.position.z;
        }
        
        this.points.geometry.attributes.position.needsUpdate = true;
        this.updateLines();
        
        // 2. Interpolate Robot position, scale, and rotation based on scroll fraction
        const target = this.getInterpolatedKeyframe(this.scrollFraction);
        
        const lerpFactor = 0.07;
        
        // Eased floats
        const elapsed = Date.now() * 0.001;
        const hoverOffset = Math.sin(elapsed * 1.5) * 5.0; // organic floating oscillation
        
        this.robotGroup.position.x += (target.x - this.robotGroup.position.x) * lerpFactor;
        this.robotGroup.position.y += ((target.y + hoverOffset) - this.robotGroup.position.y) * lerpFactor;
        this.robotGroup.position.z += (target.z - this.robotGroup.position.z) * lerpFactor;
        
        const currentScale = this.robotGroup.scale.x;
        const nextScale = currentScale + (target.s - currentScale) * lerpFactor;
        this.robotGroup.scale.set(nextScale, nextScale, nextScale);
        
        // 3. Mouse Parallax (Turn head to look at cursor coordinates)
        this.mouseX += (this.targetMouseX - this.mouseX) * 0.08;
        this.mouseY += (this.targetMouseY - this.mouseY) * 0.08;
        
        const mouseTurnY = this.mouseX * 0.45; // Turn head left/right
        const mouseTurnX = this.mouseY * 0.35; // Look up/down
        
        const targetRotX = target.rx + mouseTurnX;
        const targetRotY = target.ry + mouseTurnY;
        const targetRotZ = target.rz;
        
        this.robotGroup.rotation.x += (targetRotX - this.robotGroup.rotation.x) * lerpFactor;
        this.robotGroup.rotation.y += (targetRotY - this.robotGroup.rotation.y) * lerpFactor;
        this.robotGroup.rotation.z += (targetRotZ - this.robotGroup.rotation.z) * lerpFactor;
        
        // 4. Animate Core Pulsing
        if (this.coreMat) {
            this.coreMat.opacity = 0.55 + Math.sin(elapsed * 3.5) * 0.25;
        }
        
        // 5. Rotate Orbit HUD rings
        if (this.orbitRings && this.orbitRings.length >= 2) {
            this.orbitRings[0].rotation.z += 0.004;
            this.orbitRings[1].rotation.z -= 0.006;
        }
        
        // Parallax rotate the particle cloud nodesGroup slightly
        this.nodesGroup.rotation.y = this.mouseX * 0.15 + (elapsed * 0.02);
        this.nodesGroup.rotation.x = this.mouseY * 0.15;
        
        this.renderer.render(this.scene, this.camera);
    }
    
    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    }
    
    onMouseMove(event) {
        this.targetMouseX = (event.clientX / window.innerWidth) - 0.5;
        this.targetMouseY = (event.clientY / window.innerHeight) - 0.5;
    }
    
    updateTheme(color1, color2) {
        // Update connection lines color
        if (this.lines && this.lines.material) {
            this.lines.material.color.setHex(color1);
        }
        
        // Walk through the robot group meshes to swap colors in real-time
        if (this.robotGroup) {
            this.robotGroup.traverse((child) => {
                if (child.isMesh && child.material) {
                    // Head base interior (flat dark blue) - ignore
                    if (child.material.color.getHex() === 0x05051a) {
                        return;
                    }
                    
                    if (child === this.coreMesh) {
                        child.material.color.setHex(color2);
                    } else if (child === this.eyeLeft || child === this.eyeRight) {
                        child.material.color.setHex(color1);
                    } else if (this.orbitRings && child === this.orbitRings[1]) {
                        child.material.color.setHex(color2); // Outer ring matches brain core
                    } else {
                        child.material.color.setHex(color1); // Outlines and antenna
                    }
                }
            });
        }
    }
}

// Instantiate 3D canvas on load securely
function initThreeCanvas() {
    window.threeApp = new NeuralNetwork3D();
}

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', initThreeCanvas);
} else {
    initThreeCanvas();
}


/* ==========================================================================
   DYNAMIC TYPING EFFECT
   ========================================================================== */
class TypingEffect {
    constructor(element, words, typeSpeed = 100, eraseSpeed = 60, delay = 2000) {
        this.element = element;
        this.words = words;
        this.typeSpeed = typeSpeed;
        this.eraseSpeed = eraseSpeed;
        this.delay = delay;
        
        this.txt = '';
        this.wordIndex = 0;
        this.isDeleting = false;
        
        if (this.element) {
            this.type();
        }
    }
    
    type() {
        const current = this.wordIndex % this.words.length;
        const fullTxt = this.words[current];
        
        if (this.isDeleting) {
            this.txt = fullTxt.substring(0, this.txt.length - 1);
        } else {
            this.txt = fullTxt.substring(0, this.txt.length + 1);
        }
        
        this.element.innerHTML = this.txt;
        
        let typeSpeed = this.typeSpeed;
        if (this.isDeleting) {
            typeSpeed = this.eraseSpeed;
        }
        
        if (!this.isDeleting && this.txt === fullTxt) {
            typeSpeed = this.delay;
            this.isDeleting = true;
        } else if (this.isDeleting && this.txt === '') {
            this.isDeleting = false;
            this.wordIndex++;
            typeSpeed = 500;
        }
        
        setTimeout(() => this.type(), typeSpeed);
    }
}

// Initialize Typing Effect
window.addEventListener('load', () => {
    const typingSpan = document.querySelector('.typing-text');
    if (typingSpan) {
        const wordsList = [
            "Data Science & AI",
            "Large Language Models (LLM)",
            "Web Development",
            "Emerging Tech Solutions"
        ];
        new TypingEffect(typingSpan, wordsList);
    }
});


/* ==========================================================================
   GLOWING CYBER CURSOR
   ========================================================================== */
const cursorOutline = document.querySelector('.custom-cursor');
const cursorDot = document.querySelector('.custom-cursor-dot');

if (cursorOutline && cursorDot && window.innerWidth > 768) {
    let mouseX = 0;
    let mouseY = 0;
    let outlineX = 0;
    let outlineY = 0;
    
    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        cursorDot.style.left = `${mouseX}px`;
        cursorDot.style.top = `${mouseY}px`;
    });
    
    // Smooth outline tracking using lerp animation
    const animateCursor = () => {
        outlineX += (mouseX - outlineX) * 0.12;
        outlineY += (mouseY - outlineY) * 0.12;
        
        cursorOutline.style.left = `${outlineX}px`;
        cursorOutline.style.top = `${outlineY}px`;
        
        requestAnimationFrame(animateCursor);
    };
    animateCursor();
    
    // Hover States on interactive items
    const hoverElements = document.querySelectorAll('a, button, .glass-card, .social-icon-wrapper, .contact-detail-card, .btn');
    hoverElements.forEach(elem => {
        elem.addEventListener('mouseenter', () => cursorOutline.classList.add('hover'));
        elem.addEventListener('mouseleave', () => cursorOutline.classList.add('hover'));
        elem.addEventListener('mouseover', () => cursorOutline.classList.add('hover'));
        elem.addEventListener('mouseout', () => cursorOutline.classList.remove('hover'));
    });
}


/* ==========================================================================
   MOBILE MENU TOGGLE
   ========================================================================== */
const menuToggle = document.querySelector('.menu-toggle');
const navMenu = document.querySelector('.nav');
const navLinks = document.querySelectorAll('.nav-link, .nav-link-btn');

if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        const icon = menuToggle.querySelector('i');
        if (navMenu.classList.contains('active')) {
            icon.className = 'fa-solid fa-xmark';
        } else {
            icon.className = 'fa-solid fa-bars-staggered';
        }
    });
    
    // Close nav when clicking links
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            const icon = menuToggle.querySelector('i');
            if (icon) icon.className = 'fa-solid fa-bars-staggered';
        });
    });

    // Close nav when clicking outside the menu drawer and toggle button
    document.addEventListener('click', (e) => {
        if (navMenu.classList.contains('active') && !navMenu.contains(e.target) && !menuToggle.contains(e.target)) {
            navMenu.classList.remove('active');
            const icon = menuToggle.querySelector('i');
            if (icon) icon.className = 'fa-solid fa-bars-staggered';
        }
    });
}


/* ==========================================================================
   HEADER SCROLL TRANSITION
   ========================================================================== */
const header = document.querySelector('.header');
if (header) {
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
}


/* ==========================================================================
   SCROLL REVEAL (INTERSECTION OBSERVER)
   ========================================================================== */
const revealElements = document.querySelectorAll('.scroll-reveal');
if (revealElements.length > 0) {
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                
                // If it's a progress bar container, animate its width
                const progressBar = entry.target.querySelector('.progress-bar');
                if (progressBar) {
                    progressBar.style.width = progressBar.getAttribute('style').split('width:')[1];
                }
                
                // Once element is shown, we can unobserve
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });
    
    revealElements.forEach(elem => {
        revealObserver.observe(elem);
    });
}


/* ==========================================================================
   CONTACT DETAILS COPY UTILITY
   ========================================================================== */
function copyText(textToCopy, cardElement) {
    navigator.clipboard.writeText(textToCopy).then(() => {
        const toast = document.getElementById('toast');
        if (toast) {
            toast.textContent = `Copied to clipboard: ${textToCopy}`;
            toast.classList.add('show');
            setTimeout(() => {
                toast.classList.remove('show');
            }, 3000);
        }
        
        // Visual click feedback on the card itself
        const originalBg = cardElement.style.borderColor;
        cardElement.style.borderColor = 'var(--color-cyan)';
        setTimeout(() => {
            cardElement.style.borderColor = originalBg;
        }, 500);
    }).catch(err => {
        console.error('Could not copy text: ', err);
    });
}


/* ==========================================================================
   INTERACTIVE TECH STACK INSPECTOR
   ========================================================================== */
const skillDetails = {
    python: {
        title: "Python Development",
        level: "Advanced / Core Language Stack",
        ecosystem: "PyTorch, NumPy, Pandas, OpenCV, Scikit-learn",
        usecases: "Neural networks (YOLOv8, Custom Diffusion Models), data processing pipelines, scientific computations"
    },
    clanguage: {
        title: "C Systems Programming",
        level: "Intermediate / Core Computer Science",
        ecosystem: "System Libraries, Pointers, Memory Control",
        usecases: "Low-level system logic, resource-constrained algorithmic modeling, data structure engineering"
    },
    javascript: {
        title: "JavaScript (ES6+)",
        level: "Intermediate / Client-Side Logic",
        ecosystem: "Three.js WebGL, Fetch APIs, Async/Await, Canvas Rendering",
        usecases: "WebGL 3D graphics rendering, interactive elements logic, custom cursor parallax tracking"
    },
    htmlcss: {
        title: "HTML5 & CSS3 Architecture",
        level: "Advanced / Responsive Layouts",
        ecosystem: "Flexbox, CSS Grid systems, Keyframe animations, Webpack",
        usecases: "Cross-device responsive grid layouts, custom card glassmorphism styling, clean visual spacing hierarchy"
    },
    uiux: {
        title: "Interactive UI/UX Design",
        level: "Intermediate / Design Engineering",
        ecosystem: "Figma wireframing, custom canvas nodes, visual responsive triggers",
        usecases: "Designing technical dashboard controls, user navigation mapping, custom interactive animations"
    },
    mysql: {
        title: "MySQL Relational Databases",
        level: "Intermediate / Backend Storage",
        ecosystem: "SQL Queries, Relations, Indexes, Stored Procedures",
        usecases: "High-integrity structural data storage, relational database engineering, query performance optimization"
    },
    llm: {
        title: "Large Language Models (LLM)",
        level: "Intermediate / Generative AI Foundations",
        ecosystem: "Hugging Face Hub, Tokenizers, OpenAI APIs, System Prompts",
        usecases: "Context retrieval architecture, agent task orchestration, natural language capability integrations"
    },
    datascience: {
        title: "Data Science & Analytics Foundations",
        level: "Intermediate / Statistical Analytics",
        ecosystem: "Matplotlib, Seaborn, NumPy, Predictive Models",
        usecases: "Exploratory Data Analysis (EDA), predictive regression analysis, statistical checks"
    }
};

window.inspectSkill = function(skillKey) {
    const consoleBody = document.getElementById('consoleBody');
    if (!consoleBody) return;
    
    // Highlight active chip
    document.querySelectorAll('.skill-chip').forEach(chip => {
        chip.classList.remove('active');
    });
    const activeChip = document.querySelector(`.skill-chip[data-skill="${skillKey}"]`);
    if (activeChip) activeChip.classList.add('active');
    
    const details = skillDetails[skillKey];
    if (!details) return;
    
    consoleBody.innerHTML = `
        <div class="console-inspect">
            <p class="console-line text-cyan">&gt;&gt; INSPECTING NODE: [${skillKey.toUpperCase()}]</p>
            <p class="console-line"><span class="text-purple">STATUS:</span> LOADED_INTO_CORE</p>
            <p class="console-line"><span class="text-purple">CAPABILITY:</span> ${details.title}</p>
            <p class="console-line"><span class="text-purple">PROFICIENCY:</span> ${details.level}</p>
            <p class="console-line"><span class="text-purple">ECOSYSTEM:</span> <span class="text-yellow">${details.ecosystem}</span></p>
            <p class="console-line"><span class="text-purple">APPLICATIONS:</span> <span class="text-muted">${details.usecases}</span></p>
            <div class="console-progress-bar">
                <div class="console-bar bg-cyan" style="width: 100%"></div>
            </div>
            <p class="console-line text-green" style="margin-top: 12px;">&gt;&gt; NODE DIAGNOSTICS: OPTIMAL</p>
        </div>
    `;
};

// Initialize interactive hover events for skill chips and globally bind sound cues securely
function initHUD() {
    const chips = document.querySelectorAll('.skill-chip');
    chips.forEach(chip => {
        const skillKey = chip.getAttribute('data-skill');
        if (skillKey) {
            chip.addEventListener('mouseenter', () => {
                window.inspectSkill(skillKey);
                playSound('hover');
            });
            chip.addEventListener('click', () => {
                window.inspectSkill(skillKey);
                playSound('click');
            });
            
            // Also trigger hover cursor outline class
            if (typeof cursorOutline !== 'undefined' && cursorOutline) {
                chip.addEventListener('mouseenter', () => cursorOutline.classList.add('hover'));
                chip.addEventListener('mouseleave', () => cursorOutline.classList.remove('hover'));
            }
        }
    });

    // Globally bind hover sound to buttons, navigation elements, social icons, and details cards
    const hoverSoundElements = document.querySelectorAll('a, button, .glass-card, .social-icon-wrapper, .contact-detail-card, .btn');
    hoverSoundElements.forEach(elem => {
        elem.addEventListener('mouseenter', () => playSound('hover'));
        elem.addEventListener('click', () => playSound('click'));
    });
    
    // Command terminal input keypress event listener
    const drawerInput = document.getElementById('drawerInput');
    if (drawerInput) {
        drawerInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const command = drawerInput.value.trim();
                drawerInput.value = '';
                if (command) {
                    processTerminalCommand(command);
                }
            }
        });
    }
}

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', initHUD);
} else {
    initHUD();
}


/* ==========================================================================
   PROCEDURAL SOUND SYSTEM (WEB AUDIO API)
   ========================================================================== */
let audioCtx = null;
let soundEnabled = false;

window.toggleSoundSystem = function() {
    const soundBtn = document.getElementById('hudSoundBtn');
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    
    soundEnabled = !soundEnabled;
    
    if (soundEnabled) {
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        soundBtn.innerHTML = '<i class="fa-solid fa-volume-high"></i>';
        soundBtn.classList.add('active');
        playSound('access');
    } else {
        soundBtn.innerHTML = '<i class="fa-solid fa-volume-xmark"></i>';
        soundBtn.classList.remove('active');
    }
};

function playSound(type) {
    if (!soundEnabled || !audioCtx) return;
    
    try {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        if (type === 'click') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(1100, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(200, audioCtx.currentTime + 0.06);
            gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.06);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.06);
        } else if (type === 'hover') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(700, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(1300, audioCtx.currentTime + 0.03);
            gain.gain.setValueAtTime(0.015, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.03);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.03);
        } else if (type === 'access') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(520, audioCtx.currentTime);
            osc.frequency.setValueAtTime(780, audioCtx.currentTime + 0.08);
            gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.22);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.22);
        } else if (type === 'hack') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(80, audioCtx.currentTime);
            osc.frequency.linearRampToValueAtTime(600, audioCtx.currentTime + 0.12);
            gain.gain.setValueAtTime(0.03, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.12);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.12);
        }
    } catch (err) {
        console.warn('Audio Context sound play failed:', err);
    }
}


/* ==========================================================================
   MATRIX BINARY CODE RAIN OVERLAY
   ========================================================================== */
let matrixInterval = null;
let matrixEnabled = false;

window.toggleMatrixEffect = function() {
    const matrixBtn = document.getElementById('hudMatrixBtn');
    matrixEnabled = !matrixEnabled;
    
    if (matrixEnabled) {
        matrixBtn.classList.add('active');
        playSound('access');
        startMatrixRain();
    } else {
        matrixBtn.classList.remove('active');
        stopMatrixRain();
    }
};

function startMatrixRain() {
    let canvas = document.getElementById('matrix-canvas');
    if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.id = 'matrix-canvas';
        canvas.style.position = 'fixed';
        canvas.style.top = '0';
        canvas.style.left = '0';
        canvas.style.width = '100vw';
        canvas.style.height = '100vh';
        canvas.style.zIndex = '-2'; // Sits between 3D WebGL (-1) and body page elements
        canvas.style.opacity = '0.12';
        canvas.style.pointerEvents = 'none';
        document.body.appendChild(canvas);
    }
    
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const binaryChars = '01ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄ10101010101011111100000000000000000000';
    const alphabet = binaryChars.split('');
    
    const fontSize = 14;
    const columns = canvas.width / fontSize;
    
    const rainDrops = [];
    for (let x = 0; x < columns; x++) {
        rainDrops[x] = Math.random() * -50; // staggered drop start
    }
    
    const draw = () => {
        ctx.fillStyle = 'rgba(3, 3, 12, 0.06)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        if (currentTheme === 'green') {
            ctx.fillStyle = '#00ff66'; // Green code rain
        } else if (currentTheme === 'magenta') {
            ctx.fillStyle = '#ff007f'; // Pink code rain
        } else {
            ctx.fillStyle = '#00f2fe'; // Cyan code rain
        }
        ctx.font = fontSize + 'px monospace';
        
        for (let i = 0; i < rainDrops.length; i++) {
            const text = alphabet[Math.floor(Math.random() * alphabet.length)];
            ctx.fillText(text, i * fontSize, rainDrops[i] * fontSize);
            
            if (rainDrops[i] * fontSize > canvas.height && Math.random() > 0.975) {
                rainDrops[i] = 0;
            }
            rainDrops[i]++;
        }
    };
    
    matrixInterval = setInterval(draw, 33);
    
    window.addEventListener('resize', resizeMatrixCanvas);
}

function stopMatrixRain() {
    const canvas = document.getElementById('matrix-canvas');
    if (canvas) canvas.remove();
    
    if (matrixInterval) {
        clearInterval(matrixInterval);
        matrixInterval = null;
    }
    
    window.removeEventListener('resize', resizeMatrixCanvas);
}

function resizeMatrixCanvas() {
    const canvas = document.getElementById('matrix-canvas');
    if (canvas) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
}


/* ==========================================================================
   COMMAND CONSOLE DRAWER CONTROLLER
   ========================================================================== */
window.toggleConsoleDrawer = function() {
    const drawer = document.getElementById('consoleDrawer');
    const hudBtn = document.getElementById('hudTerminalBtn');
    
    if (!drawer) return;
    
    drawer.classList.toggle('active');
    
    if (drawer.classList.contains('active')) {
        hudBtn.classList.add('active');
        playSound('access');
        setTimeout(() => {
            const input = document.getElementById('drawerInput');
            if (input) input.focus();
        }, 300);
    } else {
        hudBtn.classList.remove('active');
    }
};

function printToConsole(text, type = 'default') {
    const output = document.getElementById('drawerOutput');
    if (!output) return;
    
    const line = document.createElement('p');
    line.className = 'console-line';
    
    if (type === 'cyan') line.classList.add('text-cyan');
    else if (type === 'purple') line.classList.add('text-purple');
    else if (type === 'green') line.classList.add('text-green');
    else if (type === 'yellow') line.classList.add('text-yellow');
    else if (type === 'muted') line.classList.add('text-muted');
    
    line.innerHTML = text;
    output.appendChild(line);
    
    // Auto-scroll output container
    output.scrollTop = output.scrollHeight;
}

function escapeHTML(str) {
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function processTerminalCommand(cmdString) {
    const cleanCmd = cmdString.toLowerCase().trim();
    
    // Log user command prompt echo securely (escaping HTML to prevent injection issues)
    printToConsole(`> ${escapeHTML(cmdString)}`, 'default');
    playSound('click');
    
    if (cleanCmd === '/help' || cleanCmd === 'help') {
        printToConsole('Available system commands (accepts with or without "/"):', 'purple');
        printToConsole('  help     - Show available console commands', 'default');
        printToConsole('  about    - Inspect profile agent dossier', 'default');
        printToConsole('  skills   - Fetch technology capabilities matrix', 'default');
        printToConsole('  projects - Dump active repositories details', 'default');
        printToConsole('  matrix   - Toggle canvas binary code rain overlay', 'default');
        printToConsole('  audio    - Toggle Web Audio API procedural synthesis', 'default');
        printToConsole('  hack     - Execute simulated AI diagnostics exploit', 'default');
        printToConsole('  clear    - Flush console logs from viewport', 'default');
    } else if (cleanCmd === '/about' || cleanCmd === 'about') {
        printToConsole('&gt;&gt; REDIRECTING FRAME TO [ABOUT]', 'cyan');
        const section = document.getElementById('about');
        if (section) section.scrollIntoView({ behavior: 'smooth' });
        printToConsole('AGENT NAME: Ishan Srivastav', 'green');
        printToConsole('QUALIFICATION: B.Tech Data Science & AI', 'green');
    } else if (cleanCmd === '/skills' || cleanCmd === 'skills') {
        printToConsole('&gt;&gt; REDIRECTING FRAME TO [SKILLS]', 'cyan');
        const section = document.getElementById('skills');
        if (section) section.scrollIntoView({ behavior: 'smooth' });
        printToConsole('CAPABILITY MATRIX SCAN:', 'purple');
        printToConsole('  Core Tech: Python, C, JavaScript', 'default');
        printToConsole('  Emerging Stack: Large Language Models, Data Science', 'default');
        printToConsole('  Front-End: HTML5/CSS3, Interactive UI/UX Design', 'default');
    } else if (cleanCmd === '/projects' || cleanCmd === 'projects') {
        printToConsole('&gt;&gt; REDIRECTING FRAME TO [PROJECTS]', 'cyan');
        const section = document.getElementById('projects');
        if (section) section.scrollIntoView({ behavior: 'smooth' });
        printToConsole('ACTIVE REPOSITORIES STATUS:', 'purple');
        printToConsole('  1. [Neuro-Samurai] - Threat detection networks', 'default');
        printToConsole('  2. [SynthGen AI]   - Generative latent diffusion models', 'default');
        printToConsole('  3. [Travel-X]      - Experience booking portal', 'default');
    } else if (cleanCmd === '/matrix' || cleanCmd === 'matrix') {
        toggleMatrixEffect();
        printToConsole(`&gt;&gt; MATRIX_RAIN_TOGGLED: [${matrixEnabled ? 'ENABLED' : 'DISABLED'}]`, 'green');
    } else if (cleanCmd === '/audio' || cleanCmd === 'audio') {
        toggleSoundSystem();
        printToConsole(`&gt;&gt; AUDIO_SYNTHESIS_TOGGLED: [${soundEnabled ? 'ENABLED' : 'DISABLED'}]`, 'green');
    } else if (cleanCmd === '/clear' || cleanCmd === 'clear') {
        const output = document.getElementById('drawerOutput');
        if (output) {
            output.innerHTML = `
                <p class="console-line text-cyan">&gt;&gt; ISHAN_PORTFOLIO COMMAND OS v1.0.0</p>
                <p class="console-line text-muted">// Console logs flushed. Enter help for system guidelines.</p>
            `;
        }
    } else if (cleanCmd === '/hack' || cleanCmd === 'hack') {
        printToConsole('&gt;&gt; INITIALIZING AI ENGINE EXPLOIT PROTOCOL...', 'cyan');
        playSound('hack');
        let lines = [
            'Bypassing port security nodes... OK',
            'Loading LLM weights decryptor... ACTIVE',
            'Intercepting agent instructions cache...',
            'Injecting creative hyper-parameters... COMPLETED',
            'PORTFOLIO COMPATIBILITY LEVEL: OVERCLOCKING!'
        ];
        
        lines.forEach((line, index) => {
            setTimeout(() => {
                printToConsole(`[SYS_ACCESS]: ${line}`, index === lines.length - 1 ? 'green' : 'yellow');
                playSound('hack');
            }, (index + 1) * 350);
        });
    } else {
        printToConsole(`[ERROR]: Command not recognized: "${cmdString}". Type help for assistance.`, 'yellow');
    }
}

/* ==========================================================================
   THEME PALETTE CONTROLLER
   ========================================================================== */
let currentTheme = 'cyan';

window.cycleHUDTheme = function() {
    const body = document.body;
    let nextTheme = 'cyan';
    
    if (currentTheme === 'cyan') {
        nextTheme = 'green';
    } else if (currentTheme === 'green') {
        nextTheme = 'magenta';
    } else if (currentTheme === 'magenta') {
        nextTheme = 'cyan';
    }
    
    body.classList.remove('theme-cyan', 'theme-green', 'theme-magenta');
    body.classList.add(`theme-${nextTheme}`);
    currentTheme = nextTheme;
    
    // Play sound chime
    playSound('access');
    
    // Print logs inside System Terminal command if open
    printToConsole(`>> ACCENT_THEME_MUTATED: [${nextTheme.toUpperCase()}]`, 'green');
    
    // Update active WebGL canvas colors in Three.js
    updateWebGLThemeColors(nextTheme);
};

function updateWebGLThemeColors(themeName) {
    if (!window.threeApp) return;
    
    let colorVal = 0x00f2fe; // Cyan default primary
    let altColorVal = 0xff007f; // Magenta default secondary
    
    if (themeName === 'green') {
        colorVal = 0x00ff66; // Bright Matrix Green
        altColorVal = 0x006611; // Deep Green
    } else if (themeName === 'magenta') {
        colorVal = 0xff007f; // Neon Pink
        altColorVal = 0x7209b7; // Deep Purple
    }
    
    window.threeApp.updateTheme(colorVal, altColorVal);
}
