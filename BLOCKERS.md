# BLOCKERS

## 1.8 leftover-art sweep - BLOCKED-ART (needs image generation)
Status: everything that already exists is wired. Three pictures do not exist and cannot be made here:
- assets/buildings/premium.webp (Premium Products Factory, isometric 1:1)
- assets/buildings/fish.webp (Fishery, isometric 1:1)
- assets/buildings/salt.webp (Salt Mine, isometric 1:1)
Style for all three: realistic, serious, muted warm palette, no text, no logos, isometric 1:1, webp under 150KB.
Reason: the build agent has no image generation tool, so no new picture can be created. The game draws these three buildings instead and nothing breaks.
Unblock: generate the three pictures in the style above and drop them at those paths. No code change is needed, the game picks them up.

## Balance risk carried from pk88: the space program is about three years of play
- Removing the twelve extra research cards per branch also removed their 365-day floor, so the space cards now cost their base days (25/87/174/348/696) divided by the research rate and the contract cut. In the best case a space victory is about three years of game time instead of the longer curve the floor enforced.
- Not fixed in pk88: the fix is a pacing number (a floor, or a steeper late tier), and it belongs in the next balance pass with the rest of the research curve rather than in a parity commit.
- What to decide there: whether the space branch keeps a floor, and where the four branches should sit against each other in total days.
