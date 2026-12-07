# Asset Credits and Usage Review

Reviewed: 2026-11-26.

## Local assets

| Asset | Status | Required action / credit |
| --- | --- | --- |
| `frontend/public/textures/earth.jpg` | **License/source unverified** | The file is a 2048×1024 Earth texture with GIMP metadata, but contains no creator, source URL, or license metadata. It must not be represented as NASA content or redistributed commercially until the original source and terms are recorded. Replace it with a traceable, appropriately licensed texture if provenance cannot be supplied. |
| `frontend/src/assets/hero.png` | **License/source unverified; currently unused** | No source or license metadata was found. Keep it out of shipped UI until provenance is documented or replace it. |
| `frontend/src/assets/react.svg`, `frontend/src/assets/vite.svg`, `frontend/public/favicon.svg`, `frontend/public/icons.svg` | Vite/React starter assets; not used by the application UI | Preserve upstream notices if redistributed. Removing unused starter assets in a future cleanup would reduce the review surface. |

## Live NASA content and data

The frontend contains clients for `api.nasa.gov`, `images-api.nasa.gov`, and
NASA GIBS. Those clients are not used by the current `Home` page, but their
output must be treated per item, not assumed to have a blanket license.

- NASA says its content, including texture-map media, is generally available
  for educational or informational use, requires factual use without implied
  endorsement, and should acknowledge NASA as the source. Some NASA pages host
  third-party copyrighted material that is separately marked and cannot be
  relicensed by NASA. See [NASA Images and Media Usage Guidelines](https://www.nasa.gov/nasa-brand-center/images-and-media/).
- Before displaying or redistributing an individual APOD, EPIC, Image Library,
  or GIBS-derived image, retain its source, mission/instrument credit, and any
  item-specific rights statement. Do not use items marked as third-party
  copyrighted without permission.
- NASA names, insignia, logotypes, seals, mission patches, and similar
  identifiers are not included as project branding. They require separate
  permission and must not imply endorsement. See [NASA Brand Guidelines](https://www.nasa.gov/nasa-brand-center/brand-guidelines/?content_language=English).

## Launch-provider names and data

Vehicle and launch-site names in `backend/data/*.csv`, including SpaceX and
Falcon names, are used only as factual references in a simulation. No provider
logos, media, or endorsement claims are included. SpaceX asks that its names,
logos, and trademarks not be used to endorse a product without written
permission; see [SpaceX trademark guidance](https://new.spacex.com/trademark).

The project has no provenance or license record for the CSV values. They are
therefore illustrative data, not authoritative operational data; verify their
source, update cadence, and reuse rights before any production or commercial
use.
