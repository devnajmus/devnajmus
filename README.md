[![Md Najmus Shadat — Senior Full-Stack Developer, WordPress Plugin Engineer, Next.js and Node.js](./profile.svg)](#sheetsync-for-woocommerce)

<p align="center">
  <a href="https://sheetsyncwoo.com/"><strong>SheetSync ↗</strong></a>　 · 　<a href="https://profiles.wordpress.org/devnajmus/"><strong>WordPress.org ↗</strong></a>　 · 　<a href="https://www.linkedin.com/in/devnajmus/"><strong>LinkedIn ↗</strong></a>　 · 　<a href="#experience"><strong>Experience ↓</strong></a>
</p>

I build **WordPress plugins** and **full-stack web apps** in Dhaka, Bangladesh. Most of my work starts with a task someone repeats every day, like updating stock in two places or asking a developer to change a page layout. I build tools that put those tasks in the hands of merchants and editors.

## SheetSync for WooCommerce

Merchants can edit prices and inventory in Google Sheets and sync those changes back to WooCommerce. I built the two-way sync engine, including support for variable products, individual variations and custom fields.

<details>
<summary><strong>How I handle large catalogs and failed updates</strong></summary>

- **Background processing** — A queue splits large catalogs into batches so a single request doesn’t have to process the whole store.
- **Recovery** — Failed jobs retry automatically. Sync history and error logs help merchants identify records that need attention.
- **Access** — Google OAuth 2.0 connects the store to the Sheets API. The plugin encrypts stored credentials.

[Visit SheetSync ↗](https://sheetsyncwoo.com/)

</details>

## Experience

<details open>
<summary><strong>99Creatives</strong> · Senior WordPress Developer · Mar 2024 – Present</summary>

I pair WordPress with Next.js so editors can publish in a familiar CMS while visitors get pre-rendered pages. I also build reusable Gutenberg blocks, custom WooCommerce product types and checkout integrations with Stripe and PayPal.

</details>

<details>
<summary><strong>WebCartisan</strong> · Senior WordPress Developer · Nov 2022 – Jan 2024</summary>

I built custom plugins, themes and Elementor add-ons. On a headless WordPress project, I introduced Prisma to simplify queries and give the Next.js app a typed data layer.

</details>

<details>
<summary><strong>It Way BD</strong> · Full-Stack WordPress Developer · Jul 2020 – Sep 2022</summary>

I built Gutenberg blocks that let editors update pages independently, added role-based access to learning platforms and connected lead forms to CRM workflows.

</details>

## Tools I use

| Area | Technologies |
| --- | --- |
| Plugin engineering | PHP · WordPress · WooCommerce · Gutenberg · ACF |
| Web apps | TypeScript · React · Next.js · WPGraphQL |
| Backend | Node.js · REST APIs · Webhooks · OAuth 2.0 · JWT |
| Data and deployment | Prisma · PostgreSQL · MySQL · Redis · Docker · GitHub Actions |

## More projects

[**Bazar Dor ↗**](https://github.com/devnajmus/bazar-dor) · A Bangla dashboard for comparing daily grocery prices across markets in Bangladesh.

[**FitLog ↗**](https://github.com/devnajmus/fitlog) · A Next.js workout planner that saves routines and tracks completed lifts in the browser.

[**Online Job Board ↗**](https://github.com/devnajmus/Online-Job-Board) · A WordPress plugin for publishing and managing job openings.
