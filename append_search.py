import os

js_to_append = """

// Typing Animation for Hero Subtitle
document.addEventListener('DOMContentLoaded', () => {
    const subtitleEl = document.querySelector('.hero-subtitle');
    if (subtitleEl) {
        const phrases = [
            "Private, fast, browser-based utilities — no account needed.",
            "100+ free tools to boost your productivity instantly.",
            "Image manipulation, PDF editing, and dev tools in one place.",
            "Secure and local processing — your files never leave your device."
        ];
        let phraseIndex = 0;
        let charIndex = phrases[0].length;
        let isDeleting = true;
        
        // Add cursor blink animation to style
        const style = document.createElement('style');
        style.textContent = '@keyframes blink { 0%, 100% { border-color: transparent; } 50% { border-color: currentColor; } } .hero-subtitle { min-height: 1.5em; }';
        document.head.appendChild(style);

        // initial state
        subtitleEl.innerHTML = phrases[0] + '<span class="cursor" style="border-right: 2px solid currentColor; animation: blink 1s step-end infinite;">&nbsp;</span>';

        function typeWriter() {
            const currentPhrase = phrases[phraseIndex];
            
            if (isDeleting) {
                charIndex--;
            } else {
                charIndex++;
            }
            
            subtitleEl.innerHTML = currentPhrase.substring(0, charIndex) + '<span class="cursor" style="border-right: 2px solid currentColor; animation: blink 1s step-end infinite;">&nbsp;</span>';
            
            let typeSpeed = isDeleting ? 30 : 60;
            
            if (!isDeleting && charIndex === currentPhrase.length) {
                typeSpeed = 2500; // Pause at end of phrase
                isDeleting = true;
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                phraseIndex = (phraseIndex + 1) % phrases.length;
                typeSpeed = 500; // Pause before typing next
            }
            
            setTimeout(typeWriter, typeSpeed);
        }
        
        // Start deleting effect after a delay
        setTimeout(typeWriter, 3000);
    }
});
"""

with open(r'd:\Websites\100toolcrate-main\assets\js\search.js', 'a', encoding='utf-8') as f:
    f.write(js_to_append)
print('JS appended successfully.')
