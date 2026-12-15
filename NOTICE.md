# Notice

Nyron Client is licensed under the GNU General Public License, version 3 only (see `LICENSE`).

## Third-party source code

Parts of `crates/nyron-loaders/src/forge/` (Forge/NeoForge installer handling and processor
argument parsing) are adapted from the NoRisk Client launcher:

- Project: <https://github.com/NoRiskClient/noriskclient-launcher>
- License: GPL-3.0
- Changes: rewritten for Nyron's crate structure, error types, download engine and task progress;
  loader versions are stored as `inheritsFrom` profiles; launcher-specific services removed.

No names, logos, artwork or other brand assets of that project are used in Nyron Client.
