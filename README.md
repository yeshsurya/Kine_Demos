<div align="center">

<a href="https://github.com/yeshsurya/Kine_Demos">
  <img src="./assets/banner.svg" alt="Kine Demos — Interactive Motion & SPA Showcase Studio" width="100%" />
</a>

<br />

[![Powered by Kine](https://img.shields.io/badge/Powered%20by-Kine-6366F1?style=flat)](https://github.com/yeshsurya/Kine)
[![Build & Deploy](https://github.com/yeshsurya/Kine_Demos/actions/workflows/deploy.yml/badge.svg)](https://github.com/yeshsurya/Kine_Demos/actions/workflows/deploy.yml)
[![Vite](https://img.shields.io/badge/Vite-6.x-646CFF?style=flat&logo=vite&logoColor=white)](https://vitejs.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-10B981?style=flat)](./LICENSE)

<p align="center">
  <strong>An interactive 6-demo showcase studio demonstrating real-world full-stack SPA motion, analytical spring physics, cross-column FLIP layouts, choreographed timelines, and drop-in Web Components built with <a href="https://github.com/yeshsurya/Kine">Kine</a>.</strong>
</p>

</div>

---

## 🎬 Included Demos

Every demo runs inside a single SPA studio shell with live **Route Transition presets** (`fade-up`, `slide-left`, `scale`, `blur`), a global **Slow-Motion Debugger (`0.35x`)**, and a **`Ctrl+K` / `Cmd+K` Command Palette**.

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>01 · SaaS Command Center</h3>
      <code>src/demos/saas-dashboard.ts</code><br/><br/>
      Full-stack operations dashboard with animated <code>&lt;kine-counter&gt;</code> KPIs, timeframe switching, spring-sliding <code>&lt;kine-tabs&gt;</code>, skeleton refetch shimmers, top route progress bar, slide-over <code>&lt;kine-drawer&gt;</code> inspector, confirm <code>&lt;kine-modal&gt;</code>, and <code>toast.promise()</code> deployments.
    </td>
    <td width="50%" valign="top">
      <h3>02 · Kanban FLIP Board</h3>
      <code>src/demos/kanban-flip.ts</code><br/><br/>
      3-column interactive Kanban board featuring <strong>cross-column FLIP spring animations</strong> (<code>flip()</code> + <code>data-kine-id</code>), live tag filtering with automatic layout reflow, optimistic task creation (<code>animateEnter</code>), and smooth deletion (<code>animateExit</code>).
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>03 · Spring Physics Lab</h3>
      <code>src/demos/physics-lab.ts</code><br/><br/>
      Real-time parameter studio for <code>stiffness</code>, <code>damping</code>, and <code>mass</code> with a live SVG response curve plotted via <code>sampleSpring()</code>, click-anywhere <strong>velocity-preserving retargeting</strong>, draggable physics orb, and copyable code generator.
    </td>
    <td width="50%" valign="top">
      <h3>04 · Storefront &amp; Bag Sheet</h3>
      <code>src/demos/storefront.ts</code><br/><br/>
      E-commerce UI with 3D perspective glare cards (<code>tilt()</code> + <code>ripple()</code>), FLIP-animated category filtering, quick-view <code>&lt;kine-modal&gt;</code>, slide-over shopping bag <code>&lt;kine-drawer&gt;</code>, live animated subtotal (<code>animateValue()</code>), and async checkout toast.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>05 · Timeline Motion Director</h3>
      <code>src/demos/timeline-director.ts</code><br/><br/>
      Multi-track choreographed hero sequence powered by <code>timeline()</code> &amp; center <code>stagger()</code> with Play / Pause / Reverse / Restart controls, visual track lane map, and a real-time 0–100% scrubber + playhead.
    </td>
    <td width="50%" valign="top">
      <h3>06 · Scroll Story &amp; Parallax</h3>
      <code>src/demos/scroll-story.ts</code><br/><br/>
      Nested scroll storytelling container showcasing live <code>scrollProgress()</code>, multi-speed depth parallax orbs, viewport intersection chapter reveals, smooth <code>height: auto</code> <code>&lt;kine-accordion&gt;</code> FAQ, and a <code>magnetic()</code> spring CTA.
    </td>
  </tr>
</table>

---

## 🚀 Run Locally

```bash
git clone https://github.com/yeshsurya/Kine_Demos.git
cd Kine_Demos
npm install
npm run dev
```

Then open `http://localhost:5174` (deep-link directly to any demo with `#saas`, `#kanban`, `#physics`, `#storefront`, `#timeline`, or `#scroll`).

---

## 🌐 GitHub Pages Deployment

This repo includes a ready-to-use GitHub Actions workflow in [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml).
To publish the live demo site:
1. Open **Settings → Pages** in your GitHub repository.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Push to `main` — your live studio will deploy automatically!

---

<div align="center">

Built with **[Kine](https://github.com/yeshsurya/Kine)** by **[yeshsurya](https://github.com/yeshsurya)** &middot; **[MIT License](./LICENSE)**

</div>
