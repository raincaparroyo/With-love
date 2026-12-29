// Messages that appear when "No" is pressed
const messages = [
    "¿Estás segura?",
    "¿Piénsalo bien...",
    "Di que sí por favor :C",
    "¿De verdad? 😢",
    "¡Por favor, piénsalo!",
    "Segura segura?",
    "¡No me digas eso! 💔",
    "¡Vamos, di que sí!",
    "¡Por favor, por favor!",
    "¿Segura? :(",
    "¡No te rindas!",
    "¡Di que sí! 😭",
    "¡Por favor! 💕",
    "¿Segura? :C",
    "¡Vamos! 💔"
];

// Messages for the "No" button (pleading)
const noButtonMessages = [
    "No",
    "Segura?",
    "Por favor :C",
    "Di que sí",
    "No me digas no",
    "Piénsalo",
    "Segura segura?",
    "Por favor :(",
    "No por favor",
    "Di que sí :C",
    "Vamos",
    "Por favor",
    "No :(",
    "Segura?",
    "Por favor :C"
];

let noClickCount = 0;
const NO_ESCAPE_LIMIT = 7; // after this many attempts, the "No" button gives up and leaves
let noButtonGone = false;
const btnYes = document.getElementById('btnYes');
const btnNo = document.getElementById('btnNo');
const mainText = document.getElementById('mainText');
const capooImage = document.getElementById('capooImage');

// Movement pattern for the "No" button
let movementPatternIndex = 0;
let movementPattern = [];
let patternInitialized = false;

// Capoo image URLs
// IMPORTANT: Download Capoo images and save them in the "images" folder
// Or replace these paths with direct URLs to Capoo images
const capooHappy = 'images/capoo-happy.gif';  // Excited Capoo (initial state)
const capooSad = 'images/capoo-sad.gif';      // Sad Capoo (when "No" is pressed)
const capooHug = 'images/capoo-hug.gif';      // Hugging Capoo (when "Yes" is pressed)

// Set initial excited Capoo image
capooImage.src = capooHappy;
capooImage.alt = 'Bugcat Capoo emocionado';

// Handle image loading errors
capooImage.addEventListener('error', function() {
    console.log('Could not load Capoo image. Please download the images according to instructions in INSTRUCCIONES_CAPOO.txt');
    // Show a placeholder if the image fails to load
    this.style.display = 'none';
    const placeholder = document.createElement('div');
    placeholder.textContent = '🐱 Capoo';
    placeholder.style.cssText = 'font-size: 4rem; animation: capooBounce 2s ease-in-out infinite;';
    this.parentElement.appendChild(placeholder);
});

// Get the actual button size (considering all transformations)
function getButtonDimensions() {
    const rect = btnNo.getBoundingClientRect();
    return {
        width: rect.width,
        height: rect.height
    };
}

// Initialize movement pattern
function initializeMovementPattern() {
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const dimensions = getButtonDimensions();
    const btnWidth = dimensions.width;
    const btnHeight = dimensions.height;
    const margin = 30;
    
    // Calculate available area for movement
    const minX = margin;
    const maxX = viewportWidth - btnWidth - margin;
    const minY = margin;
    const maxY = viewportHeight - btnHeight - margin;
    
    // Ensure there's enough space
    if (maxX < minX || maxY < minY) {
        // If no space, create a minimal pattern in the center
        const centerX = Math.max(0, (viewportWidth - btnWidth) / 2);
        const centerY = Math.max(0, (viewportHeight - btnHeight) / 2);
        movementPattern = [
            { x: centerX, y: centerY }
        ];
        return;
    }
    
    // Create an "8" shape (lemniscate) pattern that stays within bounds
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;
    // Use a more conservative radius to ensure it never goes out of bounds
    const availableWidth = maxX - minX;
    const availableHeight = maxY - minY;
    const radiusX = Math.min(availableWidth / 2.5, 120); // More conservative
    const radiusY = Math.min(availableHeight / 2.5, 80);  // More conservative
    
    // Generate pattern points (figure-8 shape)
    const numPoints = 20; // More points for smoother movement
    movementPattern = [];
    
    for (let i = 0; i < numPoints; i++) {
        const angle = (i / numPoints) * Math.PI * 2;
        // Parametric equation of an "8" (lemniscate)
        const t = angle;
        const x = centerX + radiusX * Math.sin(t);
        const y = centerY + radiusY * Math.sin(t) * Math.cos(t);
        
        // Ensure the point is within bounds (double verification)
        const safeX = Math.max(minX + 5, Math.min(maxX - 5, x));
        const safeY = Math.max(minY + 5, Math.min(maxY - 5, y));
        
        movementPattern.push({ x: safeX, y: safeY });
    }
    
    patternInitialized = true;
}

// Force button to stay within bounds (uses requestAnimationFrame for precision)
function forceButtonInBounds() {
    requestAnimationFrame(() => {
        if (noButtonGone || btnNo.style.position !== 'absolute') return;
        
        const rect = btnNo.getBoundingClientRect();
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        const margin = 25;
        
        // Get current position in absolute coordinates
        let currentLeft = parseFloat(btnNo.style.left);
        let currentTop = parseFloat(btnNo.style.top);
        
        // If no absolute position, use viewport coordinates
        if (isNaN(currentLeft) || isNaN(currentTop)) {
            currentLeft = rect.left;
            currentTop = rect.top;
        }
        
        let needsFix = false;
        let newLeft = currentLeft;
        let newTop = currentTop;
        
        // Calculate safe bounds
        const btnWidth = rect.width;
        const btnHeight = rect.height;
        const minX = margin;
        const maxX = viewportWidth - btnWidth - margin;
        const minY = margin;
        const maxY = viewportHeight - btnHeight - margin;
        
        // Check and fix left boundary
        if (rect.left < margin) {
            newLeft = minX;
            needsFix = true;
        }
        
        // Check and fix right boundary
        if (rect.right > viewportWidth - margin) {
            newLeft = maxX;
            needsFix = true;
        }
        
        // Check and fix top boundary
        if (rect.top < margin) {
            newTop = minY;
            needsFix = true;
        }
        
        // Check and fix bottom boundary
        if (rect.bottom > viewportHeight - margin) {
            newTop = maxY;
            needsFix = true;
        }
        
        // Ensure values are within valid bounds
        if (maxX >= minX) {
            newLeft = Math.max(minX, Math.min(maxX, newLeft));
        }
        if (maxY >= minY) {
            newTop = Math.max(minY, Math.min(maxY, newTop));
        }
        
        if (needsFix || newLeft !== currentLeft || newTop !== currentTop) {
            btnNo.style.left = newLeft + 'px';
            btnNo.style.top = newTop + 'px';
            // Check again in next frame just in case
            requestAnimationFrame(forceButtonInBounds);
        }
    });
}

// Move the "No" button following the pattern
function moveNoButton() {
    if (noButtonGone) return;
    // Move it to <body> so its absolute coords always map to the viewport
    // (an ancestor with a transform, like the entrance animation, would
    // otherwise become its containing block and push it off-screen)
    if (btnNo.parentElement !== document.body) {
        document.body.appendChild(btnNo);
    }
    btnNo.style.position = 'absolute';
    btnNo.style.transition = 'all 0.4s ease';
    btnNo.style.zIndex = '1000';
    btnNo.style.transform = 'scale(0.8)';
    
    // Initialize pattern if not initialized or if window size changed
    if (!patternInitialized || movementPattern.length === 0) {
        initializeMovementPattern();
    }
    
    // Get next position in pattern
    const position = movementPattern[movementPatternIndex % movementPattern.length];
    
    // Apply position
    btnNo.style.left = position.x + 'px';
    btnNo.style.top = position.y + 'px';
    
    // Advance to next pattern point (will repeat automatically)
    movementPatternIndex++;
    
    // Verify immediately and after transition
    forceButtonInBounds();
    setTimeout(forceButtonInBounds, 450); // After transition
}

// The "No" button gives up and flies off the screen
function dismissNoButton() {
    noButtonGone = true;

    // Fly up off the screen while fading out
    btnNo.style.transition = 'all 0.8s cubic-bezier(0.5, -0.2, 0.6, 1)';
    btnNo.style.top = '-160px';
    btnNo.style.opacity = '0';
    btnNo.style.transform = 'scale(0.5) rotate(-15deg)';

    setTimeout(() => {
        btnNo.style.display = 'none';
    }, 850);

    mainText.textContent = 'Algo me dice que es un sí 💕';
}

// "Yes" button event
btnYes.addEventListener('click', function() {
    // Change to hugging Capoo
    capooImage.src = capooHug;
    capooImage.alt = 'Bugcat Capoo abrazado';
    capooImage.classList.remove('sad');
    capooImage.classList.add('happy');
    
    mainText.textContent = '¡Sííí! 💕💖💕';
    mainText.style.animation = 'pulse 0.5s ease infinite';
    
    // Confetti celebration
    createConfetti();
    
    // Hide buttons immediately so nothing covers the celebration
    noButtonGone = true;
    btnYes.style.display = 'none';
    btnNo.style.display = 'none';
    
    // Show celebration image after 10 seconds from click
    setTimeout(showValentineImage, 10000);
});

// "No" button event
btnNo.addEventListener('click', function() {
    noClickCount++;
    
    // Change to sad Capoo
    capooImage.src = capooSad;
    capooImage.alt = 'Bugcat Capoo triste';
    capooImage.classList.remove('happy');
    capooImage.classList.add('sad');

    // After enough attempts, the "No" button gives up and leaves for good
    if (noClickCount >= NO_ESCAPE_LIMIT) {
        dismissNoButton();
        return;
    }

    // Change main text
    if (noClickCount <= messages.length) {
        mainText.textContent = messages[noClickCount - 1];
    } else {
        // If messages run out, repeat some
        const randomMessage = messages[Math.floor(Math.random() * messages.length)];
        mainText.textContent = randomMessage;
    }
    
    // Change "No" button text with pleading messages
    if (noClickCount <= noButtonMessages.length) {
        btnNo.textContent = noButtonMessages[noClickCount - 1];
    } else {
        const randomNoMessage = noButtonMessages[Math.floor(Math.random() * noButtonMessages.length)];
        btnNo.textContent = randomNoMessage;
    }
    
    // Make "Yes" button bigger each time
    const currentScale = btnYes.style.transform 
        ? parseFloat(btnYes.style.transform.match(/scale\(([\d.]+)\)/)?.[1] || 0.8)
        : 0.8;
    const newScale = currentScale + 0.15;
    btnYes.style.transform = `scale(${newScale})`;
    btnYes.classList.add('growing');
    
    // Move "No" button to a random position while changing its message
    moveNoButton();
});

// Create confetti when accepted
function createConfetti() {
    const colors = ['#ff6b8a', '#ffc98b', '#ffd166', '#ff8a5c', '#e5728a', '#fff1d6'];
    const confettiCount = 50;
    
    for (let i = 0; i < confettiCount; i++) {
        const confetti = document.createElement('div');
        confetti.style.position = 'fixed';
        confetti.style.width = '10px';
        confetti.style.height = '10px';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.top = '-10px';
        confetti.style.borderRadius = '50%';
        confetti.style.pointerEvents = 'none';
        confetti.style.zIndex = '9999';
        confetti.style.animation = `confettiFall ${2 + Math.random() * 2}s linear forwards`;
        
        document.body.appendChild(confetti);
        
        setTimeout(() => {
            confetti.remove();
        }, 4000);
    }
    
    // Add confetti animation
    const confettiStyle = document.createElement('style');
    confettiStyle.textContent = `
        @keyframes confettiFall {
            to {
                transform: translateY(${window.innerHeight + 100}px) rotate(360deg);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(confettiStyle);
}


// Add improved hover effect to "No" button to make it harder to click
btnNo.addEventListener('mouseenter', function() {
    if (noClickCount > 0 && !noButtonGone && btnNo.style.position === 'absolute') {
        // Initialize pattern if not initialized
        if (!patternInitialized || movementPattern.length === 0) {
            initializeMovementPattern();
        }
        
        // Get next position in pattern
        const position = movementPattern[movementPatternIndex % movementPattern.length];
        
        // Apply pattern position
        btnNo.style.left = position.x + 'px';
        btnNo.style.top = position.y + 'px';
        btnNo.style.transform = 'scale(0.8)';
        
        // Advance to next pattern point
        movementPatternIndex++;
        
        // Immediate final verification with requestAnimationFrame
        requestAnimationFrame(() => {
            forceButtonInBounds();
        });
    }
});

// Ensure button stays within bounds when window is resized
window.addEventListener('resize', function() {
    if (noClickCount > 0 && !noButtonGone && btnNo.style.position === 'absolute') {
        // Reinitialize pattern when window size changes
        patternInitialized = false;
        initializeMovementPattern();
        // Move button to current pattern position
        if (movementPattern.length > 0) {
            const position = movementPattern[movementPatternIndex % movementPattern.length];
            btnNo.style.left = position.x + 'px';
            btnNo.style.top = position.y + 'px';
        }
        forceButtonInBounds();
    }
});

// Periodic verification to ensure button never goes out of bounds (last line of defense)
setInterval(function() {
    if (noClickCount > 0 && !noButtonGone && btnNo.style.position === 'absolute') {
        const rect = btnNo.getBoundingClientRect();
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        const margin = 20;
        
        // If it goes out in any direction, fix immediately
        if (rect.left < margin || rect.right > viewportWidth - margin ||
            rect.top < margin || rect.bottom > viewportHeight - margin) {
            forceButtonInBounds();
        }
    }
}, 100); // Check every 100ms

// Show celebration image after 10 seconds
const valentineImageContainer = document.getElementById('valentineImageContainer');
const valentineImage = document.getElementById('valentineImage');
let imageShown = false;

// Show image with celebration animation
function showValentineImage() {
    if (imageShown) return; // Avoid showing multiple times
    imageShown = true;
    
    // Add class to activate animation
    valentineImageContainer.classList.add('show');
    
    // Create additional confetti for celebration
    createConfetti();
    
    // Repeat confetti every 2 seconds for 10 seconds
    let confettiInterval = setInterval(() => {
        createConfetti();
    }, 2000);
    
    setTimeout(() => {
        clearInterval(confettiInterval);
    }, 10000);
}

