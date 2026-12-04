#!/usr/bin/env python3
"""UserPromptSubmit hook: when a prompt asks for a new or changed object/creature, tell Claude to load the new-piece skill."""
import json, re, sys

try:
    prompt = json.load(sys.stdin).get("prompt", "")
except Exception:
    sys.exit(0)
p = prompt.lower()
verb = re.search(r"\b(add|make|create|build|draw|design|redesign|redraw|new|place|put|give|turn)\b", p)
noun = re.search(r"\b(objects?|props?|furniture|decorations?|decor|ornaments?|statues?|tables?|chairs?|benches?|chests?|crates?|barrels?|"
                 r"shelf|shelves|beds?|rugs?|tapestr(y|ies)|banners?|candles?|chandeliers?|torch(es)?|braziers?|windows?|pillars?|columns?|"
                 r"creatures?|monsters?|enemy|enemies|foes?|bosses|boss|beasts?|critters?|insects?|bugs?|beetles?|spiders?|mites?|"
                 r"moths?|worms?|grubs?|ticks?|wasps?|locusts?|centipedes?|millipedes?|slugs?|queens?|survivors?|sprites?)\b", p)
if verb and noun:
    print(json.dumps({"hookSpecificOutput": {"hookEventName": "UserPromptSubmit", "additionalContext":
        "This request may create or change an object or creature. If it does, load the `new-piece` skill (Skill tool) "
        "before designing or drawing anything, and follow it: read the design bible's rules for this kind of piece, "
        "match the existing art, and pass the level style checklist before showing it. If it doesn't, ignore this."}}))
