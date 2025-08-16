const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const textContainer = document.getElementById('text-container');

let width, height;

function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);

const particles = [];
let fireworks = []; // Changed to 'let' to allow reassignment

const text = "HAPPY BIRTHDAY NIME";
const words = text.split(' ');
const textElements = [];

function initText() {
    words.forEach(word => {
        const wordDiv = document.createElement('div');
        wordDiv.className = 'word';
        wordDiv.style.display = 'inline-block';
        
        word.split('').forEach(char => {
            const span = document.createElement('span');
            span.className = 'char';
            span.textContent = char === ' ' ? '\u00A0' : char; // Use non-breaking space for spaces
            wordDiv.appendChild(span);
            textElements.push(span);
        });
        
        textContainer.appendChild(wordDiv);
        textContainer.appendChild(document.createTextNode('\u00A0')); // Add space between words
    });
}

function Firework(x, y, charIndex) {
    this.x = x;
    this.y = y;
    this.charIndex = charIndex;
    this.particles = [];
    this.colors = [`hsl(${Math.random() * 360}, 100%, 50%)`, `hsl(${Math.random() * 360}, 100%, 50%)`];
    this.alive = true;
    
    for (let i = 0; i < 50; i++) {
        this.particles.push(new Particle(this.x, this.y, this.colors));
    }
}

Firework.prototype.update = function() {
    this.particles.forEach(p => p.update());
    this.particles = this.particles.filter(p => p.alive);
    if (this.particles.length === 0) {
        this.alive = false;
        if (this.charIndex !== undefined) {
            showCharacter(this.charIndex);
        }
    }
};

Firework.prototype.draw = function() {
    this.particles.forEach(p => p.draw());
};

function Particle(x, y, colors) {
    this.x = x;
    this.y = y;
    this.vx = (Math.random() - 0.5) * 5;
    this.vy = (Math.random() - 0.5) * 5;
    this.color = colors[Math.floor(Math.random() * colors.length)];
    this.size = Math.random() * 2 + 1;
    this.alive = true;
    this.alpha = 1;
    this.friction = 0.95;
    this.gravity = 0.1;
}

Particle.prototype.update = function() {
    this.vx *= this.friction;
    this.vy *= this.friction;
    this.vy += this.gravity;
    this.x += this.vx;
    this.y += this.vy;
    this.alpha -= 0.01;
    if (this.alpha <= 0) {
        this.alive = false;
    }
};

Particle.prototype.draw = function() {
    ctx.globalAlpha = this.alpha;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
    ctx.globalAlpha = 1;
};

// This function now also creates the balloon
function showCharacter(index) {
    if (textElements[index]) {
        textElements[index].style.opacity = 1;
        textElements[index].style.transform = 'scale(1) translateY(0)';
        createBalloon(index);
    }
}

function createBalloon(index) {
    const charElement = textElements[index];
    if (!charElement) return;

    const balloon = document.createElement('div');
    balloon.className = 'balloon';
    balloon.style.backgroundColor = `hsl(${Math.random() * 360}, 100%, 50%)`;
    
    const charRect = charElement.getBoundingClientRect();
    balloon.style.top = `${charRect.bottom}px`;
    balloon.style.left = `${charRect.left + charRect.width / 2}px`;

    document.body.appendChild(balloon);
}

let tick = 0;
let charIndex = 0;

function animate() {
    requestAnimationFrame(animate);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.fillRect(0, 0, width, height);
    
    if (tick % 50 === 0 && charIndex < textElements.length) {
        const charElement = textElements[charIndex];
        const charRect = charElement.getBoundingClientRect();
        const xPos = charRect.left + charRect.width / 2;
        const yPos = charRect.top + charRect.height / 2;
        fireworks.push(new Firework(xPos, yPos, charIndex));
        charIndex++;
    }

    fireworks.forEach(f => {
        f.update();
        f.draw();
    });

    fireworks = fireworks.filter(f => f.alive);

    tick++;
}

initText();
animate();