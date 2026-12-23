# THOTSL4YER69 — Next-Generation Revamp

**Working branch:** revamp/next-gen-foundation  
**Baseline:** current main branch, November 2026 verified CI commit  
**Intent:** a substantial product and technical overhaul, not a reskin.

## Product direction

Keep the game's irreverent THOT CITY identity and its 2D arcade-brawler foundation, but rebuild the experience around a deliberate game loop, cohesive systems, stronger presentation, and Android-first quality. Existing campaign content, original art, characters, audio ideas, and progression are source material—not constraints that prevent better design.

The revamp must preserve player progress where practical and must not silently discard existing saves.

## Baseline findings

- The game is a Phaser 3.90 + TypeScript 2D brawler, wrapped for Android with Capacitor.
- src/main.ts currently owns a large amount of DOM UI, campaign flow, cutscenes, audio events, progression display, and input wiring.
- src/game/GameScene.ts is a large scene that owns combat, world presentation, enemy lifecycle, player actions, hazards, and HUD events.
- Persistence is split between multiple localStorage keys and separate campaign/progression modules.
- The web production build and Android debug APK workflows both reported successful runs on the latest inspected CI commit (4 November 2026). This is not proof of physical-device acceptance.
- Android project files are generated during CI; Capacitor packages are installed dynamically by the workflow rather than being part of the application's pinned dependency graph.
- The existing browser playtest report documents desktop and emulated mobile-browser coverage, not real Android hardware testing.
- The current renderer dependency is Phaser 3.90. Phaser 4.3 is available, but the renderer and several APIs changed substantially. Migration must be proven with a focused spike and regression tests before it becomes the production engine.

## Experience goals

1. **A stronger opening:** a polished title sequence, clear game modes, fast start, accessibility and control settings, and an understandable first-run tutorial.
2. **More expressive combat:** readable attack wind-ups, hit-stop, hit reactions, knockback, juggling, crowd control, enemy telegraphs, weapon identity, and boss phases.
3. **More meaningful progression:** build-defining upgrades, persistent unlocks, challenge objectives, replayable encounters, and campaign choices with visible consequences.
4. **Better level design:** distinct arenas, interactive props, layered hazards, secrets, optional encounters, and stronger act-to-act pacing.
5. **A coherent presentation layer:** consistent typography, responsive HUD, high-quality menus, transitions, effects, camera work, and an original sound identity.
6. **Android-first controls:** configurable touch layout, safe-area handling, haptics, pause/resume correctness, Android back handling, and reliable orientation behaviour.
7. **Reliable saves:** one versioned save format, validation, migration from existing keys, corruption recovery, and export/import support.
8. **Release quality:** reproducible builds, pinned dependencies, automated tests, real-device acceptance, signed release artifacts, versioning, and release notes.

## Target architecture

Separate the game into clear boundaries:

- **Application shell:** startup, lifecycle, navigation, settings, and platform integration.
- **Game domain:** player, enemies, combat rules, encounters, campaign, rewards, and progression. Domain rules should not depend on DOM elements.
- **Presentation:** Phaser scenes, cameras, animation, effects, HUD adapters, and menus.
- **Platform services:** save store, audio, haptics, orientation, visibility/pause, and Android-specific behaviour.
- **Content data:** typed and validated definitions for characters, enemies, weapons, upgrades, stages, bosses, and dialogue.
- **Verification:** unit-level domain checks, Playwright journeys, production asset checks, Android build checks, and device acceptance records.

Keep the existing browser build working throughout the migration. Do not replace multiple major systems in one untestable change.

## Delivery sequence

### Phase 0 — Baseline and safety
- Keep this work isolated on the revamp branch.
- Capture current CI and asset baseline.
- Inventory all game systems, assets, controls, saves, and Android settings.
- Add migration rules before changing any persisted data.

### Phase 1 — Technical foundation
- Split the oversized application entry point into focused controllers.
- Split the game scene by responsibility without changing gameplay behaviour.
- Introduce a typed event contract and platform service interfaces.
- Consolidate persistence behind a versioned save repository.
- Pin Capacitor dependencies and make Android generation reproducible.
- Add CI gates for type checks, assets, browser tests, dependency audits, and APK builds.

### Phase 2 — Gameplay overhaul
- Establish a combat state model and consistent timing.
- Improve player movement, attack buffering, hit reactions, enemy telegraphs, and boss phases.
- Add a richer weapon and upgrade framework.
- Rebalance difficulty and encounter pacing using measurable playtest results.
- Add challenge modes and replayable encounters only after the core loop is stable.

### Phase 3 — Visual and audio overhaul
- Establish an art direction and asset style guide.
- Replace inconsistent placeholder-like effects with a unified effects language.
- Upgrade character animation, backgrounds, arena props, particles, camera response, and transitions.
- Add layered music and sound mixing with settings and lifecycle-safe audio handling.
- Keep all visual evidence sourced from actual repository assets or captured builds.

### Phase 4 — Android product quality
- Verify immersive mode, orientation, safe areas, touch controls, haptics, app lifecycle, and Android back behaviour.
- Test on physical Android devices at multiple screen sizes and performance tiers.
- Profile frame pacing, memory, thermal behaviour, battery use, and load times.
- Produce signed release APK/AAB artifacts and verify installation/update behaviour.

### Phase 5 — Release candidate
- Run complete regression and acceptance suites.
- Verify save migration from the existing release.
- Publish a change log, known-issues list, build provenance, and reproducible release instructions.

## Acceptance criteria

A phase is not complete because code compiles. It must have evidence.

- No TypeScript errors, failed asset checks, uncaught runtime errors, or failing automated journeys.
- Existing saves either migrate correctly or remain recoverable.
- Core controls work with keyboard, touch, and Android lifecycle interruptions.
- No critical UI overlap or unusable screen layout at supported aspect ratios.
- Performance is measured on actual devices; targets are set from the device matrix rather than inferred from desktop emulation.
- Android APK/AAB installs, launches, pauses, resumes, rotates as designed, and survives process recreation.
- No release claim is made without a corresponding CI result or device test record.

## Engine decision: Phaser 3 to Phaser 4

Do not perform a blind in-place upgrade. First create a disposable migration spike that loads representative scenes, animations, physics, camera effects, particles, and touch input in Phaser 4.3. Compare stability, performance, API changes, bundle size, and effort against the existing Phaser 3.90 build. Adopt Phaser 4 only if the spike passes the same regression scenarios and offers a material benefit. Otherwise, modernise the architecture on Phaser 3 and keep the engine migration separate.

## Working rule

Prefer small, reviewable commits on this branch. Keep main releasable. Every meaningful gameplay or platform change must include a test or a documented manual acceptance step.

## Art direction update — higher fidelity and raunchier tone

The visual overhaul must be materially more ambitious than the current presentation. Aim for a premium, deliberately provocative adult-comedy arcade game: bold, cheeky, irreverent, stylish, and occasionally outrageous. The humour should feel authored and character-driven rather than relying on generic sexualised decoration.

### Visual quality bar
- Establish a coherent art bible covering character proportions, silhouettes, facial expression, line quality, materials, lighting, palette, environments, UI, VFX, and animation.
- Replace any low-resolution, inconsistent, visibly placeholder, or mismatched assets with bespoke high-resolution artwork. Preserve useful original assets only when they meet the new quality bar.
- Use layered environments, atmospheric depth, dynamic neon and practical lighting, strong foreground/midground/background separation, and intentional composition.
- Give every major character distinctive facial acting, poses, costume language, animation timing, and readable silhouettes.
- Upgrade combat feedback with designed impact frames, hit flashes, particles, trails, debris, screen shake used sparingly, and boss-specific effects.
- Build a consistent UI art system: custom icons, typography hierarchy, panels, buttons, badges, transitions, and responsive landscape layouts.
- Create an animation standard for idle, locomotion, anticipation, attack, impact, recovery, damage, victory, defeat, and interaction states.

### Raunchy comedy and content boundaries
- Lean into adult innuendo, outrageous nightlife satire, cheeky dialogue, suggestive fashion, flirtatious character attitude, absurd props, risqué posters, and knowingly over-the-top comedy.
- Keep all depicted characters clearly adult. Avoid childlike character designs in sexualised contexts.
- Keep sexual content non-explicit: no graphic sex acts or explicit genital detail. The tone can be provocative without becoming pornographic.
- Make the humour part of the world-building, character writing, props, signage, rewards, and encounter design—not just random crude labels.
- Preserve the distinctive THOT CITY identity; do not drift into generic cyberpunk stock art.

### Asset production and integration
- Audit the complete existing asset library before commissioning replacements. Record dimensions, format, animation frames, usage, licensing/provenance, and quality issues.
- Create replacement assets at source resolution suitable for high-density mobile displays, then generate optimised WebP/PNG/atlas variants for runtime.
- Use sprite atlases and texture packing where appropriate; avoid excessive texture memory and oversized downloads.
- Require visual review in the actual game at native landscape resolution and representative Android aspect ratios. Do not approve artwork based only on standalone mockups.
- Screenshots in reviews and release notes must be captured from the real game build. Concept art must be labelled as concept art, never presented as an in-game screenshot.

### Visual acceptance criteria
- Every production screen follows the art bible and has no obvious placeholder artwork.
- Characters remain readable at actual mobile play scale.
- UI text and controls remain legible on small landscape screens and safe areas.
- Animation communicates anticipation, impact, and recovery clearly without obscuring gameplay.
- Asset loading, texture memory, and frame pacing remain within measured Android device budgets.



## Implementation progress — combat readability milestone

The first gameplay-facing implementation has started on the revamp branch:

- Added a dedicated `CombatFeedback` presentation module, separating short-lived combat effects from enemy health and combat-state rules.
- Replaced the previous hit-stop speed-up with a brief physics slowdown on confirmed hits.
- Added layered impact rings and directional slash fragments, with stronger boss-hit feedback.
- Added ground-level warning telegraphs before ranged, heavy and close-range enemy attacks. Boss wind-ups receive larger, higher-contrast warnings.
- Kept these effects procedural and lightweight so they do not require additional large textures or increase the asset download footprint.

This is a combat-feel/readability improvement and a first pass at richer venue atmosphere, not the final art overhaul. Character redraws, environment replacement, animation upgrades and Android device profiling remain separate deliverables and must be verified in-game.

- Added low-cost procedural neon tubes, canopy lamps, sign backing and reflective floor pools to each venue; looping lighting tweens are explicitly killed during stage cleanup to avoid accumulating effects between acts.
