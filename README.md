# Operon Product Vision & Architecture

Operon is an **API-first Headless Orchestrator**. It acts as the ultimate "Zero-Release Layer" sitting between a company's frontend and their backend infrastructure.

It empowers Product Managers and Marketers to alter UI copy, business rules, and analytics tracking visually—without requiring frontend code releases.

Operon is composed of two interconnected, yet independent products:

---

## 1. Operon Compose (Dynamic Data & Rules)

**The Problem:** Product Managers (PMs) constantly need to change hardcoded text, swap promotional images, or alter business logic (e.g., showing a specific banner only to users from a specific country). Traditionally, this requires a developer to change the code, push to a staging environment, run tests, and deploy a new release.

**The Operon Solution:**
Operon Compose acts as a highly advanced Headless CMS paired with a powerful Rule Engine.

- Developers replace hardcoded frontend data (like text or configurations) with an Operon API endpoint.
- When a PM wants to change the text for a specific demographic, they log into Operon Compose, use the Rule Engine to define the logic (e.g., `If user.locale == 'ES', return Spanish_Data`), and save it.
- **The Result:** The frontend instantly updates to reflect the new data. No code release required. It completely decouples content and business logic from the frontend source code.

---

## 2. Operon Analytics (Visual Event Binding)

**The Problem:** Every time the marketing team wants to track a new conversion event (e.g., tracking a click on a new "Checkout" button) in tools like Google Analytics or Mixpanel, a frontend developer has to manually write tracking code (e.g., `trackEvent('button_click')`), test it, and deploy a new release.

**The Operon Solution:**
Operon Analytics completely removes developers from the analytics tagging process.

- The developer simply installs the lightweight Operon SDK into their web application and registers basic context variables (like the User ID).
- The PM or Marketer opens the live website, activates the **Operon Visual Inspector** (a sidebar/overlay injected by the SDK), and simply clicks the "Checkout" button on the screen.
- In the sidebar, they configure what event to send to Google Analytics/Mixpanel when that button is clicked.
- **The Result:** The event is permanently bound to that button. No code changes, no PRs, no frontend release required.

---

## The Ecosystem Synergy

While a company can use either of these products independently, the true power of Operon is the native interconnectivity between them.

Because Operon owns the SDK and the Databases, both products share one workspace, one set of environments and one key per project. A site can read its content from **Operon Compose** and send its events to **Operon Analytics** with the same setup.
