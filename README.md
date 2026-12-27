# Lyra Interiors — public source edition

Arabic/English interior-design portfolio, property tours, room/material preview,
client requests and studio registry. This is a privacy-clean source snapshot,
not the deployed client website and not its Git history.

## Run checks

Requires Node.js 24. No npm dependencies are required.

```sh
node build.mjs
node verify.mjs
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
