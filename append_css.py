import os

css_to_append = """
/* Hero Buttons Redesign */
.explore-btn {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  background: linear-gradient(to right, #b57def 0%, #3fbaf8 100%) !important;
  color: #fff !important;
  padding: 0.75rem 2.5rem !important;
  border-radius: 9999px !important;
  font-weight: 700 !important;
  font-size: 1.1rem !important;
  text-decoration: none !important;
  box-shadow: 0 8px 25px -5px rgba(181, 125, 239, 0.4) !important;
  transition: transform 0.2s, box-shadow 0.2s !important;
  border: none !important;
  letter-spacing: 0.02em !important;
}
.explore-btn:hover {
  transform: translateY(-2px) !important;
  box-shadow: 0 12px 30px rgba(63, 186, 248, 0.6) !important;
}

.secondary-hero-btn {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  background-color: transparent !important;
  color: #fff !important;
  padding: 0.75rem 2rem !important;
  border-radius: 9999px !important;
  font-weight: 600 !important;
  font-size: 1.1rem !important;
  text-decoration: none !important;
  border: 1px solid rgba(255, 255, 255, 0.15) !important;
  transition: background-color 0.2s, border-color 0.2s !important;
  cursor: pointer !important;
}
.secondary-hero-btn:hover {
  background-color: rgba(255, 255, 255, 0.05) !important;
  border-color: rgba(255, 255, 255, 0.3) !important;
}

/* Light mode overrides for secondary button */
:root:not([data-theme="dark"]) .secondary-hero-btn {
  color: #0f172a !important;
  border-color: rgba(0, 0, 0, 0.15) !important;
}
:root:not([data-theme="dark"]) .secondary-hero-btn:hover {
  background-color: rgba(0, 0, 0, 0.05) !important;
  border-color: rgba(0, 0, 0, 0.3) !important;
}
"""

with open(r'd:\Websites\100toolcrate-main\assets\css\style.css', 'a', encoding='utf-8') as f:
    f.write(css_to_append)
print('CSS appended successfully.')
