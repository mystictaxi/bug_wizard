// A level file (levels/*.json, format in levels/README.md) as the builder reads it.
// The file is the editor's format: regions as objects, each with its own floor; ground patches painted over them.
// The builder still works on room tuples: [id,name,kind,grade,role,wing,rot,rects,floor].
function levelIn(J){J.rooms=J.regions.map(r=>[r.id,r.name,r.kind,r.grade,r.role,r.wing,r.rot,r.rects,r.floor||null]);J.ground=J.ground||[];return J}
