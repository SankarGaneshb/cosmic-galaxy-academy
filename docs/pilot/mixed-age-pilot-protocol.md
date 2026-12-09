# Mixed-Age Pilot Validation Protocol (Issue #13)

## Purpose
Validate the Challenge-ready Galaxy learning MVP with a small mixed-age cohort across compatible MCP UI hosts and the standalone web experience before relying on it as a participant learning pathway.

## Participant Cohort & Safeguarding
- **Mix**: Varied ages (youth learners with guardian consent, adult beginners, educators) with no assumed astronomy prerequisites.
- **Safeguarding**: Informed consent obtained prior to session; guest-first mode used (no personal accounts or PII recorded); sessions run with local/ephemeral state.

## Core Tasks Tested (With AI & Without AI)
1. **Galaxy Drawing Studio**: Create a simplified galaxy, toggle guided/free mode, and identify why the drawing is an illustration rather than a real star/galaxy image.
2. **Meet the Galaxies & Depth Control**: Switch between `Discover`, `Understand`, and `Investigate` depths without confusion.
3. **Hubble ACS NGC 1300 Exploration**: Zoom/pan (or use keyboard controls), inspect instrument/filter provenance, and identify visible features (bar, spiral arms, dust lanes, foreground stars with diffraction spikes).
4. **Observation vs. Interpretation**: Separate directly visible evidence from scientific interpretations and uncertainty, and complete a formative check.
5. **AI Companion Trust & Agency**: Ask a question, inspect cited sources, and decline/override an adaptive suggestion.

## Release Criteria
- All core tasks completable in both AI-assisted and non-AI fallback modes.
- Zero critical accessibility (keyboard/screen-reader), privacy, safety, or scientific accuracy defects.
- Host-specific MCP UI rendering or tool-calling issues documented and resolved.
