const fs = require('fs');
let gen = fs.readFileSync('generator.js', 'utf8');

const oldHero = `<section class="hero text-center container">
      <h1>
        <span class="gradient-100" style="color:#06b6d4; background:none;-webkit-text-fill-color:initial;">100ToolCrate</span> 
      </h1>
      <p>Private, fast, and browser-based utility tools. No account required.</p>
      
      <div class="search-container relative max-w-xl mx-auto mt-8" style="position:relative;">`;

const newHero = `<section class="hero text-center container">
      <h1 class="hero-title">
        100ToolCrate
      </h1>
      <p class="hero-subtitle">Private, fast, and browser-based utility tools. No account required.</p>
      
      <div class="hero-actions">
        <a href="#home-categories" class="explore-btn">Explore the archive &rarr;</a>
        <a href="/about.html" class="journal-link">READ THE JOURNAL</a>
      </div>
      
      <div class="search-container relative max-w-xl mx-auto mt-8" style="position:relative;">`;

gen = gen.replace(oldHero, newHero);
fs.writeFileSync('generator.js', gen);
console.log('Hero section updated in generator.js');
