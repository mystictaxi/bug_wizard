# Objects sheet

Builds `docs/objects-sheet.png`: every column, piece of furniture, structure, remains, pickup and table item, named, like the bestiary sheet.

    node tools/objects-sheet/cap.js     # finds one of each in generated levels and crops it in place (player hidden, bugs cleared)
    node tools/objects-sheet/items.js   # table items, drawn alone on a tabletop
    node tools/objects-sheet/sheet.js   # lays it all out

Add an object by adding a line to the `E` list in `cap.js`. `cap/` is scratch output.
