INSTRUCTIONS FOR AI AGENTS:
- IMMUTABLE RECORDS: NEVER delete or modify existing changelog entries. Entries are permanent.
  - If a fix didn't work, add a NEW entry documenting the continued issue and next attempt.
  - If something was reverted, add a NEW entry documenting the revert.
  - Only ADD new entries, never edit or remove old ones.
- Follow Keep a Changelog: https://keepachangelog.com/en/1.1.0/
- Use Semantic Versioning: https://semver.org/spec/v2.0.0.html
- Structure:
  - "## [Unreleased]" (no date): merged-to-main but not yet released.
  - Within [Unreleased], group changes by date using "### YYYY-MM-DD" subsections (newest first).
  - "## [x.y.z] - YYYY-MM-DD": released versions (newest first).
- Categories: Added, Changed, Deprecated, Removed, Fixed, Security.
- Write past tense, be concise, group related items.
- When adding changes to [Unreleased]:
  - Add a new "### YYYY-MM-DD" subsection at the top if today's date doesn't exist yet.
  - Add your changes under the appropriate category within that date section.
- Maintain compare links at bottom:
  - [Unreleased]: compare latest tag to HEAD
  - [x.y.z]: compare previous tag to this tag (or link to release)
- PLAIN ASCII TEXT ONLY: No emojis, no special Unicode characters, no fancy symbols

# Changelog

## 0.1.0

- Initial scaffold for `zylis.ai` marketing site (static HTML + blog).
- Homepage visually inspired by current product landing, but redirects intent to `app.zylis.ai`.

