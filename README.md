# The Last Light of Elyndor

Automatic Discord changelog setup is described in [the notification guide](elyndor/docs/discord-changelog.md). Add the `DISCORD_WEBHOOK_URL` repository secret to enable announcements after verified Pages deployments.

## Alpha Version 1.70 — Brookstead maps and waterworks

December 2, 2026

- Brookstead’s minimap and local map show seven public paths connecting the square, bridge, and exits. The brook follows its actual course through town.
- The fountain’s reflection stays anchored while the party walks, talks, or accepts the representative’s quest. It uses the river’s reflection shading with gentler ripples.
- After Soren repairs the pump, water flows into the trough first and then reaches the fountain. Splashes and ripples begin on contact, and the fountain reaches full flow in about four seconds.
- Closing the world map restores the gameplay canvas to the correct size. This removes the black bands that could appear after returning to a point of interest.

## Alpha Version 1.69 — Alpha 1.67 water with faster reflections

December 1, 2026

- Water reflections look as they did in Alpha 1.67 again. Every water level redraws its reflection as the camera and the Brookstead sluice move, so reflections no longer trail behind.
- Reflection passes skip scenery whose mirror image cannot reach any visible water. Brookstead now uses about 1,600 draw calls per frame instead of about 2,900.
- Frames rendered with and without that skip were identical to the pixel in 24 views across Brookstead, the overworld, Fern, Highmere, Alder and Valenne Harbor.
- In side-by-side tests Brookstead ran faster than in Alpha 1.67, standing and walking, with far fewer long frames.

[Water timings and pixel checks](elyndor/previews/release-v169/results.md) · [Brookstead water: 1.67, 1.68 and 1.69](elyndor/previews/release-v169/brookstead-water.jpg)

## Alpha Version 1.68 — Smoother water and faster scene preparation

December 1, 2026

- Brookstead keeps live reflections and animated ripples. Each water level refreshes on a budget, and reflections update after camera cuts and resizes.
- Startup loads fewer assets by preparing Bren’s effect textures at the first encounter. Ground texture uploads can begin together.
- Terrain and route preparation reuse exact height and road queries. Recently visited outdoor locations can reopen from a bounded cache, which clears when relevant story or graphics settings change.
- All 15 points of interest opened in desktop and phone emulation. Startup and Brookstead frame rates improved in the focused tests. First-visit timings on phones varied in the longer sweep.

[Performance timings](elyndor/previews/release-v168/results.md) · [Brookstead water comparison](elyndor/previews/release-v168/brookstead-reflections.jpg)

## Alpha Version 1.67 — More room to play on phones

December 1, 2026

- Phone layouts keep movement, Sprint, and the minimap along the edges in portrait and landscape. Nearby actions appear in range. Status shows live party HP and MP, the full objective, time, weather, and the guide.
- Title actions fit on short screens, inventory items appear sooner, and tapping an item opens its details. In battle, the timing control sits by the right thumb, clear of enemy cards.
- RE-228 removes the dark box behind party selectors in Equipment, Inventory, Party, and Abilities. The gold selection line and blue keyboard and controller focus remain visible.
- RE-229 gives the exploration HUD navy panels and gold trim indoors and outside. The minimap opens the local map on the first tap. The full world atlas loads when requested.

[Phone exploration](elyndor/previews/release-v167/mobile-exploration-before-after.jpg) · [Phone inventory](elyndor/previews/release-v167/mobile-inventory-before-after.jpg) · [Party selectors](elyndor/previews/release-v167/party-selectors-before-after.jpg) · [Desktop exploration HUD](elyndor/previews/release-v167/exploration-hud-before-after.jpg)

## Alpha Version 1.66 — Journey menus, torn-paper journal, and combat icons

November 30, 2026

- World Map, Journal, Inventory, Party, Equipment, and Settings share a navy layout with gold trim, clear selection highlights, and prompts for keyboard, touch, and controller.
- Journal location images have torn-paper edges. Track the main quest or accepted local requests from the Journal.
- Open equipped slots directly from Party, compare gear against current stats, and join or replace reserve members. Inventory explains when a supply cannot be used on the selected recipient.
- Combat skills and party status effects use matching icon tiles, sized at 32 px on desktop and 22 px on mobile. The approved skill artwork and remaining status turns remain visible.

[Compare all six menus](elyndor/previews/release-v166/journey-menus-before-after.jpg) · [Journal paper close-up](elyndor/previews/release-v166/journal-paper-before-after.jpg)

## Alpha Version 1.65 — Interior framing, skill artwork, and status icons

November 30, 2026

- Reframed Highmere Council Chamber and other cutaway interiors so the room fills the screen and the entrance stays visible. Fern Hollow Inn keeps its approved close view.
- Restored all 11 approved skill illustrations for Bren and Soren. The artwork is bundled with the game and sits beside each skill name across enabled, disabled, and selected rows.
- Party buffs and debuffs now match enemy icon sizes at 32 px on desktop and 22 px on mobile. Effects sit above their own party cards, with remaining turns and Bren’s five-stack Resolve still visible.

[Interior framing before and after](elyndor/previews/release-v165/interior-before-after.jpg) · [Skill artwork before and after](elyndor/previews/release-v165/skills-before-after.jpg) · [Status icons before and after](elyndor/previews/release-v165/statuses-before-after.jpg)

## Alpha Version 1.64 — Valenne riverbanks, indoor cameras, and God Mode

November 29, 2026

- Combat skills keep their names, icons, and costs aligned. One description panel follows the selected skill, and active effects appear above each party card with duration and stack counts.
- Valenne’s riverbanks have chipped rocks and four distinct matte finishes. Granite has mineral grain, slate has layers, limestone has pits, and moss sits in irregular patches through the waterline.
- Fern Hollow’s inn, smithy, and supplies shop default to the closer indoor view. Indoor zoom and the View toggle are disabled, and narrow screens give the party room to move.
- God Mode starts in the current battle, point of interest, interior, or overworld. Flight is faster over Valenne, and exiting restores the scene’s camera and gameplay.
- Play previews idle animation and ambient effects while gameplay stays paused. Pause holds the frame while you fly. Use P to switch between them and H to hide the flight controls. Housing badges and other floating prompts are hidden during flight.

[River rocks before and after](elyndor/previews/release-v164/river-stones-before-after.png) · [Indoor camera before and after](elyndor/previews/release-v164/interior-camera-before-after.jpg) · [God Mode controls](elyndor/previews/release-v164/god-mode-playback.jpg)

## Alpha Version 1.63 — Bren’s combat and movement rebuild

November 28, 2026

- Bren has a rebuilt portrait, shield, and eight-direction walk and sprint. Each full-body pose keeps his clothing and equipment together. His portrait now fits beside the dialogue text.
- Eight new Resolve skills cover offense, defense, interception, and healing. Radiant Pride adds party cover, a shield counter, and a cleansing shockwave. Shieldbreaker can set up Soren’s Iron Howl.
- Oath Sweep traces low gold loops across the enemy line. Dawn Edge draws a high yellow hook. Riposte trails cobalt light. The shields, healing helix, and Radiant Pride’s roaring lion and violet impact use distinct colors and contact effects.
- Straight Slash, Overhead Strike, and Uppercut Slash each have their own blade trail. The timing panel makes room for the sword and the effect during the attack.
- The replay gallery pairs the previous and updated Bren gameplay for 18 moves and phases, with synchronized playback, frame-by-frame scrubbing, and half speed.

[Watch the synchronized Bren replays](https://jumin12.github.io/ember-tide/elyndor/previews/release-v163/index.html)

## Alpha Version 1.62 — Highmere’s three wards and the coastal towns

November 28, 2026

- Highmere now rises through three walkable wards. The south road passes through a single blue-and-gold gate, past terraced gardens and up to the palace. The council hall has an open bell chamber, the guildhall has a round tower, and the garden cascade feeds a continuous stream.
- Fern Hollow’s curved cedar roofs frame a paved square with a stone well, bucket and timber windlass. The western brook follows the approach road. A stair leads from the inn terrace into the remnant, where roots follow the vault above a stone-ringed device.
- The inn’s three private bedrooms sit behind curtained openings beside the reception desk. The smithy has a pegged workbench and a separate finishing room. A linen canopy hangs over the provisioner’s counter, with a stockroom behind it.
- Alderbridge’s meeting tree and timber houses frame a dry village road. A creek runs below the east cottage, where a linen awning shelters the orchard stalls. The lane bends inland above the rocky bank.
- Valenne Harbor has a cliff stair between its customs street and working quay. Headlands and a low offshore rock shelter three piers, with shallow wash along the stone and deeper water beyond. The customs lookout, sail loft, warehouse and moored boats have distinct silhouettes.
- Across the four towns, 30 enterable buildings have regional interiors and fittings for their residents’ trades. Twenty bedchambers have individually placed doors. Chimneys reach the roof, and stairs, counters and bedroom walls follow the rooms’ walking surfaces.
- Use the View button or press V for the authored views of the towns, Fern Hollow service interiors and remnant. Moving returns the camera to the party.

[View the settlement and interior comparisons](https://jumin12.github.io/ember-tide/elyndor/previews/release-v162/index.html)

## Alpha Version 1.61 — Settlement geography, interiors and entrances

November 28, 2026

- Highmere rises through planted stone terraces to a palace with an audience chamber. In Alderbridge, the western road crosses an orchard stream and climbs toward the meeting tree and workshops.
- Fern Hollow’s smithy and provisioner face the village square, with the inn above the stream and its stone bridge. The inn has three private guest rooms, the smithy has a forge bellows and a finishing room, and the provisioner has a stocked back room.
- Valenne Harbor’s curved stone quay shelters two working piers. The raised customs street overlooks the docks, and a separate door leads into the bonded warehouse.
- The remnant’s daylight stair leads down to a flagstone hall. The device stands on a smaller platform to the right, beside a passage into an instrument chamber.
- Thirty more buildings can be explored, including cottages, workshops and the palace. Leaving one returns the party to the same doorway. Town boundaries follow visible terrain, bridge decks and stairs match the walking surface, and the old staircase through the herbalist’s cottage is gone.

[Compare all 16 views from Alpha 1.60 and 1.61, and explore the new interiors](https://jumin12.github.io/ember-tide/elyndor/previews/release-v161/index.html)

## Alpha Version 1.60 — Overworld grass, fountain reflections and moonlight shadows

November 27, 2026

- Overworld grass stays in place as the party walks and the camera zooms. The atlas keeps the same grass coverage at wide zoom.
- Brookstead’s fountain reflects the pillar and courtyard steadily. After the pump is repaired, ripples spread from the four places where the streams meet the basin.
- Directional moonlight casts deeper shadows in towns, on the overworld and in night battles. A soft shadow stays under the party’s feet after dark.

[Overworld grass](elyndor/previews/grass-fountain-moonlight/grass.jpg) · [Walking and zooming](elyndor/previews/grass-fountain-moonlight/grass-motion.webp) · [Fountain reflection](elyndor/previews/grass-fountain-moonlight/fountain-motion.webp) · [Moonlight shadows](elyndor/previews/grass-fountain-moonlight/moonlight.jpg) · [Golden hour](elyndor/previews/grass-fountain-moonlight/golden-hour.jpg)

## Alpha Version 1.59 — Brookstead waterworks and battlefield atmosphere

November 27, 2026

- Four new 1080p loading screens show Brookstead’s fountain square, the Lantern Inn, Riverstone Supplies and the Royal Archives. Each has its own phone framing. The four images together are 44% smaller.
- Brookstead’s hand pump fills a stone trough and the fountain reflects the square using the river’s water shading. Repairing the pump starts four brass spouts, with ripples where each jet lands. The pump lane, stairs and landings have clearer paths.
- Walls stay solid when the party walks up to them and fade when they block the player. The cutaway follows the character working the canal wheel. Windows in inns, shops and player homes show the outdoor sky from dawn through night.
- Across 20 arenas and seven story battles, grass and groundcover follow the terrain and soften the join with the backdrop. Rocks sit into the soil, combat lanes stay clear, and distant scenery comes into focus gradually as it approaches the fighters.
- Snowfields have windblown flurries and low spindrift. Other battlefields use local effects such as spray, petals and dust. Woodland leaves drift past only a handful of times per journey. Some settle on the forest floor and remain on return.
- Overworld trees have more defined branches and leaves. Grass stays visible as the camera moves, and light from placed fixtures carries through the scene. Scene and battle transitions prepare their shaders during loading and release temporary rendering resources afterward.

[Loading screens](elyndor/previews/release-v159/loading-screens.jpg) · [Fountain and stairs](elyndor/previews/release-v159/brookstead.jpg) · [Interior windows](elyndor/previews/release-v159/windows.jpg) · [Snowfield comparison](elyndor/previews/release-v159/snowfield.jpg)

## Alpha Version 1.58 — Brookstead millstream and battlefield grass

November 26, 2026

- On the Valenne overworld, a stream branches from the river, turns Brookstead’s mill wheel and rejoins the river downstream. The west road crosses a stone bridge and brings the party onto the bridge inside town. A four-jet fountain marks the square.
- Battle grass fills sparse green patches and thins out in crowded meadows. Blades taper into the background across the arenas and story battlefields, leaving exposed dirt and snow clear.
- Highmere, Fern Hollow, Valenne Harbor and Alderbridge have new modeled architecture. Fern Hollow’s inn, smithy, provisions shop and remnant chamber have distinct interiors, with a working stair into the chamber.
- Lanterns, hearths and crystals cast directional shadows on nearby buildings, props and characters. Brookstead’s pools reflect their actual surroundings. Water in towns shares the painted river surface, and foam breaks into smaller crests along the banks.
- Overworld trees have more distinct canopy layers, with overlapping leaf sprays on broadleaf trees and clearer branch tiers on conifers.

The screenshots compare the final millstream and grass pass with the preceding local build. [Browse all 31 views](https://jumin12.github.io/ember-tide/elyndor/previews/release-v158/index.html) · [Brookstead](elyndor/previews/release-v158/brookstead-comparison.jpg) · [Battlefields](elyndor/previews/release-v158/battle-comparison.jpg)

## Alpha Version 1.57 — Woodland canopies and battlefield grass

November 25, 2026

- Battle grass keeps its original blade shapes, height and color. Tufts grow where the ground around their roots is already green, leaving worn paths, bare dirt and snow clear.
- The same placement applies in all 20 arenas and seven story encounters. Grass at each story location returns to its exploration layout when the fight ends.
- Valenne’s oak, birch, willow, maple, spruce and pine now have textured 3D crowns. Their distinct silhouettes are visible along the roads and riverbanks.

[Overworld tree comparison](elyndor/previews/release-v157/woodland-crowns.jpg)

Battle grass before and after, using the preceding local grass pass for comparison. [Greenreach Meadow](elyndor/previews/release-v157/grassMeadow.jpg) · [Silverfall Clearing](elyndor/previews/release-v157/waterfall.jpg) · [Deepwood Glade](elyndor/previews/release-v157/woodland.jpg)

## Alpha Version 1.56 — River currents, woodland and battle scenery

November 24, 2026

- Valenne’s five rivers carry the original blue water and fine painted ripples downstream. Crests turn with bends, travel faster through narrow reaches and break into smaller highlights near the banks.
- Meadows have finer clover, moss and soil beneath the grass. Three wildflower shapes grow in irregular patches, and six tree silhouettes share the meadow’s daylight, dusk lighting and shadows.
- All 20 battle arenas and seven story encounters have scenery along their edges again. Grass, flowers and small twigs stay between fighters, while rocks, logs and large debris sit outside the combat lanes. Local scenery returns after story battles.
- Forest Wisp and Water Wisp portraits fill more of their turn-order diamonds. Their flames stay centered when either creature takes its turn on desktop and phone.

[River animation](elyndor/previews/release-v156/brook-river-in-motion.webp) · [Valenne bend](elyndor/previews/release-v156/valenne-bend.jpg) · [Woodland](elyndor/previews/release-v156/woodland.jpg) · [Battlefield](elyndor/previews/release-v156/battlefield.jpg) · [Wisp portraits](elyndor/previews/release-v156/wisps.png)

## Alpha Version 1.55 — Centered wisp turn-order portraits

November 24, 2026

- Forest Wisps and Water Wisps now face forward in the turn order. The full flame is centered inside its diamond on desktop and phone, including when the wisp takes its turn.

[Desktop before and after](elyndor/previews/release-v155/desktop.png) · [Phone before and after](elyndor/previews/release-v155/phone.png)

## Alpha Version 1.54 — Valenne landmarks and battlefield scenery

November 24, 2026

- All 15 destinations on the Valenne overworld and atlas now have textured 3D landmarks. Look for Brookstead’s mill, Highmere’s towers, the shipyard at the harbor and the four Elder Light shrines. At dusk, windows and crystals glow and cast light on nearby surfaces.
- Each of the 20 road entrances still leads to its own arrival point inside the destination. Bridge paving, stone-lined riverbanks, woodland and meadow surfaces now share the overworld’s new visual style.
- Battle cards show each Limit Break charge as a faceted cyan crystal in a gold socket. A full row gains a blue flame effect, with a steady full-charge display when reduced motion is enabled.
- Across all 20 battle arenas, soil, moss, paving and snow pick up the light and colour of the backdrop. At Silverfall, waterfall spray and ripples stay on the water behind the shoreline rocks.
- Weathered rocks, ferns, wildflowers and coastal grasses frame the fight beside the party and in the lower-right foreground. Raised scenery leaves room around the fighters. The seven story battles use the ground at their actual locations, with placement fitted to desktop and phone views.

[Battlefield comparisons](elyndor/previews/release-v154/battles/gallery.html) · [Landmark comparisons](elyndor/previews/release-v154/landmarks/gallery.html) · [Limit Break indicator](elyndor/previews/release-v154/powerup.png) · [Overworld roads](elyndor/previews/release-v154/road.webp)

## Alpha Version 1.53 — Party visibility, battle portraits, and command selection

November 24, 2026

- The dithered opening around the party leader now covers twice the screen area, making more of the party visible behind trees and buildings.
- The Hooked-beak Bird’s turn-order diamond now shows a three-quarter portrait of its crest, hooked beak, and upper breast at party-portrait scale.
- Limit Break diamonds sit lower and centered in the available card space. Charged diamonds glow cyan, and a full meter pulses gently. Reduced-motion settings keep the glow steady.
- The battle cursor stays on the chosen command or skill when the pointer leaves the menu, the HUD refreshes, or you switch to the keyboard. Back restores the previous selection, including the item or skill that opened ally targeting.

[Before and after](elyndor/previews/release-v153/before-and-after.png) · [Battle cursor replay](elyndor/previews/release-v153/command-cursor.gif) · [Phone card comparisons](elyndor/previews/release-v153/mobile-cards.png)

## Alpha Version 1.52 — Limit Breaks, combat HUD fixes, and battle lighting

November 23, 2026

- Each party member now earns one Limit Break diamond per completed turn, up to five. Unspent diamonds carry into the next battle and into saved journeys. Older journeys start with an empty meter.
- At five diamonds, Soren can use Wolf Ascendant from Skills. It marks enemies, rallies allies and delivers a physical sweep. Casting spends Soren’s five diamonds and preserves his allies’ charge. Bren can store charge while Radiant Pride awaits its final combat rules.
- The combat command cursor follows the latest mouse or keyboard selection. The Hooked-beak Bird now fits inside its turn-order diamond, with the beak, body and tail in frame.
- Spells and weapon hits cast local light on fighters and the ground across all 20 regional arenas and seven story battles. Frost Bloom has deeper blue facets against snow, Flame Lance casts amber light, and finishing hits flash at contact.
- Regional battlefields blend their foreground terrain into the painted backdrop. Exploration lighting adds fountain ripples, reflected lamplight, rain sheen and distance haze to towns and the world map.

[Command cursor replay](elyndor/previews/release-v152/command-cursor.gif) · [Bird portrait](elyndor/previews/release-v152/bird-portrait.png) · [Limit Break meters](elyndor/previews/release-v152/limit-break.png) · [Soren’s Skills menu](elyndor/previews/release-v152/wolf-ascendant-menu.png) · [Battle lighting](elyndor/previews/release-v152/battle-lighting.jpg) · [Exploration lighting](elyndor/previews/release-v152/exploration-lighting.jpg)

## Alpha Version 1.51 — Combat marker, menus, and Defend audio

November 21, 2026

- Redrew the turn marker with an ivory center, a thin bright outline, and a warm gold glow to match the reference (RE-136).
- Kept the battle menu open and preserved keyboard focus when switching targets, preventing the command indicator and menu from flashing (RE-143).
- Defend still applies Guard and plays its recorded line. The floating caption has been removed.

[Release verification](elyndor/previews/release-v151/verification.json)

## Alpha Version 1.50 — Steady battle indicators and Dev Panel fixes

November 21, 2026

- Restored the solid gold turn marker in the shared combat HUD, including Dev Panel battles (RE-136).
- Kept the double-chevron beside the selected battle command as players navigate with the mouse or keyboard (RE-143).
- Dev Panel scene skips run normal arrival events. Battle tests prepare the selected character and Ascension charge, and ending a test restores the original journey.
- Fixed a shader error when Brookstead scenery is rebuilt during a test session.

[Release verification](elyndor/previews/release-v150/verification.json)

## Alpha Version 1.49 — Refined flame flicker and Ascension spacing

November 21, 2026

- Restored the Alpha 1.48 flame appearance and tuned environmental fire to a middle flicker speed.
- Extended the bottoms of combat party cards by six pixels so Ascension has room inside its frame on desktop and phone.

[Release verification](elyndor/previews/release-v149/verification.json)

## Alpha Version 1.48 — Detailed hearths and a clearer combat HUD

November 21, 2026

- Restored natural stone grain and roughness on fireplaces. Brookstead House, inns and the smithy use distinct finishes, with fieldstone, slate and limestone still available in player housing.
- Made environmental flames flicker more naturally, with finer embers and gentle firelight.
- Refined the combat HUD with glowing double selectors and stronger gold frames. Party levels and Ascension gauges remain visible in both phone orientations.

[Release verification](elyndor/previews/release-v148/verification.json)

## Alpha Version 1.47 — Clean fountain and smoother Brookstead shadows

November 20, 2026

- Removed the stray white droplets above Brookstead’s fountain when starting a new journey. The fountain’s streams and splash effects begin once the pump is repaired.
- Smoothed jagged shadow edges in Brookstead’s outdoor areas while keeping the same shadow resolution.

[Release verification](elyndor/previews/release-v147/verification.json)

## Alpha Version 1.46 — Brookstead fountain visual restoration

November 20, 2026

- Restored the look of Brookstead’s fountain from the approved midday view, with pale weathered stone, defined joints and fine translucent streams flowing into blue-green water.
- The fountain’s finish stays consistent as you walk around it. The streams remain readable on smaller displays and resume after loading a journey past the pump repair.

[Release verification](elyndor/previews/release-v146/verification.json)

## Alpha Version 1.45 — Stable fountain and legacy saves

November 20, 2026

- Brookstead’s restored fountain now flows when entering through the developer panel or resuming a journey past the pump repair. The streams and limestone joints stay readable on smaller displays.
- Journey records in save formats 3 through 5 can load, export and migrate to the current format. Older records that are missing waterworks flags recover them from their quest progress.
- Load Game marks older save formats. Export a backup, then save to a new slot and verify it loads before deleting the old record.

[Release verification](elyndor/previews/release-v145/verification.json)

## Alpha Version 1.44 — Brookstead fountain and housing return

November 20, 2026

- Brookstead’s fountain keeps its stonework intact as you walk around it. Flowing streams stay visible from every side, with continuous limestone textures and softer glare on the water.
- Select Leave when speaking to Azarith in your private yard to walk through the portal and return to the town and spot where you started your trip.

[Release verification](elyndor/previews/release-v144/verification.json)

## Alpha Version 1.43 — Brookstead fountain and combat HUD polish

November 19, 2026

- Fixed the housing menu so pressing Enter confirms the highlighted choice, including Leave, in all six settlements.
- Polished the combat HUD with an ornate turn rail, larger enemy portraits, command icons, and a clearer selection chevron.
- Removed the stray dither patch from open cobblestones while retaining the player reveal behind foreground scenery.
- Refined Brookstead’s fountain with curved streams, visible spray and ripples at contact, and lighting-responsive reflections.
- Gave fireplaces natural mineral textures, chipped edges, and less uniform stone courses.
- Refined environmental flame movement, smoke, embers, and glowing fissures in the hearth fuel.

[Release verification](elyndor/previews/release-v143/verification.json)

## Alpha Version 1.42 — Housing controls, combat interface, and hearths

November 19, 2026

- Centered the indoor exploration camera on the party when they enter a home. The camera eases between normal exploration and the elevated Build Mode view.
- Furniture including rotated beds can sit flush against walls. Saves restore the precise placement shown in Build Mode, and entrances stay clear.
- Polished the combat interface with larger turn portraits, clearer commands and enemy information, and a two-by-two desktop roster for four allies.
- Gave hearths, forge fires, torches, and candles distinct animated flames, with warm light and embers where appropriate.
- Rebuilt fireplace masonry with beveled stonework, recessed fireboxes, and fitted hearths in homes, inns, and the forge.
- Fixed Leave in all six housing NPC menus. Keyboard and pointer confirmation return control to the party beside the NPC.

[Release verification](elyndor/previews/release-v142/verification.json)

## Alpha Version 1.41 — Clearer stone and building textures

November 19, 2026

- Removed the shader speckling that obscured the stone and plaster around Brookstead’s fountain, plaza, buildings, and bridge.
- Shared architecture now uses the textures’ matching surface relief, keeping stone joints and timber grain readable under the existing lighting.

[Release verification](elyndor/previews/release-v141/verification.json)

## Alpha Version 1.40 — Dithered player cutout

November 19, 2026

- Trees, walls, and other scenery that block the player now open a small circular cutout with a dithered edge. The opening follows the player and reveals their actual sprite.
- Removed the blocked-player silhouette. Foliage stays opaque outside the opening, and scenery retains its shadows and reflections.

[Release verification](elyndor/previews/release-v140/verification.json)

## Alpha Version 1.39 — Refined battle scenery

November 17, 2026

- Matched the 3D terrain of all 20 battle stages to their own day, golden-hour, and night backgrounds while retaining the original framing and fighter positions.
- Removed foreground fences, pillars, and mismatched props. Varied grass height and clustering to suit each terrain, kept paving and water clear, and set rocks into the ground away from both sides of the fight.
- Repainted the Royal Road backdrop in daylight, golden hour, and at night. A continuous paved approach replaces the nearby steps and railings, with the bridge and city still visible in the distance.

[Release verification](elyndor/previews/release-v139/verification.json)

## Alpha Version 1.38 — Flowing portals and stable shadows

November 15, 2026

- Reworked Homeward portal energy into continuously flowing, smoke-like blue-white wisps over a rich blue interior. The approved artwork now bends and moves through the opening instead of rotating as flat pictures.
- Matched both physical faces of the portal with the same synchronized energy, luminous rim, moving motes and stone details. Walking through the gate still produces contact ripples, sparks and light on nearby scenery.
- Filled the portal background with independent upper, middle and lower smoke currents, giving the bright foreground energy a fuller sense of depth while keeping the opening opaque.
- Refreshed the native house-browser pictures for all six regional home styles to show the blue gate and current yard scenery, including smaller phone versions.
- Removed CRT-like shadow bands from the housing keeper and other exploration NPCs. NPCs receive coherent canopy shade while retaining their original sprite artwork, native texture sampling and cast shadows.
- Fixed flashing NPC and scenery shadows by keeping shadow sharpness and bias consistent between lighting refreshes and cached frames. Sharp live shadows and the existing redraw budget are retained.
- Stopped overworld animation updates from repeatedly re-enabling projected sprite shadows during daylight. Daytime circular contacts and nighttime moon shadows now keep a consistent policy while characters move.

Release evidence and checksums: `elyndor/previews/release-v138/verification.json`. Phone checks use touch-enabled browser emulation; they are not physical-device performance measurements.

## Alpha Version 1.37 — Living Homeward gates and smoother home building

November 14, 2026

- Rebuilt the Homeward gate with a full-depth weathered-stone arch, fitted threshold, three independently moving and rotating blue energy layers, suspended sparks and light on nearby scenery. The same gate now appears during the first-house purchase spell and at the private home.
- Added contact-driven portal crossings: each companion sends ripples through the moving currents, releases blue particles and a wave across the stone base, and pulses the surrounding light. The party retains its grounded walking animation and natural occlusion through the opening.
- Added original ElevenLabs portal-opening and ambient-loop sounds with distance, stereo positioning and volume controls. Refreshed the house-browser pictures for all six regional home styles.
- Reduced recurring home-travel stalls by retaining the private room and yard within a memory limit, reusing their prepared scenery, and clearing old crossing effects before a cached yard returns. Ownership, layout, finish and quality changes invalidate the relevant cached scenes.
- Prepared the hidden portal, keeper pose, shadows and river-reflection shaders before the summoning animation begins. First visits still prepare new graphics; the sequence no longer waits for those shaders when the gate first becomes visible.
- Made decorating more responsive with live GPU furniture previews, asynchronous material preparation and incremental placement updates that preserve unchanged objects. Garden lamps use a bounded pool of lights instead of changing the scene shader configuration with each placement.
- Moved garden rocks away from the fixed bench and its approach, cleared vegetation from furniture and arbor footprints, and made placement checks follow actual rock bounds and regional scenery in all six home yards.
- Kept D available for movement inside and outside the home; B opens decorating. Checked actual touch placement, moving and removal, inventory refunds, repeated doorway trips and phone portrait and landscape layouts.
- Removed uneven sprite sampling at fractional zoom while preserving the approved character, NPC and monster artwork. Stabilized party lighting under tree canopies during travel without changing movement speeds or animation pixels.
- Improved timed-combo feedback with a target-side CLICK or TAP cue, clearer windup, left-button press input, stronger contact flashes and a more distinct final impact. Keyboard alternatives, the original timing windows, three-hit damage and bullet-time behavior remain intact; the dev practice instructions now match the controls.

Release evidence and checksums: `elyndor/previews/release-v137/verification.json`. Phone checks use browser emulation; local timings are not a universal device-performance guarantee.

## Alpha Version 1.36 — The Homeward spell and hands-on home building

November 14, 2026

- Restyled housing services and the house browser with the game’s navy-and-gold interface, clearer ownership and purchase actions, real room-layout previews, and responsive phone portrait and landscape layouts.
- Town portals now remain absent until a home is purchased, including their collision, interaction target and map marker. Existing homeowners can use their portals immediately in all six towns.
- Added five native PixelLab casting poses for Azarith and a purchase-triggered summoning sequence: luminous spell threads, rising stonework, a swirling opaque blue opening, animated rune circles, orbiting shards and colored light on surrounding scenery. The effect settles smoothly into its idle glow and supports skipping.
- Completed Azarith’s eight directional views with new PixelLab rear three-quarter poses. He turns toward nearby companions with stable direction changes while preserving the existing approved pose pixels.
- Smoothed party travel through the Homeward portal with staggered curved paths, distance-driven walking frames, grounded steps onto its stone base and natural occlusion at the threshold. Cancellation and normal home travel remain supported.
- Replaced furniture collection symbols with previews of the actual 3D objects. The selected desktop preview rotates and can be dragged to inspect it; phone layouts retain clear model thumbnails without covering the room.
- Added a responsive placement ghost with clear mint and blocked red states. Move the pointer to preview, click to place, rotate with the wheel or R, and cancel with Escape. Touch users tap a position and confirm with Place.
- Improved tabletop and wall snapping, repeated placement and moving furniture. Cancelling restores the original object and attached tabletop decorations, while placement rules keep doorways and portal approaches clear.
- Reduced the garden’s initial placement search and cached furniture previews. A dedicated editor redraw keeps ghosts and newly placed objects visible immediately while the world simulation stays paused. Checked desktop controls, eight directions, portal purchase and entry, and four browser-emulated phone sizes.

Release evidence: `elyndor/previews/release-v136/verification.json`. Phone checks use browser emulation.

## Alpha Version 1.35 — Illustrated magic and better ways to test

November 13, 2026

- Replaced primary battle spell effects with seven newly generated 2D animation sheets: 84 frames covering fire, frost, arcane energy, healing, protection, blade trails and impact sparks. Small spatial particles, crystal fragments and arrows support the illustrated effects.
- Matched spell scale to the recipient and synchronized hand releases, projectiles, impacts, healing and protection with the existing action animations. Corrected tall-enemy effect clipping and grounded fire at the target’s feet.
- Added colored spell lighting on nearby terrain and scenery, with restrained spill that preserves character colors. Old warped picture cards and primary 3D flame, ribbon and shield shapes no longer appear during combat.
- Added an Ability effects section in the Battle dev lab for every party skill and its Ascended version. Repaired timed-combo practice with guided timing windows and replay, while normal battle previews resume immediately.
- Added item and gold cheats to the dev console, using the current inventory and normal stack limits. Temporary test sessions restore the original journey when closed.
- Made the dev console accessible during play by pressing the backtick key three times and entering password 123. Unlocking it from the main menu also unlocks it for the session; typing in fields does not trigger the shortcut.
- Reduced the housing representative to two-thirds of his previous size and matched his overhead marker to other quest markers. Reworked the portal’s fitted surface, layered animation and lighting, and added a staggered party walk-through with safe cancellation.
- Made the three home layout options change actual room configurations, walls, doorways and hearth placement. Placement checks and local maps follow the chosen layout.
- Enriched regional home yards with clear access, planting beds and garden structures. Added twelve actual in-game desktop and phone house-preview images, loaded on demand with a bounded preview cache.
- Kept generated spell artwork out of initial startup downloads. The seven shared animation sheets are cached at battle entry, and the covered handoff waits for the artwork before revealing the encounter.
- Verified all 20 normal and Ascended skill variants against the previous combat results and contact timings, plus real dev-console controls, repeated effect reuse and four browser-emulated phone layouts. Approved character art, battle cameras, formations and combat mechanics are preserved.

Release evidence: `elyndor/previews/release-v135/verification.json`. Phone checks use browser emulation.

## Alpha Version 1.34 — A home in Valenne and cinematic combat

November 13, 2026

- Added one player-owned home with six regional styles, three room layouts, and a separate tree-surrounded yard. Azarith and an animated portal in each settlement provide travel to the private home.
- Homes start empty. Place, rotate, move and remove collected furniture, wall decorations, tabletop items and trophies; placement checks protect entrances, walkways and usable surfaces. Housing ownership and arrangements persist with the journey.
- Customize interior walls, colors and fireplace stone, plus exterior walls, roofing and timber trim. Decorate the enclosed garden with benches, planters, lanterns and ornaments while preserving house and portal access.
- Refined town portal placement and grounded their bases on clear native terrain without extra paving circles. Placed Brookstead’s portal between its left lower stairways, kept paths clear, and corrected mismatched house timber joints.
- Rebuilt timed attacks as a cinematic three-hit chain: a normal-speed opening, slower linked strikes after the first successful hit, and an immediate return to normal speed and color at the finishing impact. Touch, E and Space controls remain available.
- Integrated 52 reviewed native PixelLab frames for Bren’s straight slash, airborne overhead, rising uppercut and grounded finishing lunge. Corrected duplicate blades and artifacts while preserving his approved movement, idle and other combat art.
- Added animated blue sword crescents, moving gold impact sparks, suspended fragments, a ground-level sweep and finishing dust. Blue blade light and warm impact light illuminate nearby grass, ground, rocks and props in both arena and town battles.
- Synchronized attack poses, projectiles, enemy reactions and damage contacts. Pause freezes the sequence; missed or expired inputs, held keys and defeated targets recover safely without changing the established damage rules.
- Reduced hosted startup downloads with content-addressed desktop and phone scenery variants, GPU-compressed normal and roughness arrays with a texture fallback, and deferred continent vegetation, unused loading pictures and nonessential audio. Native character and UI pixels remain unchanged.
- Accelerated exact ground-height queries and bounded reflection and shadow updates while refreshing on relevant camera, scene and water changes. Kept on-demand scenery loading and cache limits for desktop and phones.
- Checked housing persistence and placement, all six portal approaches, desktop and phone layouts, combat timing and damage, both rendering paths, and actual local blue and gold environmental lighting. Existing journeys and the original combat camera remain supported.

Release evidence: `elyndor/previews/release-v134/verification.json`. Phone checks use browser emulation. Render cache-header rules are documented under `hosting/`; committing them does not apply dashboard settings.

## Alpha Version 1.33 — Faster journeys and refined battlefields

November 12, 2026

- Reduced the initial game page by about 61% compared with the previous release. Native loading illustrations and bulk world data load alongside artwork without resampling approved character sprites.
- Made startup and the dev console faster by decoding only needed character and monster artwork, sharing sprite previews, and removing duplicate scene builds and obsolete loading warmups.
- Added a memory-limited cache for recent outdoor locations, with a smaller phone budget. Revisits restore navigation, water, weather, lighting and reflections, while story, graphics-quality and journey changes invalidate old scenery.
- Shortened manual battle-environment handoffs and compiled only visible arena materials. A complete scenery-readiness gate keeps transitions covered until backgrounds, textures and cropped stone details are ready; cinematic reveals retain their full camera paths.
- Accelerated exact road, front-door path and shoreline queries, and removed unnecessary building-clone serialization. World-map geometry prepares when first requested and is reused for later views and travel.
- Completed Brookstead roof gables and timber joints, kept braces clear of windows, and improved the backs and sides of its houses. Refined foreground planting and scenery across all twenty battle environments to fit each habitat.
- Smoothed overworld road approaches and sharp turns, protected bridge crossings and destination connections, and replaced repetitive riverbank stones with more varied weathered rock.
- Strengthened circular grounding shadows beneath companions, townspeople and combatants, seated them on rendered paths and raised floors, and retained the overworld night-time shadow behavior.
- Fixed targeting rings accumulating during cached scene visits and houses remaining hidden after returning from combat. Checked all twenty battle stages on desktop and phone layouts, cached visits, inn returns, original-journey restoration and native sprite downloads.

Release evidence: `elyndor/previews/release-v133/verification.json`. Timing results are local native-Chrome benchmarks; phone checks use browser emulation.

## Alpha Version 1.32 — Cohesive battle surfaces and a polished Brookstead

November 12, 2026

- Polished Brookstead with steeper continuous slate roofs, richer timber frontages, fuller modeled foliage, planted window boxes, stone-bordered flower beds and additional outer woodland.
- Kept the complete circular fountain plaza clear of approach-path overlays, preserving its stone rings and continuous walking access.
- Seated stair railings on their treads, opened connections between stairways and stopped rail ends before the plaza. Moved the planter off the smithy steps and reseated another on level ground.
- Created twenty individual native HD battle-ground surfaces, each with its own turf, soil, stone, snow or paving suited to the location’s background. Surface relief comes from the matching material.
- Matched each battle’s ground, foliage and stone hues more closely to its background while retaining distinct daylight, golden-hour and night lighting.
- Replaced sparse battle-background blur with a continuous separable Gaussian lens, keeping fighters and interface text sharp and preserving cinematic edge shading.
- Added continuous depth-aware Gaussian focus and vignette to world traversal and the 3D atlas, replacing grid-prone blur sampling. Tightened sun-shadow depth projection for more stable outdoor shadows.
- Made world-traversal party contact shadows fixed and circular during daylight, switching them off at night while retaining real moonlight and local-light shadows.
- Kept texture loading on demand and background caches bounded. Verified sixty battle lighting combinations, 480 cinematic camera positions and fifty portrait, landscape and narrow-phone views.

Release evidence and checksums: `elyndor/previews/release-v132/verification.json`. Checks cover 60 battle lighting variants, 480 cinematic poses, 44 browser-emulated touch-phone battle cases and 6 phone world views.

## Alpha Version 1.31 — Living battlefields and a renewed Brookstead

November 12, 2026

- Rebuilt Brookstead’s eight buildings with distinct cottage, inn, smithy, mill and workshop details, including fitted foundations, slate roofs, dormers, timber bays, recessed glass and planted windows.
- Completed the circular town square and fountain surround, fitted paving and entrance stairs to the terrain, connected the rear cottages with clear paths, and cleared fences from walking routes.
- Moved the planted vegetable bed out of the town square into the rear cottage garden, keeping its plants and stones together.
- Reworked the fountain with the same detailed water surface as the rivers, circulating streams, impact ripples, moving droplets and live reflections. Water still responds to the pump repair.
- Restaged all twenty battles with a shorter, level physical foreground, a closer native HD backdrop, and an irregular opaque scenic edge while preserving combat formation and controls.
- Gave every battle location its own foreground and middle-distance scenery: connected woodland roots, orchard terraces and crates, ruined columns, cave crystals, alpine rock, snowy cornices, coastal driftwood, field rails, birches and standing stones.
- Added a matching native HD golden-hour background for every battle environment alongside its day and night versions, with dawn/dusk selection, warm scene lighting and dev-console support.
- Improved the connection between physical battle scenery and its background with matched material colors, richer clustered 3D vegetation, wind-driven grass, eroded stone, larger framing trees and natural planted banks. Stone courts, caves and snowy stages retain their appropriate surfaces.
- Strengthened distant battle focus and smooth dark edge shading while keeping fighters and interface text sharp. Checked cinematic camera coverage and scenery clearance on every stage.
- Retained bounded on-demand background loading and batched scenery, with checks across all sixty lighting variants, desktop gameplay, and portrait, landscape and narrow phone layouts.

Release evidence and checksums: `elyndor/previews/release-v131/verification.json`. Checks cover 60 battle lighting variants, 480 cinematic poses and 44 browser-emulated touch-phone cases.

## Alpha Version 1.30 — Clearer maps and lighter mobile loading

November 11, 2026

- Improved mobile startup with smaller HTML, shared native binary assets, bounded scenery texture and decode budgets, and NPC and monster artwork loaded when needed. Added artwork retries and safer scene handoffs while preserving native character pixels.
- Replaced four loading pictures with reviewed 1920×1080 in-engine views of the river, inn, shop and traveling party, without the unwanted square around the save seal.
- Restored the ornate gold button artwork with its black outer margins cropped away. Confined floral decoration to the left sidebar, contained selected navigation highlights, preserved the castle banner’s natural proportions and moved it clear of the money display.
- Made settlement models, their ground, icons and nameplates clickable on the world map. Hovering and selecting keep them stationary; choosing a destination highlights it without moving the camera, while dragging still pans.
- Added a Housing inventory category after Key Items for collected Home Decor and Trophy items, with item details and a clear empty state. Supplies and equipment retain their existing actions.
- Corrected Equipment category icons with consistent square gold frames and aligned artwork while preserving character selection, comparisons and equip/unequip controls.
- Extended landmark descriptions across their available space beside Track destination and Fast travel. Added restrained depth and edge focus, HDR bloom and atmospheric perspective to the 3D atlas while keeping interface text sharp.
- Fixed atlas construction happening before final environment artwork loaded, so it now retains the completed continent’s PBR terrain, foliage, rocks and water. Refined outdoor map lighting, added irregular woodland pockets and low verge planting, and varied green road shoulders.
- Added small soft circular contact shadows beneath the traveling leader and visible companions, aligned to their rendered feet and terrain slopes in all eight movement directions at both speeds.

Release evidence and checksums: `elyndor/previews/release-v130/verification.json`. Desktop, portrait and landscape browser-emulated phone checks passed. The broader REQ-017 art benchmark remains under review.

## Alpha Version 1.29 — Natural running and clearer battle lighting

November 10, 2026

- Added a natural forward lean and restrained weight transfer to all five companions’ full-run cycles in eight directions. Foot contact stays grounded while approved arm and leg poses, travel speed and controls are preserved.
- Reduced the overworld’s yellow daylight cast and corrected dry-grass mixing so meadows retain more natural greens. Dawn, sunset and moonlight keep their distinct atmosphere.
- Restored richer battlefield grass colors and warmer exposed soil while preserving material detail, native HD backgrounds, scenery placement, combat layout and camera framing.
- Applied the same soft, scene-aware fill light to party members and monsters, improving faces, clothing and silhouettes in daylight, caves and night scenes without washing out their colors.
- Removed the save seal’s unwanted square shadow and obsolete ground decal. The circular glow, swirling ribbons, drifting motes and save interaction remain intact.
- Rebuilt Fern Hollow’s overworld miniature with an open woodland gathering pavilion, timber lodges, curved weathered roofs, moss, porch details and framed windows. Its location, gateways and traversal behavior are unchanged.

Release evidence and checksums: `elyndor/previews/release-v129/verification.json`. All twenty combat stages were checked in day and night; desktop and browser-emulated phone checks passed.

## Alpha Version 1.28 — Clearer journeys and living landscapes

November 10, 2026

- Restored animated player silhouettes behind buildings, roofs, trees and foreground props across POIs and the overworld. Scenery stays solid; the effect follows only the controlled character and clears immediately when the view opens.
- Kept silhouettes aligned with current poses during running, camera movement, phone rotation and cached scene returns. Overlapping obstructions use one player draw, while NPCs, combat, reflections and the atlas retain their normal rendering.
- Refined all five companions’ eight-direction full-run cycles with subtle weight transfer and shoulder rhythm while keeping their boot contacts grounded. Approved sprite artwork, movement controls, speed and combat poses are preserved.
- Restored richer natural grass colors and balanced battle sky fill and indirect light against each background. Night scenes keep their own cooler, subdued mood without carrying their tint into other locations.
- Opened the distant view behind combat fields so the native HD landscapes are more visible. Retained clear fighting areas and side banks, and fitted rear ledges, trees and authored props onto supported ground across desktop and phone views.
- Corrected overworld forest sampling so meadows and destination approaches have open space while woodland regions stay dense. Tree placement respects road shoulders and rivers, with fewer redundant instances and no invisible tree barrier.
- Turned miniature settlement houses toward their streets and added connected front-door approaches, fitted facade details, regional planting, wells, a harbor lantern tower and a relief-station store. Entrances remain connected to their local exits.
- Made the overworld party slightly easier to read through a small visual scale increase while preserving logical size, interaction range and travel speed. Checked movement, scenery coverage and battle reveals on desktop and emulated portrait and landscape phones.

Release evidence and checksums: `elyndor/previews/release-v128/verification.json`. Desktop and browser-emulated phone checks passed.

## Alpha Version 1.27 — Smoother travel and restored waterworks

November 10, 2026

- Matched battle lighting, ground colors and material contrast to each native landscape while preserving the distinct daylight and night atmosphere. Forest encounters now follow the surrounding overworld habitat.
- Added greener, varied meadow and forest surfaces, clearer small-stone textures and fractured rock shapes, with rocks kept clear of party and enemy standing areas.
- Removed the invisible overworld forest boundary and tree blocking. Refined movement and rendering budgets, and corrected the party running hop in all eight directions while preserving approved character artwork.
- Replaced four loading views with native in-engine scenes showing characters walking, talking and visiting interiors.
- Rebuilt the dam release as water travelling downstream along the riverbed. Connected cascading sheets, current, foam and spray use the same water art; the mill waterfall matches the upstream waterfall.
- Seated the working waterwheel in the river with radial paddles, bed clearance and current-driven rotation. Reshaped the lower banks into a smooth curve, reseated vegetation and stones, and fitted the riverbank fence to the rendered ground.
- Updated visible water reflections and sharp shadows every rendered outdoor frame, with shared reflection passes per water level and bounded desktop and phone resolutions.
- Unified overworld and POI terrain materials and outdoor lighting, corrected river/ocean levels and mouths, rounded road bends, connected every village house entrance to a street, and corrected the placement and artwork orientation of service signs.

Release evidence and checksums: `elyndor/previews/release-v127/verification.json`. Desktop and browser-emulated phone checks passed; performance depends on the device.

## Alpha Version 1.26 — HD worlds and living scenery

November 9, 2026

- Replaced all twenty battle landscapes with newly generated native HD day/night pairs. Refined panorama size, perspective, distant focus and sampling while keeping characters and interface text sharp.
- Matched physical battle scenery to each landscape: ruined arcades, orchard walls and sheds, cypress avenues, cave crystals, alpine ledges, snowy cornices, coastal chalk, windmills, standing stones and seasonal planting.
- Added regional battle mist, light shafts, waterfall spray, sea haze, smoke, cold drift, crystal light and moving foliage. Cinematic and action cameras retain bounded landscape coverage across desktop and phone views.
- Replaced environment surface art throughout the overworld, POIs, interiors and battles with native HD materials and matched normal, roughness and surface data. Wood, soil and stone remain matte; glass, polished metals and water retain their appropriate reflections.
- Introduced varied meadow, forest-floor, trail and paving textures, with irregular patches and continuous world-space blending to reduce repeated ground patterns.
- Rebuilt grass, ferns, flowers, leaves and connected woody shoots as modeled 3D vegetation. Added fuller species-specific crowns, needle clusters, orchard blossoms, autumn colors, snow cover and wind motion shared with their shadows.
- Reworked rocks into varied weathered forms with rounded edges, strata, cracks, mineral detail and habitat-aware moss. Added location-specific gardens, undergrowth, scree and coastal planting.
- Made battle planting follow the actual paving, slope, rock, water and building-footing exclusions. Removed the retained old grass pass from stone floors and kept the fighting field readable.
- Replaced plaster window panels with reflective glazing and recessed room imagery. Corrected authored house and hall orientations toward their streets, completed residential walls and gables, and fitted masonry bases and entrance treads to the terrain.
- Rebuilt town wells with hollow stone bowls, recessed rippling water and connected posts, winding beams, ropes and buckets.
- Refined landscape lighting, sky fill, air depth and material response. Updated river normals, shallow-water detail, foam and caustics while preserving the exact shared water join between POIs and their background.
- Cleared large foreground tree crowns from the party view without removing their shadows or reflections. Refreshed loading views, retained bounded phone texture budgets, and preserved the approved party, NPC, monster and interface artwork.

Release evidence and checksums: `elyndor/previews/release-v126/verification.json`. Native Chrome checks include browser-emulated phone layouts. HD material files are served alongside the main game HTML.

## Alpha Version 1.25 — Four-person parties and clearer battle staging

November 8, 2026

- Limited the active traveling and combat party to four companions.
- Added reserve companion controls to Party. Swap companions while exploring without losing their levels, equipment, HP or MP; story play keeps Bren in the active party.
- Migrated existing five-person saves to four active companions plus a reserve, preserving all five characters and their progress.
- Reframed combat around the reference composition: larger fighters, two staggered party ranks on the right, enemies on the left and a full-viewport desktop camera. The hooked-beak bird now uses its larger battle scale without enlarging overworld wildlife.
- Refined distant landscape framing, clearing soil and planted scenery. Foreground trees are placed clear of the fighters, keeping faces and weapons visible.
- Moved phone NPC and monster cards beneath their targets in portrait and landscape. Crowded large enemies use a compact row below the group, with individual connectors and working target taps.
- Kept status effects, counters and discovered weaknesses visible on phone enemy cards, using consistently sized native icons in a horizontally scrollable row.
- Updated the dev battle tester to use four as its full-party limit and retain a chosen four-person lineup when starting another battle.

Release verification and the standalone checksum are recorded in `elyndor/previews/release-v125/verification.json`. Browser checks use native Chrome; phone layouts use browser emulation. Existing PixelLab images retain their native resolution.

## Alpha Version 1.24 — Steadier travel and clearer combat

November 8, 2026

- Fixed fast travel from the Escape-menu map leaving the title-style pause open. The chosen destination is retained through the transition, gameplay resumes at the real arrival, and invalid destinations are rejected.
- Restored the full viewport projection after combat, correcting squeezed or skewed views in the overworld, POIs and interiors.
- Moved the party farther right and kept enemies on the left in staggered formations, with adaptive silhouette fitting across desktop, ultrawide and phone layouts.
- Enlarged the three Commanders by about two-thirds while preserving ordinary creature sizes and fitting the larger silhouettes clear of combat controls.
- Gave all six human-opponent families reviewed, armed native ready and guard poses. Soren retains his authored combat animations, and exploration poses remain separate.
- Synchronized party and enemy meshes, facing and combat frames before the first reveal frame so story battles no longer briefly show the old exploration row or neutral poses.
- Made ordinary enemy attacks vary among eligible party members. Hunters retain a modest wounded-target preference; defeated and untargetable members are excluded, and temporarily untargetable parties no longer stall the enemy turn.
- Scoped notice boards to their own optional requests, stopped nearby NPCs relisting those same board jobs, and labeled board and NPC request sources separately in the Journal while preserving progress, tracking and rewards.
- Rerecorded recovery reactions for all five party members with their existing approved voices and stronger battle delivery.
- Aligned injury and recovery checks with the 25% HP pose boundary. Recovery is announced once when healing moves a living character above the threshold; further healing above it does not repeat the line.

Release verification and the standalone checksum are recorded in `elyndor/previews/release-v124/verification.json`. Browser checks use native Chrome; phone layouts use browser emulation. Existing PixelLab images retain their native resolution.

## Alpha Version 1.23 — Richer battles and sharper phone visuals

November 8, 2026

- Placed enemies on the left and the party on the right in staggered rows, with spacing fitted to the actual character silhouettes across desktop, ultrawide and phone layouts.
- Refined battle distance and perspective, lowered the portrait-phone camera, and preserved the proportions of the distant scenery.
- Restored the eight cinematic reveals and the earlier attack-camera pans and pushes, with gentler phone motion, stable handoffs and respect for reduced-motion settings.
- Bound cinematic and action cameras to the landscape coverage so reveals keep the picture edges and backstage space out of view. Corrected transparent borders and cloud blending around the paintings.
- Shaped every battle stage around raised, uneven banks and a clear fighting hollow, with layered stone ledges and foreground framing that retain real depth during camera moves.
- Added rooted groves, ferns, flowers, fallen wood, rubble, small stones, farm details and regional landmarks between the fighters and the original day/night paintings.
- Gave all twenty stages regional lighting and ground palettes, with warmer orchards and sunsets, cooler snow and caves, and lighting matched to the selected daytime or nighttime landscape.
- Added restrained background waterfall flow, moving water highlights, foliage and cloud shading, crystal glow, drifting leaves and airborne effects where they suit the scene.
- Matched orchard trees to the green apple trees in their painting, added attached fruit, and restored snow cover to the snowfield branches.
- Seated arch legs and building foundations on the terrain, rebuilt fence rails and royal walls to follow their banks, and connected stone bridge decks to their approaches.
- Rendered common phone screens at their native 2x or 3x density within a pixel budget, preserved crisp sprite filtering, and reduced excessive battle blur on phones.
- Enlarged small phone HUD, combat and menu labels and reduced text glow, while preserving the approved character artwork and its native pixel resolution.
- Kept fighters grounded through screen rotation and deferred formation changes during active attacks. Characters return to the correct new positions when their action ends.
- Kept scenery and effects batched, cached stable camera checks, retained low-quality rendering options, and verified that animations reuse geometry and battle resources are released on exit.

Release verification and the standalone checksum are recorded in `elyndor/previews/release-v123/verification.json`. Browser checks use native Chrome; phone layouts use browser emulation. Existing PixelLab images retain their native resolution.

## Alpha Version 1.22 — Renewed characters and layered battles

November 7, 2026

- Rebuilt Bren with consistent proportions, clean native pixel edges, eight-direction full-run movement at both travel speeds, and breathing exploration idles.
- Replaced Bren’s normal and Ascended combat animations with breathing ready poses, complete sword swings, Driving Slash, guard, recoil, Rally, injury and victory. Larger source frames preserve the full blade and hand placement.
- Rebuilt Soren’s eight-direction movement and combat poses. His battle entrance lifts him into the approved slight hover, with a breathing ready loop, staff attacks, Arcane Pulse, Ward, guard, recoil, injury and victory.
- Added layered sword ribbons, impacts, runes and magic flashes whose colored light reaches nearby terrain, props and actors. Reusable effect pools clear correctly when encounters end.
- Replaced seventeen world NPC families with reviewed PixelLab designs, eight-direction movement and breathing idles. The other thirteen keep their current playable animation sets while their new designs remain available as staged developer previews.
- Upgraded exterior, overworld and interior material families with distinct wood, bark, stone, plaster, cloth, metal, pottery, leather and paper finishes. Native normal detail and surface-specific roughness keep matte surfaces matte.
- Reworked connected tree boughs, species-specific foliage and bark, fractured rock shapes, ground cover and interior material variation using the new native PixelLab art.
- Added an NPC, party and creature browser to the existing developer console, with animation selection, direction and frame controls, playback, contrasting preview backgrounds and current/staged NPC comparisons.
- Added PNG/JPG downloads for displayed sprites and ZIP exports for every frame of a selected animation or a character’s complete animation set.
- Added combat enemy, enemy-count and encounter pickers to the developer console. The existing protected toolbar remains usable on portrait and landscape phones.
- Rebuilt all twenty battle environments around detailed physical foreground terrain, rooted 3D middle-distance scenery and the original paired day/night PixelLab paintings set farther behind the battlefield.
- Removed smeared picture colors from the terrain beneath fighters and reduced oversized foreground planting. Native trees, rocks, architecture, crystals and rotating windmill sails bridge the physical field and distant scenery.
- Added calibrated background depth, parallax, moving foliage and water, airborne effects, soft distant focus and restrained bloom. Cinematic reveals hand off to a stable gameplay view with sharp characters.
- Staged party members and enemies in staggered groups instead of a straight line. Native sprite silhouettes determine spacing, and action animations return actors to stable formation positions.
- Kept battle actors grounded when the viewport changes orientation, reserved space for combat controls, and moved large enemies clear of the phone landscape command dock.
- Restored the earlier river finish and joined background water to the POI water with matching material, flow, edge positions, depths and changing levels. Corrected stale and self-reflected background water at the join.
- Refined fountain and well water with the shared native ripple, shallow-depth and reflection treatment.
- Made ordinary human opponents and commanders use the same pixel defeat effect as other enemies, while retaining Soren’s explicit story withdrawal. Enlarged commander presentation without changing ordinary enemy sizes.
- Added injury and recovery voice reactions for all five party members, with threshold tracking, serialized playback and safeguards against repeated or defeated-character reactions.
- Made reward notices remain visible for four seconds, added a brief slide transition, and preserved manual dismissal and queued rewards without duplicate grants.
- Made Escape reliably open the main menu around destination prompts, removed the duplicate main-menu action in Settings, and cleared residual battle interface after leaving an encounter.
- Reused scene geometry, native material batches, effect pools and the battle post-processing target. Background paintings decode on demand during the encounter transition, and owned combat resources are released on exit.

Release verification and the standalone checksum are recorded in `elyndor/previews/release-v122/verification.json`. Browser checks use native Chrome; phone layouts use browser emulation. Existing PixelLab images retain their native resolution.

## Alpha Version 1.21 — Connected roads and steadier journeys

November 6, 2026

- Rebuilt all fifteen overworld destinations as natural miniature settlements and landmarks, with individual grounded buildings, open ruins, cave outcrops, shrine rings and irregular groves.
- Replanned destination approaches around the regional roads. Twenty geographically appropriate entrances now match their local exits; removed unused gates instead of placing an exit in every direction.
- Connected roads directly to the visible destination gateways and settlement centers. Dry curved approaches reuse existing river crossings, and the invisible woodland boundaries follow the revised paths.
- Rebuilt all seven overworld bridges with open stone arches, masonry details, parapets and endpoint lamps. Raised decks and graded approaches cross continuous water; relocated the river-fork crossing away from the mid-span land spur.
- Smoothed world-road surfaces and shoulders while keeping the terrain, real 3D world map, miniatures and bridge approaches aligned.
- Fixed black flashes caused by adaptive resolution changes. Canvas resizing now completes its replacement frame before presentation and skips unchanged dimensions.
- Preserved named arrival and return gates after the final scene is ready, including cached scenes. Entry and exit use connected, dry and walkable points on the appropriate side.
- Separated overworld companions with a longer collision-aware trail, including five-member parties, while preserving local-scene spacing and movement speed.
- Escape now opens the opening game menu during play, with Resume game and access to New Game, Continue, Load Game, Settings and Credits. Resuming preserves the current scene and party position.
- Stopped enemy hover from changing the selected combat target. Click and Tab / Shift+Tab choose living targets while the ring and arrow stay on the selected enemy.
- Stabilized the combat tutorial dock and its Begin Lesson / Continue controls so pointer movement no longer makes the prompt jitter.
- Enlarged enemy status icons and turn counters and expanded their display space, including phone combat layouts, while keeping the battlefield and timing controls clear.
- Matched centered world narration to the approved ivory serif treatment with a stronger diffuse dark glow and a title-case The World header. Kept the scene visible without a panel and corrected phone centering and wrapping.
- Fixed shopkeepers turning backward inside forward-facing idle and walking animations by selecting verified native PixelLab poses. Counter staff hold the customer-facing direction while idle and face customers during service interactions.
- Audited eight service-character sprite sets across all eight directions. Preserved their original pixel art, proportions and ground anchors; verified inn service, supplies and equipment purchases.

Validation and the standalone checksum are recorded in `elyndor/previews/release-v121/verification.json`. Final release checks use native Chrome; phone layouts use browser emulation. Existing PixelLab art retains its native resolution.

## Alpha Version 1.20 — Clearer combat and a smoother journey

November 5, 2026

- Rebuilt mobile combat around a visible battlefield, compact party cards and a bottom command dock. Portrait and landscape layouts keep the fighters clear of controls and readouts.
- Aligned the battle camera, painted backgrounds and 3D ground. Landscape scenes retain the lower clearing so characters stay planted in both day and night.
- Made phone rotation resize the battle render immediately. Whole-device-pixel rendering, up to 2x on compatible phones, keeps the original sprites sharper; Performance mode retains its lighter render budget.
- Moved optional combat guidance into Help on phones while preserving held tutorial lessons, Continue controls, MP costs and the full icon legend.
- Kept tutorial prompts and enemy HP panels clear of the attack timing meter on desktop and phones. Three-hit attack chains and target selection retain their normal controls.
- Defeating the selected enemy now moves selection to a living enemy automatically. Target arrows and rings disappear when no valid enemy remains.
- Rebuilt treasure chests with a hollow lined interior, curved wooden lid, brass fittings and a smooth hinge animation with a brief glow and drifting motes.
- Opened chests stay open after returning. Stable chest identities across town districts preserve old saves and prevent repeated loot grants.
- Restored reliable inn and shop interaction anchors on the customer side of counters. Hosts and vendors face customers from their actual positions before service menus open.
- Added confirmation and cancel controls for abandoning accepted optional requests in the Journal. Abandoned requests can be accepted again; story objectives and claimed rewards remain protected.
- Moved blocked local request objectives onto connected, walkable paths. A Clear Way Home can be completed inside the playable boundary, with rewards granted once.
- Restored the map marker and interaction for A Choice of Restraint in Fern Hollow when Tavin is the controlled character.
- Made POI re-entry follow the current approach side instead of a remembered previous exit. Interaction anchors remain aligned with their visible diorama gateways.
- Restored Escape menu access beside overworld destination prompts. Resume game / Esc and a prominent Main menu button now appear at the top of Settings.
- Revealed the complete minimap layout immediately inside entered towns, interiors and other local locations. Overworld exploration and undiscovered service details retain their discovery rules.
- Straightened Fern Hollow camera alignment and kept its north/south road centred on the leader.
- Corrected sprite depth at walls and counters, removing false silhouettes while preserving the outline when scenery truly hides a character.
- Rebalanced overworld party size for readability while preserving proportions, local-scene scale, movement speed and collision. Mirrored sprites keep their upright vertical scale.
- Refined phone exploration, maps, menus, weather, touch controls and the developer console across portrait and landscape screens, including safe areas and scrolling.
- Replaced four outdated loading images with native 1920x1080 game photographs showing walking, conversation, shopping and reading, with characters clear of furniture.
- Reused the completed continent during travel and retained one town exterior while visiting its buildings. Cached GPU resources avoid repeated rebuilding and shader preparation on return.
- Bounded nearby weather preparation and packed visible rain into one batch. Detached hidden rain cells prevent duplicate draws after building visits, and fine grass avoids a redundant animated shadow pass.
- Kept atmospheric haze and sun shafts above horizontal ground so paving and terrain shadows stay clear while the surrounding air retains its atmosphere.

Validation and the standalone checksum are recorded in `elyndor/previews/release-v120/verification.json`. Layout checks use native Chrome with emulated phone screens. Performance figures describe the test PC; physical-phone frame rates have not been established. Battle art retains its approved native PixelLab resolution.

## Alpha Version 1.19 — A richer world and better interiors

November 5, 2026

- Refreshed character proportions across 38 humanoid variants, including party members, residents and the Soren opponent. Native movement and combat-facing sprites stay grounded as the camera moves.
- Rebuilt all seven active interiors as furnished wall-top cutaways with clear routes, real window openings and consistent day/night layouts. Removed misplaced rear doors and overlapping wall fittings.
- Repaired furniture and decoration placement throughout the inns, supplies shop, smithy, archives, council chamber and aid office. Added missing supports, corrected shelf and rope placement, cleared window obstructions and replaced the archive record box with a reading lectern.
- The smithy now has one clearly visible blacksmith, four complete mounted swords and unobstructed armor displays. Rebuilt all seven hammers and the anvil with connected parts and proper worktop or stump contact.
- Moved service NPCs into clear view while preserving merchant purchases, lodging, story conversations and exits. Archive records now keep their full reading dialogue instead of advancing after one speech bubble.
- Unified exterior and interior material response with native PixelLab surface detail, normals and material-specific roughness. Cleaner plaster replaces the speckled wall finish; reflections belong to metal, glass and water.
- Replaced the flat save marker with a brighter animated seal, two fluid energy ribbons, independently drifting motes and a moving local light. Inn seals fit a reserved floor bay; outdoor placement and save functionality are preserved.
- Rebuilt all fifteen overworld destinations as distinct miniature courts with dry approach roads and clear entrances. Terrain-fitted gateway posts and solid stairs connect the road to raised foundations, and physical footing matches the steps.
- Destination entry still requires E. Leaving a location returns the party to its matching gateway. Highmere has a clear dry approach and one river crossing.
- Reworked woodland silhouettes with connected branches and alpha-cut foliage instead of opaque canopy cores. Irregular forest clusters, open ground and clear approach lanes retain the continent boundaries.
- The M world map now renders the actual native overworld meshes, miniature buildings, water and forest positions instead of a separate low-resolution copy. Opening it indoors retains outdoor illumination; minimap clicks still open the local map.
- Reduced startup work with six parallel image decoders and removed obsolete battle and destination warm-up builds. Destination shaders compile during covered transitions, and entrance stair queries use a compact spatial index.

## Alpha Version 1.18 — Living battles, clearer combat and a smoother journey

November 4, 2026

- Added eight authored battle opening camera paths with a smooth handoff into combat, protected input/timers, reduced-motion options and safe camera fallbacks.
- Rebuilt battle scenery around the approved backgrounds with separate ground, banks and distant depth surfaces, matching solid rocks and rooted edge trees. Camera moves reveal depth while the cast stays grounded.
- Added restrained water and waterfall motion, wind-blown foliage and fine grass. Removed oversized mismatched scenery, bright ground blobs and distracting foreground clutter while preserving all twenty day/night stage pairs.
- Introduced twelve distinct rock forms, connected tree growth and a shared light-responsive water treatment across the overworld and local scenes.
- Brought the battle, day/night and scene testers into a password-gated developer console hidden in the changelog. Its toolbar stays at the top and adapts to portrait and landscape phones.
- Improved phone layouts, safe areas, scrolling and orientation changes across menus, tester controls, dialogue and combat.
- Allowed the party to pass NPCs and individual overworld trees while preserving building, water, local-tree and continent boundary collision.
- Kept scenery opaque and added an animated player silhouette when the controlled character is behind buildings or trees.
- Removed the loading screen outer frame and the custom F fullscreen shortcut. F11 remains available through the browser.
- Removed dialogue-advance click sounds, unified E interaction prompts and gave world narration a centered, frameless presentation.
- Added matching quest icons above relevant NPCs and on the minimap, with acceptance/completion updates independent of compass tracking.
- Reduced repeated scene preparation by reusing vegetation, route and boundary data, stable light slots and compiled material families.
- Preserved the approach side when entering or leaving POIs through named entrances; corrected arrival and return points across all fifteen destinations.
- Unified standard enemy defeat dissolves and sprite-colored particles. Defeated enemies immediately stop acting and cannot be targeted; rewards remain once-only.
- Integrated ten approved ability-type icons and eighteen buff, debuff and status icons, with turn badges, descriptions and an accessible in-game legend.
- Enemy weaknesses now begin hidden and are learned only through successful matching hits. Discoveries are tracked separately for each enemy and type during the current battle.
- First discoveries trigger a brief confirmation and the attacking character’s own queued voice reaction. Matching discovered weaknesses show WEAK during ability targeting without leaking unknown affinities.
- Polished damage and healing numbers with clear outlines, distinct healing treatment, controlled impact motion and camera-following actor anchors. Rapid hits receive separated positions.
- Aligned combat with the approved HUD: compact turn portraits above, commands and Skills in the upper right, smaller tightly spaced party cards below, and contextual help clear of the timing meter.
- Formal story objectives and optional quests now grant EXP plus curated randomized loot alongside guaranteed rewards. Saved completion receipts prevent duplicate grants.
- Added seven consumable magical combat gems: Fire, Ice, Water, Lightning, Wind, Earth and Poison. Rewards display EXP, items and quantities clearly.

Validation and the exact standalone checksum are recorded in `elyndor/previews/release-v118/verification.json`. Layout checks use native Chrome with emulated phone viewports; physical-phone performance has not been measured. Battle background artwork retains its approved native PixelLab resolution.

## Alpha Version 1.17 — A clearer world, richer maps and distinct battles

November 3, 2026

- Rebuilt the traversal landscape with subtle rolling ground, valleys and mountain ranges. POI foundations, roads, coastlines and the 3D atlas now share the terrain.
- Made overworld bridges cross real water with submerged riverbeds, dry approaches and walkable decks.
- Replanned all fifteen POIs with larger connected streets, service courts and clearer boundaries. Moved wilderness destinations away from town miniatures and improved building orientation.
- Matched invisible boundaries to the expanded pathways. Denser, irregular forests, mixed tree ages and mountain edges blend the impassable areas into the environment.
- Made POI departures, overworld destination entry and building doors deliberate E interactions, with contextual prompts and scene fades instead of automatic transfers.
- Grounded buildings, pedestals and crystals across their whole footprint, corrected buried structures and reduced flickering landmark surfaces.
- Made visible residents available for conversation even outside their current story action, without advancing quests or granting rewards through idle dialogue.
- Smoothed overworld party movement and kept the camera centered on the traveling party. Preserved collision-aware companions and scene-return positions.
- Reskinned the world map and shared menus with native PixelLab navy-and-gold artwork, illustrated headers, ornamental frames, buttons and backgrounds.
- Refined the settlement picker and navigation shortcuts. Town silhouettes remain visible before discovery while local interiors, services and unexplored details stay hidden until learned.
- Rebuilt the north-up minimap with a matching gold compass, consistent live icons, a complete icon legend, zoom and a time-and-weather strip. Minimap clicks open the local map; M opens the world map.
- Made quest guidance depend on explicitly tracking a quest. Limited recorded voice requests to combat moves and prevented text or artwork selection during play.
- Added twenty regional PixelLab battle environments, including ten distinct grasslands, each with matching day and night art: forty native 688 by 384 backgrounds.
- Moved random encounters into separate staged scenes with a flat combat floor, aligned actor feet and contact shadows. Battle return restores the exploration scene and party position.
- Authored continuous predawn, dawn, morning, noon, afternoon, golden-hour, dusk and moonlight palettes for POIs and the overworld, with readable night paths, party silhouettes and nearby landmarks.
- Added depth-aware atmosphere, foliage light and sun rays filtered by actual cloud cover and scene shadows. Softened cloud shadows and stabilized shadow projections during movement.
- Fixed repeated cloud and sunlight shader decoration that caused growing shader counts and stutter. Reused shadow allocations and verified stable shader counts during sustained play.
- Removed gameplay lens blur and prevented aggressive render-resolution reductions. Retained live lighting, rays, weather, shadows, battle controls and responsive phone layouts.

Validation covers the exact published standalone, including live movement, map controls, town entry, nighttime lighting, battle entry and return, responsive layout, shader reuse and sustained rendering. In a controlled 1672×941 native Chrome benchmark on the test PC, median overworld frame work fell from 30.5 to 5.7 ms and POI frame work from 40.6 to 3.1 ms. These are local measurements, not a frame-rate guarantee for other devices. PixelLab battle artwork retains its native 688×384 resolution.

## Alpha Version 1.16 — Planned paths and a grounded party

All fifteen POIs now have compact, deliberate routes, story courts, visible natural boundaries and road-aligned departures. Buildings keep their authored service entrances; route approaches clear obstructing trees and paint the existing terrain at every detail level. Approved atlas positions and story locations remain intact. Detailed approach chains stay connected in the navigation graph.

Companions match Shift sprinting and keep their collision-safe trail. Wind and weather interpolate with presentation, directional shadows update on wind and actor motion, and slope-aware underfoot shadows remain visible on paving, bridges, stairs and indoor floors. Native regression evidence and the fifteen-location review are recorded in `elyndor/previews/levels-v42/verification.json`.

Severe 4× CPU emulation produced runs below the strict 45 FPS floor during investigation, including a matched test of the preceding published build. The release evidence preserves those failures alongside the final repeated measurements. Performance on physical phones has not been established.

## Alpha Version 1.15 — Smoother motion, water and light

The camera now interpolates alongside the party at the presentation boundary. Simulation catch-up is bounded after long stalls, exact terrain queries are reused within each step, and a duplicate flat foot-shadow layer is removed. Brookstead uses one cached-row canal update, completes the full downstream refill, and excludes other water surfaces from reflection passes. Directional shadows refresh on each moving frame; atmospheric scattering uses fixed-distance intervals and softer shadow sampling. World-space dust is denser, responds to cloud/canopy shadows and preserves nearby particles across cell boundaries.

Native regression evidence is in `elyndor/previews/render-v41/verification.json`. Device measurements describe the tested PC and emulated layouts; they are not a guarantee for every GPU or physical phone.

## Alpha Version 1.14 — Steadier surfaces in motion

Distance-based detail and shadow changes now use separate entry and exit bands, preventing rapid switches when walking along a threshold. Atmospheric scattering uses continuous world-space sampling rather than jumping between random cells. Native textures, animation sheets and the existing scene architecture are unchanged. Focused before/after GPU and detail-boundary checks are recorded in `elyndor/previews/render-v40/verification.json`.

The normal device sweep measured roughly 67–72 FPS on the test PC, including emulated phone layouts. The resize-and-4x-CPU stress sequence still fell below its absolute floor in both the preceding and current builds. Matched fixed-budget measurements showed no patch slowdown; the raw failures remain in the release evidence. Physical phones were not measured.

## Alpha Version 1.13 — Atlas geography and distinct destinations

The overworld and its interactive 3D atlas share the refreshed current atlas coastline, northern relief, continuous freshwater curves and native forest positions. Four climate weights blend snow, grass, scrub, sand and volcanic rock across irregular transition areas. The southern volcanic island has been moved farther offshore and south at the owner's request; the harbor moves with its native coastal position. The closest mainland-to-island separation is approximately 102 world metres.

The POI pass introduces covered woodland pavilions, stronger stone civic silhouettes, supply courts, a subterranean Fern remnant, ruined arches, secluded crystal pedestals and roadside planting. Neighboring village shells have been removed from patrols, ruins and Light clearings. A new 512-pixel PixelLab cliff texture and normal map replace striped rock surfaces; cliff sampling uses three planes to avoid stretching. Adjacent overworld crossings now share continuous bridges and bank approaches.

The green region’s Valenne and Brook rivers are restored. The desert has a winding main river, two joining tributaries, a headwater oasis and one coastal outlet. Joined water geometry, graded silt banks and a new PixelLab current texture replace broken raster strips. Each POI now has a natural perimeter, usable glowing door/trail thresholds and walk-in or E transitions. Snow coats foliage and retains alternating tracks; visible bodies have pooled contact shadows.

Current reference facts and validation are recorded in `elyndor/docs/world-concept-pass.md` and `output/elyndor/world-v38/`. The 13 named playable atlas destinations retain exact coordinates; the northern opening and Network Light remain derived local destinations. Later regions retain their approved unexplored status. This is a playable 3D interpretation of the concept art, not a pixel-identical rendering of its illustrations.

Validation: all 12 serial checks passed on the standalone, including 15 locations, 112 interaction routes, seven crossings, seven interior round trips and the full approved campaign. Twelve travel/combat circuits retained stable shader/texture counts. The stricter device repeat measured about 71–72 FPS normally, 70 FPS on throttled desktop and 48 FPS in heavily throttled portrait emulation; physical phones remain unmeasured. See the world-concept ledger for the retained initial throttling outlier and measurement scope.

## Alpha Version 1.12 — Campaign systems and regional worlds

The game now uses a fixed 60 Hz simulation and explicit subsystem ownership for timing, saves, events, combat and regional architecture. Journey records use stable quest IDs, validated checksums, recovery copies and portable file import/export. Campaign work has path recovery; the four-Light regional restoration loads each actual location in repair order. Encounters have differentiated rewards, initiative, enemy intentions, weaknesses and consistent growth calculations.

Current Google Drive POI concepts inform pitched woodland houses, pale-stone capital architecture and community delivery work. The live atlas contributes 25 named places and the exact coordinates of three coastal harbor landmarks; later-region story remains outside the approved chapters. Seven native PixelLab creature families include a 256px ogre and detailed heavy stone creature with explicit species heights and collision radii. New native stone/woodland materials and ElevenLabs region/creature sounds are embedded in the single HTML.

Validation and measured hardware scope are recorded in `elyndor/docs/stabilization-plan.md` and `output/elyndor/stabilization/`. Repeated-travel testing removed an old-world reference and repeated water-shader decoration. Fixed-step timing, original-input tutorial, campaign, building clearance, portable saves, interrupted restoration and lifecycle checks pass. The final native run measures about 72 FPS normally and 63 FPS in heavily CPU-throttled portrait emulation; physical phones remain unmeasured. Physical-device performance is not inferred from browser emulation alone.

## Alpha Version 1.11 — Loading and device performance

The standalone now reads its embedded assets in disposable JSON blocks, reports real preparation stages, warms native textures and every scene LOD, and decodes short sound effects before play. The atlas uses the actual baked height field and tree positions without retaining the full continent’s close-up vegetation. Shader programs are cached without keeping departed scenes alive; party replacements release their owned canvases. Shared foliage buffers, reusable sprite planes, one-draw world weather and device budgets reduce runtime work while preserving the existing art.

The loader prepares the current location and reusable resources; weather data for the overworld is prefetched with a bounded cache. Large unvisited locations are prepared behind their own loading screens rather than keeping every level resident. Hardware timings are measured on the test PC; emulated touch/high-DPI and CPU throttling do not establish performance on every physical phone.

After changing the terrain or forest generation inputs, rebuild a draft, run `node elyndor/tools/bake-world-v36.mjs`, then rebuild. Final builds verify the baked input hashes. The baker explicitly regenerates the procedural height field rather than sampling the old cache.

## Alpha Version 1.10 — Elemental effects and performance

New PixelLab creature profiles and six native effect textures support grand layered abilities. Pooled contact shadows and depth-integrated sun/cloud scattering ground the characters in the scene. Bridge stones are batched while native deck attributes remain intact. Performance results are recorded for native PC and synthetic CPU stress; frame rates on arbitrary hardware are not guaranteed.

## Alpha Version 1.9 — Lighting reference refinement

The October 31 refinement replaces nearly uniform lighting with authored, continuously interpolated illumination for amber dawn, cream daylight, golden hour, violet dusk and blue moonlight. Night lamps now stay local instead of washing entire facades. Sunlit foliage gains a restrained transmission lift; selective HDR bloom catches highlights. The exploration lens is closer and places the party lower in frame. Actual eight-time captures wait for the real lamp handoffs to settle.

`python elyndor/tools/verify-v34.py` runs 14 focused regressions for the lighting and camera changes, including the campaign, native foliage visibility, water reflection comparison, controls, menus, solar continuity and extended performance/resource tests. The preceding complete world-route audit remains recorded in the Alpha 1.9 baseline.

## Alpha Version 1.9 — Warmer light, stable display budgets

The solar palette now separates amber direct light from readable blue shade and moonlight. Warm windows and a world-space lamp-bounce field remain visible at a distance. Depth-aware focus keeps the party sharp; its radius follows display density. Existing pooled spell lights illuminate the real scene with brighter, longer pulses.

The renderer uses coalesced resizing, fixed light counts, stable shadow/reflection allocations and independent CPU/GPU detail budgets. Meadow visibility extends to 185 metres locally and 230 metres on the overworld. Larger foliage batches, a bounded live road cache and native frame-sized character textures reduce submissions and memory while preserving the artwork. Portrait and landscape layouts add compact navigation, expandable objectives, touch movement/sprinting and separated combat targets. Performance claims are device-scoped; emulated phone views do not establish physical-phone frame rates.

Run `python elyndor/tools/verify-v33.py` for the 30 sequential checks. Validation includes actual touch input, repeated orientation changes, the complete campaign, native frame inspection, cloud/solar continuity, water reflections, and an extended 1080p travel/combat/weather soak with thirty simulated minutes. The final soak retained about 2 MB of additional heap, no additional textures and three additional geometries. The recorded PC maintained roughly 71–73 FPS at full render scale in those samples; a four-times CPU-throttled stress test fell below 60 FPS. This is not a guarantee for every device. Matched native before/after and time-of-day captures accompany the release.

## Alpha Version 1.8 — Clearer routes, steadier characters

Soren's front idle now uses only the complete native coat poses. Enlarged POI approaches retain physical bridge groups and fine ground support, roads continue beyond their exit markers, and neighbouring settlements' stray road strips are removed. The Network approach follows the valley, and lowland exits keep their own biome. Rocks with no safe relocation are removed from the road.

The sluice now spills over its full stone sill before downstream pools recover. The wetting front travels at 1.6 metres per second, followed by 52 seconds of gradual local filling. The moving white ribbon and old spray are removed; surface and cascade motion are slower. Repeated weather setup removes obsolete clouds and rain chunks. Rounded cloud volumes, coloured sunlight, shafts and dust share a continuous world-space cloud field.

## Alpha Version 1.7 — A moving sky, a better-built world

A continuous east-to-west solar orbit now drives the visible sun, directional lighting, moving shadows, sunrise, dusk and moonlit nights. Fourteen continuously blended colour keys coordinate direct light, sky gradients, cloud highlights, ambient fill, haze and dust from violet predawn through peach sunrise, blue midday, amber golden hour, rose dusk and cool moonlight. Volumetric clouds, projected cloud shade, persistent world-space sun shafts and airborne dust use the same cloud density field. Ambient fill stays visible in cloud shadow; indoor dust catches warm room light. The game clock persists through travel and interiors.

Settlement houses use fitted roofs, framed windows, recessed doors, matched porches, entry steps and seated chimneys. Intersecting inn additions and redundant facade layers have been removed. Forest homes have complete curved roof ends; open relief canopies use physical post and furniture colliders. Hall entrances retain their walk-through openings. Shop and smithy layouts keep back doors clear, and the aid office has a separate service desk and waiting area.

Validation covers all 15 outdoor locations, seven interiors, the complete solar cycle, cloud and dust stability, entry approaches, campaign progression, combat, repeated travel and device-scoped performance. Current native in-game loading stills show the rebuilt village and interiors. This release reuses the approved native PixelLab material set; no new AI artwork was required for the geometry and lighting changes.

## Alpha Version 1.6 — Living gardens, clearer light

Individual tree cutaways now work on all three foliage detail levels. Folded, alpha-cut leaf sprays replace opaque canopy cores; the forest includes oaks, birches, maples, willows, spruces and flowering trees with varied branching and proportions. Five flower forms, curved grass, ferns and shrubs create stable roadside and garden patches. Cutaways affect the main view while retaining the trees in light-generated shadows and water reflections.

Seventeen native 512px PixelLab images supply six botanical sprays, petal detail, paving, mossy paving, slate, plaster, meadow and matching surface normal maps. Rejected candidates containing scenery were excluded. Warmer front-facing sunlight, cooler fill, reduced haze and gentler focus/bloom improve readability. A closer lens and slight diagonal angle retain screen-relative movement. Loading stills show the updated in-game artwork.

Validation includes actual GPU pixel counts for party visibility through three tree types at every detail level, route and campaign checks, responsive views, combat and repeated-travel performance/resource measurements. Device-scoped results are recorded in `release.json`. The scene remains a playable interpretation of the concept: its models, composition and material variety are not identical to the supplied illustration.

Live water reflections crop their reflected frustum to the visible water footprint and render into the matching portion of the original target. This reduces draw submissions while retaining the complete projective mapping, resolution and immediate updates. Native full-versus-cropped image comparisons are included in validation. Travel releases inactive botanical detail levels as well as the currently attached geometry.

## Alpha Version 1.5 — A warmer welcome indoors

All seven active interiors now use a closer, front-facing camera pitched down 25 degrees. Narrow screens track the party across each room. Native PixelLab wall panels, hearth masonry, woven rugs and framed artwork complement stocked shelves, table settings, chairs, plants and warm lighting. Dining chairs face their tables; lounge chairs face the fire. Clear aisles still connect services, exits and inn save seals.

The missing objective for **A choice of restraint** now points to a visible gathering-ground encounter. Tavin can leave, save at an inn and return, retreat and retry, win, then join Bren and Soren. The encounter marker disappears after victory. Four new 1920×1080 in-game captures replace the old loading still and match village, inn, shop and archive destinations.

The release includes functional checks for every interior, the full campaign, responsive views, real movement and rendering, plus repeated interior/resource and outdoor performance checks. Results and hardware-scoped measurements are in release.json. The interiors are a playable interpretation of the concept, without a claim of identical visual fidelity.

## Alpha Version 1.4 — Surfaces, atmosphere and reliable travel

Fast travel preserves every live party mesh, including followers that were incorrectly detached by the scenery trimmer. The Map button uses a clear native PixelLab parchment icon and an opaque hover/focus plate. Rendering now presents once per browser animation frame, resizes buffers only when their dimensions change, and sizes reflection and shadow buffers to laptop and phone viewports.

Ten new native 512×512 PixelLab material images and nine matching normal maps support physically based masonry, plaster, timber, slate, rock, ground and water. Instanced crowns have folded leaf fans; path shoulders have flower clusters. Water adds depth colour, downstream surface normals, broken reflections, textured cascades and mist. Warm directional light, cool sky fill, moving cloud shade, 600 world-space dust particles and controlled depth focus shape the atmosphere. This update retains the existing scene layouts and camera framing. It does not claim visual parity with the supplied concept illustration.

Validation and device-scoped frame/resource measurements are recorded in release.json. Responsive checks include high-DPI laptop, phone portrait and phone landscape sizes, repeated five-member fast travel, and real camera draw checks for every member.


## Alpha Version 1.2

### The riverlands, in motion

The title looks down Brookstead's actual river, with live water, cascades, villagers, foliage, clouds and world-space particles. A new native PixelLab Elder Light crystal replaces the tree emblem. Gold navigation, credits, three-slot records and a plain chronological changelog frame the scene. Loading uses a still captured from that same live camera. The preview's hydraulic, quest and time state is restored before starting or loading a journey.

The sluice has fitted stone abutments and separated canal caps, avoiding coplanar stone overlap. All four stairways have complete fitted rails through their landings. Varied puddles conform to the finished road mesh and use river artwork, ripples, sky lighting and wet edges. Instanced light shafts remain anchored throughout each location rather than being replaced as the player moves. Larger moving cloud shadows share their density with the shafts and world materials. PixelLab leaf surfaces support the dimensional foliage. Distant scenery uses textured 3D hills and atmospheric depth, with no painted panorama backgrounds. Terrain continues up to a kilometre beyond each outdoor map, distant ridges recede into haze, and Brookstead’s upstream river continues beyond the village.

The responsive HUD and menus retain compact laptop, phone and landscape layouts. Exploration uses animated scene-light sprite shadows, with the old projected silhouettes disabled.

### Sharp world rendering

The exploration camera faces straight ahead, with about 23 degrees of downward pitch in POIs, bringing it closer to the side-on battle view. Battle and interior framing remain authored separately. The playable scene stays sharp at all depths, with four-sample geometry antialiasing and native pixel sprites. Warm directional light, cool sky fill, moving cloud shadows, world-space shafts and dust shape the outdoor atmosphere.

All fifteen POIs have larger exploration bounds, retaining their story courts and adding wooded approaches, separated floor exits and residential outskirts. Local maps show the actual new routes and exit markers. The original PixelLab gold compass, four navigation icons and framed ink panels are integrated into the HUD. Selected native PixelLab slate, limestone, lime plaster and olive leaves support detailed west façades, correctly wound porch roofs, continuous roof UVs and folded three-dimensional canopy geometry. The expanded road audit checks both clearance and continuous walking heights.

Forest batches share material programs, static world transforms are cached in all locations, and individual-tree cutaways query a nearby spatial grid. Cutaway render hooks install once per mesh and restore geometry after every view, so buildings return correctly when the party moves back in front. Visibility work uses padded bounds and a bounded cadence; per-view mesh frustum tests remain active. Reflections reject entirely offscreen water before collecting exclusion lists. NPC errands use resumable A-star planning with one shared per-frame budget, avoiding long failed route searches inside the animation loop. GPU timing queries are asynchronous and bounded. Release regression and endurance reports record device, render size, frame times and retained resource growth; performance claims are scoped to the measured device.


The title screen has three dated release entries, with the latest changes above the initial alpha history. Outdoor locations and the overworld share soft moving overhead clouds and cloud shadows, world-anchored dust and fireflies, selective HDR light bloom, balanced daylight, readable shaded characters and restrained lens-edge focus. Elemental combat adds distinct textured flame coils, ice shards, arcane beams, blade ribbons, smoke, sparks and dynamic lights. Foreground plants clear around combatants while retaining their shadows, then return after the encounter.

Story narration, dialogue and battle speech share one serialized queue. Tutorials now use text boxes and highlights, with all 33 World voice recordings removed from the standalone build. A story line finishes before advancing; queued narration resumes around story conversations. Reflection passes are budgeted, river geometry updates once per drawn frame, frame pacing avoids duplicate catch-up simulation, and streamed music containers are prepared under loading screens. Spatial vegetation groups and cached static world transforms reduce overworld traversal work; GPU timing drives adaptive resolution, so CPU-heavy quest work does not silently lower image quality. Full 1080p uses a native-size render target, four-sample antialiasing and anisotropic world-surface filtering. Enemy shadow geometry and per-scene foliage resources are released when their owners leave. Native test measurements and their hardware scope are recorded in `release.json`.

Brookstead now teaches movement, sprinting, interactions, party field talents, menus and combat through directed guidance, pulsing interface highlights, projected objective arrows and text-only field lessons. Open the highlighted menu, inspect it, and choose Continue; The field guide keeps each instruction available to read. Press **F1** for the complete lesson library; hide or resume guidance whenever you prefer. The local representative, rather than the elder, approaches the party after the opening fight. A native PixelLab crossed-sword floor mark starts that encounter and disappears after completion.

After the representative's final report, **15 optional local requests** open across the points of interest. Read teal notices, accept a request, complete its three marked tasks, and return for a single coin-and-supply reward. Local requests have their own journal page, floor marks, local-map symbols, progress tracking and inn-save persistence. They do not replace the main story.

The 3D atlas and overworld share rebuilt timber-and-slate settlement models, rocky relief, varied biome surfaces, planted verges and stone village approaches. Overworld settlements and bridges remain visible when approached. Local POI building and tree cutaways continue to provide visibility. Request positions are authored and audited in advance; unlocking lessons and requests does not rebuild levels or run pathfinding. New marker and atlas resources are warmed under the loader.

A standalone browser JRPG with a dimensional pixel-art world, lit 2D characters, an explorable overworld, fifteen points of interest and seven interiors. Open `index.html` or play the GitHub Pages release. Selected artwork, recorded dialogue, music and effects are embedded for offline play.

Use WASD, arrow keys or click-to-move. Normal movement uses native eight-direction running cycles at 10 FPS. Hold Shift to sprint at 12 FPS and move 25% faster (6.6 m/s normal, 8.25 m/s sprint). E or right-click interacts. M, I, C and J open the atlas, inventory, party and journal. Escape opens settings or returns from menus. Buttons, arrow keys and Enter also work in menus.

The world geography follows the linked Elyndor atlas: western Valenne, snowy northern ridges, an eastern dry continent and southern volcanic islands. Brookstead retains its full-size starting-town layout. Settlement services follow the atlas; future landmasses remain unexplored geography.

The world atlas renders meshes from the actual playable overworld, including its terrain, roads, connected rivers, forests, bridges and detailed settlement models. The overworld is now 2048 by 1152 metres, with twice the horizontal spacing and buildings kept at their physical size. Drag to pan, right-drag to rotate, and scroll or use +/Ã¢Ë†â€™ to zoom. Arrow keys pan; Q/E rotate. Select a discovered landmark to track it or fast travel. Fast travel preserves the party, advances the world clock and respects story access. The local-map button shows nearby paths and exits. Unexplored terrain stays muted under the discovery field; exploration is stored with the journey record.

Every point-of-interest entrance has a jade wayfarer seal for three manual journey records. Inns retain their chronicle circles. Automatic checkpoints write only at inns. Speak to an inn host to rest until morning and fully restore the party’s HP and MP for 15 coins. Existing records remain loadable. Inns provide a hearth, reading lounge and rest service. Gold floor arrows mark multiple outdoor exits. Main-story conversations use portraits, while ordinary residents speak through small world bubbles.

Follow the regional story through the waterworks, wildlife encounter, investigations, repairs and Elder Light restorations to the northern road. Mouse hover selects enemies; click an enemy to target it and double-click to start an attack. Click an ally to apply a selected item or healing ability. Side-on battles include moving three-strike attack chains, abilities, items, guarding and the story's combat-only Ascensions. Contact frames synchronize hits, ranged characters step into their casting stance, and melee fighters approach their targets. Defeated wildlife dissolves over roughly three seconds into colored 3D pixel fragments; people withdraw. Results and growth pages apply rewards once.

PixelLab supplies the selected native characters, eight-direction movement, portraits, creatures, materials and interface artwork. Four new character/lore illustrations introduce Bren, Soren, the inns and Elder Lights during loading. Forty-eight newly selected native PixelLab world textures replace the surface, vegetation, prop, water, cloud and effect artwork. Large surfaces use native 512-pixel material pages; small props retain their native 256-pixel detail. Stable variation and preserved material-atlas attributes prevent texture assignments from changing during batching.

ElevenLabs supplies 259 directed v4 story and battle performances, including five original young-adult party voices, with all 49 Bren lines newly recorded in a distinct, clearer youthful voice and supporting casting checked against portraits. Thirteen music cues, fourteen environmental loops and sixty-six effects/foley clips accompany them. Independent music, voice, environment and effect controls are available in settings. No API credentials are embedded.

The renderer uses instanced vegetation, reactive grass, individual tree/building cutaways, bounded 3D effect pools, cloud shadows, overhead sun/moon light and persistent weather/day/night. Rain, snow, pollen and fireflies use stable world positions rather than camera-centered overlays. Characters receive real scene shadows and cloud lighting. Arena searches, texture uploads and likely combat views are prepared during loading, and the atlas shares the game's WebGL renderer.

Build with `python elyndor/tools/build.py --final`. Run `python elyndor/tools/verify-v26.py` for the sequential native Chrome/Playwright checks. Building uses Pillow and NumPy; audio audits also use `imageio-ffmpeg`. Existing recordings require no API access to build. Optional generation helpers read `ELEVENLABS_API_KEY` or Windows Credential Manager's `Codex/ElevenLabs` entry.

See [asset notes](ASSET_NOTES.md), [build details](PIXELLAB_REBUILD.md) and `release.json` for selected-art provenance, exact artifact identity and measured validation. Performance measurements describe the tested device.

The V15.1 audio-only patch transcribes all 259 selected voice clips and replaces one unclear Tavin take. The full 22-check regression applies to the V15 baseline; the patch preserves identical runtime code and all other assets, with fresh audio decode, dialogue playback, input smoke and source-parity checks. Optional `python elyndor/tools/transcript-audit-v15.py` sends the generated recordings to ElevenLabs for transcription using the configured key; `--focus` rechecks name differences after a full pass.

V17 joins the starting bridge to its graded street approaches with the same paving material and texture alignment. Exact stair-footprint cuts prevent overlapping terrain and triangular gaps. House cutaways test real structural occlusion, rather than awning or chimney bounds. The representative uses a validated approach route after pump repair.

Opening the sluice sends water into a depleted downstream channel: a wetting front widens the flow and gradually restores the river level, cascade joins and reflection planes. Rain darkens surfaces and leaves world-space puddles. Continuous non-pixel clouds share their shadow field; an overhead key light, broad sky bounce and synchronized foliage/shadow gusts preserve contrast and character readability. Battle targets keep overhead arrows; enemies and turn order sit left, party status right, with larger pooled spell ribbons, rings, smoke, sparks and lights.

V18 rebuilds the sluice as a full-width moving barrier. A carved stream bed, depth-clipped shorelines, native 512-pixel PixelLab water and wet-stone materials, a propagating release wave, spray and recorded gate foley join the reservoir to the downstream river. Cascades sample the same animated surface at both ends. The first wildlife encounter coaches target selection, a waiting timing beat, attacks, Soren’s MP ability, safe damage, a practice herb and Defend before returning control. Reading pauses the encounter; Skip practice is available. Foreground combat scenery clears individually and returns afterwards.

The current published atlas supplies 22 named places and seven primary roads. Full-size local maps retain the waterworks, wildlife edge, care courtyard, report office, archives, council, inn, relay court and separate remnant/Light routes. Fern Hollow has an open gathering pavilion; Alderbridge a shelter/care court; the relief station a staff observation bay. The coastal harbor and unexplored volcanic geography follow the current atlas. Bridge decks and both approaches share the terrain’s world-space material; landscape aprons continue through the scene fog. Future regions remain geography, without invented settlements.

V19 replaces open stair bases with solid textured stone and aligns extended lower treads with the rendered terrain and walking height. The western entry-bridge landing curves onto the real road and blends worn paving into earth. GPU-animated world-space foam streamlines visibly travel downstream through the sluice and cascades; invalid projective reflection coverage and the old broad surface sheet no longer darken the gate pool.

The title screen pairs left-side navigation with a right-side changelog or three journey cards. A shuffled set of eight live POI views cycles behind the interface, with the main cast and gameplay markers hidden. Load records from the title; save at an inn chronicle circle. Each manual slot shows location, chapter, party, level, timestamp and playtime. Existing records require confirmation before replacement or deletion; loading during play also asks before replacing unsaved progress. Unreadable records can be deleted. Legacy records and the automatic inn checkpoint remain supported. Background changes pause while browsing records, and record actions are guarded during manual scene changes.


V20 closes the remaining terrain seam with continuous ground beneath the masonry. The extended stair flight joins its actual lower tread with eleven sub-25cm steps; native keyboard tests cross every flight in both directions. A single downstream water shader replaces accumulated periodic bands, fixed foam points and gate smoke. Cascade reflections use their actual adjacent pools and sampled fill-time levels, with water effects excluded from their own reflection views. This historical repair is included in Alpha Version 1.0. Run `python elyndor/tools/verify-v26.py` for the current sequential checks.

Alpha 1.2 rebuilds the main interface from the latest navy-and-gold references: functional journal, inventory, equipment comparisons, party, settings, title and loading screens. The supplied crystal wordmark is preserved at native resolution. PixelLab menu illustration and trim are separate from the fully 3D world: distant houses, foliage and terrain reuse foreground assets and materials. Three journey records remain available at entrance seals and inns.

### Alpha 1.3 — clearer battles and larger POIs

The sluice frame stays with its gate across batching and camera passes. Outdoor approaches and departures extend along graded roads, with outward-facing luminous floor exits. Equipment and Inventory offer live comparisons, recipient selection, sorting, inspectable items and two additional gear slots. Eight new native PixelLab assets include 448×600 character portraits and distinct 192×192 icons. Selected foes keep their original colors inside a red silhouette outline, with health bars below and a complete round timeline.

Ground cover now uses 32-metre spatial batches with the same authored plant instances, per-instance combat visibility, building ownership and wind. Run `python elyndor/tools/verify-v27.py` for the current sequential regression and native-renderer checks.

Whole-building cutaways use each house’s main footprint through its roof peak in every settlement. Roofs that cover the party clear correctly, while awnings and other projecting ornaments retain their separate treatment.

