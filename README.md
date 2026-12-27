# Lyra Interiors — public source edition

An interactive, bilingual website for an interior-design studio. Lyra combines
a visual portfolio with guided property tours, room-by-room design preferences,
consultation bookings and client project follow-up.

Instead of starting with a long, disconnected form, visitors move from an
architectural intro to a property selector, explore their chosen property type,
and prepare a structured design brief. Studio staff can then review requests,
manage projects and organize client records through protected administration pages.

This is a privacy-clean source edition of the project. It contains the original
visual experience, not the live site's customer data or deployment credentials.

## The experience

1. **Watch or skip the introduction.** An approximately 18-second film is available
   in HD and 4K at 60 fps, with Auto quality selection and an HD fallback.
2. **Choose a property.** Options include villas, apartments, townhouses,
   penthouses, chalets, gardens, roof terraces, commercial spaces and vacant land.
3. **Take the corresponding tour.** Property-specific Three.js scenes lead into
   the design request; visitors can skip the tour and continue directly.
4. **Describe the project.** Clients choose a whole-property or single-space
   scope, enter areas and room counts, and optionally attach plans or references.
5. **Customize each room.** Choose colors, finishes, flooring, lighting and other
   applicable materials. Multiple material preferences are supported, or clients
   can leave decisions to the designer. Representative preview finishes update
   as selections change.
6. **Review and submit.** Review the brief, then use the protected client workflow
   to submit and follow the project. Submission requires a client account.

The intro, property selection, tour and design editor share one document.
Browser Back preserves room selections, notes and selected files while navigating
between those stages. Authentication and final form submissions retain normal
server navigation and authorization.

## Main features

| Area | What is included |
| --- | --- |
| Studio website | Home, about, services, categorized portfolio and project galleries |
| Design requests | Property details, room configuration, material preferences and reference uploads |
| Visual editor | Interactive procedural 3D scenes and representative live room finishes |
| Consultations | Available slots, reservations and cancellation workflows |
| Estimator | Preliminary EGP estimates with a USD equivalent using configured rates |
| Client portal | Requests, project progress, updates and authorized file access |
| Administration | Requests, bookings, projects, gallery, pricing and material availability |
| Studio registry | Linked clients, properties, designs, rooms and material selections |
| Preferences | Arabic/English, RTL/LTR, and system/light/dark appearance |
| Motion and access | Keyboard controls, reduced motion, offscreen pause and video failure fallbacks |

Guests can browse public content. The guided room editor and request submission
retain the existing client-role requirements; administrative access is separate.

## Technology and architecture

- **Frontend:** HTML, CSS and browser JavaScript modules, with local Three.js
  modules for the property tours and room previews.
- **Backend:** one JavaScript Worker serving pages, routes and protected actions.
- **Structured data:** SQLite-compatible D1, with versioned migrations under
  `drizzle/`.
- **Files:** R2 object storage, with authorization before private downloads.
- **Identity:** the hosting platform's trusted identity headers and ChatGPT sign-in
  routes, rather than a standalone password database.
- **Build:** a small Node.js script that embeds public assets into the Worker.

No bundler or npm package installation is required for the included build and
fixture tests. The app still includes vendored browser libraries and fonts, with
their license notices under `third_party/`.

## Repository structure

```text
public/              Browser code, styles, original media, fonts and 3D modules
worker/              Server-rendered views, request handlers and localization
drizzle/             Database schema and migrations
.openai/hosting.json Hosting binding template with a placeholder project ID
third_party/         Third-party license notices
build.mjs            Worker build script
verify*.mjs          Fixture and regression checks
```

## Run checks

Requires Node.js 24. No npm dependencies are required.

```sh
node build.mjs
node verify.mjs
node verify-film.mjs
node verify-motion.mjs
node verify-playback-quality.mjs
```

The build generates a Worker at `dist/server/index.js`; this is not a standalone
static HTML application. Identity headers and D1/R2 bindings require a compatible
hosting platform. Tests use synthetic SQLite and in-memory storage fixtures.
Replace `YOUR_SITE_PROJECT_ID` only in your own deployment configuration.
Set administrator identity and environment secrets in the hosting platform,
never in source control. The migration files contain schema/catalog definitions,
not exported customer records. Existing role checks remain in place.

For deployment, provision your own Site and its `DB` and `BUCKET` bindings,
apply the migrations in order, and configure the host's trusted identity
integration. Configure `LYRA_ADMIN_USER_ID` privately for the intended studio
administrator. `LYRA_DEMO` controls the existing demo behavior; review it and
set real pricing and consultation availability before accepting real customers.
Simply opening a source file or publishing this folder as static GitHub Pages
does not supply the Worker, identity, database or storage services.

## Scope and limitations

- Property tours are illustrative models, not reconstructions of uploaded plans.
- The interior film uses supplied still photographs with cinematic movement and
  transitions. Its output is 4K, but the original interior photos have a maximum
  dimension of 1280 pixels; it is not a navigable 3D interior scan.
- The live material preview uses representative colors and materials. It does
  not guarantee a physically accurate rendering of every catalog product.
- Estimates depend on the configured prices and exchange rate and are not final
  quotations. Example values should be replaced for a real deployment.
- Email notifications and standalone email/password or Google OAuth integrations
  are not included; sign-in depends on the supported hosting identity flow.
- Local tests use synthetic fixtures. They do not establish physical-device
  compatibility or verify another person's hosting configuration.

## Public-edition changes

Contact numbers, social profile URLs, customer records and production identifiers
are excluded. This repository has its own history, without the original deployment
history or local recordings. Original portfolio images, logo, HD/4K intro films,
interactive property tours and room/material animations are included as requested.
JPEG EXIF/IPTC/comments and PNG textual/EXIF metadata are removed from this copy
without re-encoding the image pixels. The production website is unchanged.

Local render/browser helper scripts depending on workstation paths are excluded.
Physical-device and hosting-deployment verification must be done by the deployer.
Third-party dependencies retain their notices under `third_party`. This repository
does not grant rights to the studio brand or included client artwork.
