// ===== bestiary: every kind of bug you've killed, kept between runs (localStorage wx_best), opened from the pause menu. What it is and what to know about it
const BEST=[['slick','Mite','Knee-high, about the size of a dog. The common one.',['Leaves slick slime: you slide on it']],
 ['big','Big mite','Thigh-high. A mite grown fat and tough.',['Leaves a wide slick puddle']],
 ['sticky','Sticky grub','Shin-high.',['Its glue slime slows you and holds you in place']],
 ['slug','Slime slug','Ankle-high, a metre long. Slow.',['Leaves a trail of glue slime']],
 ['acid','Fume tick','Knee-high.',['Bursts into a cloud of fumes when it dies: kill it from a distance']],
 ['moth','Ember moth','Wingspan about half a metre. Glows blue.',['Flies: walls and furniture don\'t stop it','Dies in a burst of fire that sets the floor round it alight']],
 ['pill','Pill bug','Knee-high; rolls up into a ball.',['Curls up when the flame touches it: rolled up, it can\'t be burned','Rolled up, it bowls through everything in its way']],
 ['milli','Millipede','Ankle-high, a metre long.',['Climbs walls: on the wall it can\'t be burned']],
 ['gmilli','Forest centipede','Shin-high, twice as long as you are tall.',['Hunts you once it has seen you','Rears up, then lunges and bites','Won\'t follow you into water']],
 ['ram','Ram bug','Thigh-high, with a broad bone shield over its head.',['Rears before it charges: a pink lane shows its line','Its shield takes almost no flame while it rears and charges','Its charge knocks you about three tiles','Burn it while it stalks or rests']],
 ['helm','Helm bug','Knee-high, a flared steel-grey shield over its head and front half.',['Flame glances off its shield: no damage','Its back is soft: circle round it; it turns slowly']],
 ['flea','Hopper','Knee-high, with big jumping legs.',['Crouches, then leaps up to four tiles at you, over anything','Bites where it lands']],
 ['locust','Locust','About 40 cm.',['Swarms sweep across a room in a line','A touch of flame kills it']],
 ['wasp','Wasp','About 40 cm, at head height.',['Comes as a ring that spirals in on you','Then circles and dives']],
 ['beetle','Rhino beetle','About 2.4 m long, a dull bone horn.',['Rocks back and scrapes the ground before it charges','Leaves a few small health orbs when it dies']],
 ['centipede','Centipede','Its body as wide as you are tall, many people long.',['Its head is heavy plate: fire never hurts it','Flame only hurts exposed flesh: crack its armour open first','Each cracked spot holds a third of its life; a spent spot takes no more','Too close to its mouth hurts, and it can throw you']],
 ['spider','Daddy long legs','Body chest-high; legs span about 3.5 m.',['Lives in webs','Spits web that holds you fast','Never goes into a nest room']],
 ['bomber','Bombardier','Waist-high, about a metre long.',['Sprays a cone of toxic fumes']],
 ['skull','Skull beetle','Waist-high, about 1.3 m long.',['Shows a line, then strikes along it']],
 ['dfly','Dragonfly','Flies at your shoulder; wings wider than you.',['Swarms over the pools, but flies anywhere','Hangs still, jaws open, then dives to bite','A few hits bring it down']],
 ['roll','Eyeball roller','A ball of pink spikes about as tall as your shoulder, with one bloodshot eye.',['Stops dead and stares while you face it','Turn your back and it shuts the eye and rolls at you','Its spikes hurt to touch']],
 ['sala','Giant salamander','Low and long: half again your height, nose to tail.',['Lies dead still on the mud, then hurries at you','Bites ahead of it; beside or behind it, whips its tail','Badly hurt, it flees into a pool to hide and mend; it comes back once']],
 ['ghoul','Ghoul','About your height. Drowned dead in a rotted shroud.',['Lies under the water; a bubble ring is the only sign','Rises round you, shuffles after you, lunges and grabs','Held, shake the stick hard to tear free']],
 ['larva','Larva','Ankle-high. A fat white grub.',['Sprayed from the head\'s mouth in a fan','Swims at you in a swarm and bites']],
 ['skull_chain','Skull chain head','Many times your height.',['Hunts you through the water if you leave it alone','Its tongue lashes out of its mouth; it sprays larvae as it weakens','A narrow doorway keeps it out']]];
BEST.splice(0,BEST.length,...BEST.filter(b=>!(b[0]in CUT_TO)));/* cut kinds have no page */
/* creatures that carry their own page (the creature hooks: bestiary:{after,name,blurb,notes}) go in after the kind they name */
for(const p of Object.values(PIECES))if(p.bestiary){const b=p.bestiary,i=BEST.findIndex(e=>e[0]===b.after);BEST.splice(i<0?BEST.length:i+1,0,[p.bug,b.name,b.blurb,b.notes])}
