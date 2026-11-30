# BLOCKERS

## 1.8 leftover-art sweep - BLOCKED-ART (needs image generation)
Status: everything that already exists is wired. Three pictures do not exist and cannot be made here:
- assets/buildings/premium.webp (Premium Products Factory, isometric 1:1)
- assets/buildings/fish.webp (Fishery, isometric 1:1)
- assets/buildings/salt.webp (Salt Mine, isometric 1:1)
Style for all three: realistic, serious, muted warm palette, no text, no logos, isometric 1:1, webp under 150KB.
Reason: the build agent has no image generation tool, so no new picture can be created. The game draws these three buildings instead and nothing breaks.
Unblock: generate the three pictures in the style above and drop them at those paths. No code change is needed, the game picks them up.
