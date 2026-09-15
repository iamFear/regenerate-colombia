# System Design & Brand Identity Document (`design.md`)

## 1. Brand Overview: Regenerate
**Regenerate** is a brand identity centered around health, science, nutrition, and personal regeneration [cite: 2]. The design system incorporates clean, modern typography and a biological/nutritional iconographic identity (combining a DNA helix, a fork, and surgical/analytical elements) [cite: 2].

---

## 2. Color Palette & Brand Values

### Primary Brand Color
* **Color Name:** Cyan / Soft Blue
* **HEX:** `#55ABC4` [cite: 2]
* **RGB:** `rgb(85, 171, 196)` [cite: 2]
* **CMYK:** `57, 13, 0, 23` [cite: 2]

### Application & Contrast Modes
* **Positivo (Light Mode):** Primary brand color `#55ABC4` on white or light neutral backgrounds [cite: 2].
* **Negativo (Dark Mode):** White/Light elements on dark or cyan background variations [cite: 2].
* **A Una Tinta (Monochrome / Single-Ink Mode):** High-contrast solid ink usage (black/dark grayscale) for functional, thermal, or single-color printing [cite: 2].

---

## 3. Typography Specifications

### Typography Style
* **Font Family:** Geometric / Sans-Serif Modern (Clean, rounded sans-serif letterforms) [cite: 2]
* **Character Set:**
  * **Uppercase:** `ABCDEFGHIJKLMNOPQRSTUVWXYZ` [cite: 2]
  * **Lowercase:** `abcdefghijklmnopqrstuvwxyz` [cite: 2]

---

## 4. Logo & Isotype Structure

### Logo Composition
* **Brand Text Layout:** Staggered 3-line wordmark arrangement:
  1. `Rege` [cite: 2]
  2. `ne` [cite: 2]
  3. `rate` [cite: 2]
* **Isotype Element:** Vertical composite graphic blending:
  * A DNA Double Helix (Genetics & Science) [cite: 2]
  * A Culinary Fork base (Nutrition & Health) [cite: 2]
  * Analytical/Surgical blade silhouette [cite: 2]

---

## 5. UI & Technical Implementation Variables

```css
:root {
  /* Brand Primary Colors */
  --color-primary: #55ABC4;
  --color-primary-rgb: 85, 171, 196;
  
  /* Usage Modes */
  --color-bg-light: #FFFFFF;
  --color-text-light: #1F2937;
  --color-bg-dark: #0F172A;
  --color-text-dark: #F8FAFC;
  
  /* Typography */
  --font-family-sans: 'Inter', 'Montserrat', system-ui, -apple-system, sans-serif;
}
```
