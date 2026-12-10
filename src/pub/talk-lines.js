// ---- TALK: every line of dialogue, in one block. who = a key of TALK.who. tense:true = on this line the speaker may attack
// (odds: their temper minus Joryn's intimidation, ENC.attack). [PH] marks a placeholder line: the owner writes the final ones. No lore in placeholders.
const TALK={
  who:{joryn:{name:'JORYN',face:'joryn'},local:{name:'LOCAL',face:'local',temper:3,guard:.35}},// temper: how ready to fight; guard: how well they block his blow
  // mood: their face on the line (calm wary angry afraid pain plead sly; Joryn: calm hard hurt); tense: the line makes an attack likely
  pub:[
    {who:'local',mood:'calm',text:'[PH] THE LOCAL GREETS THE STRANGER.'},
    {who:'joryn',text:'[PH] A SHORT ANSWER.'},
    {who:'local',mood:'wary',text:'[PH] THE LOCAL ASKS WHO HE IS.',tense:true},
    {who:'joryn',mood:'hard',text:'[PH] HE DOES NOT SAY.'},
    {who:'local',mood:'sly',text:'[PH] THE LOCAL ASKS WHERE HE IS HEADED.'},
    {who:'joryn',text:'[PH] HE SAYS HE IS GOING OUT TO THE CASTLE NEARBY.'},
    {who:'local',mood:'wary',text:'[PH] THE LOCAL REACTS TO THAT.',tense:true},
    {who:'joryn',text:'[PH] HE ENDS THE CONVERSATION.'}],
  // after an exchange of blows, TALK picks up with one of these (by how things stand), then the rest of the conversation
  resume:{ok:[{who:'local',mood:'angry',text:'[PH] THE LOCAL, UNHURT, SNARLS AT HIM.',tense:true}],
    hurt:[{who:'local',mood:'pain',text:'[PH] THE LOCAL, HURT, CURSES HIM.',tense:true}],
    disarmed:[{who:'local',mood:'afraid',text:'[PH] THE LOCAL, UNARMED, KEEPS THEIR DISTANCE.'}],
    joryn:[{who:'local',mood:'sly',text:'[PH] THE LOCAL SEES HE IS HURT.',tense:true}]},
  threaten:{say:[{who:'joryn',mood:'hard',text:'[PH] HE THREATENS THE LOCAL.'}],
    beg:[{who:'local',mood:'plead',text:'[PH] THE LOCAL BEGS AND OFFERS HIM SOMETHING.'}],
    help:[{who:'local',mood:'afraid',text:'[PH] THE LOCAL, SCARED, TELLS HIM SOMETHING USEFUL.'}],
    defy:[{who:'local',mood:'angry',text:'[PH] THE LOCAL WILL NOT BE THREATENED.',tense:true}]},
  take:[{who:'local',mood:'afraid',text:'[PH] THE LOCAL HANDS IT OVER AND BACKS OFF.'}],
  spare:[{who:'local',mood:'afraid',text:'[PH] THE LOCAL BACKS AWAY.'}],
  leave:[{who:'joryn',mood:'hard',text:'[PH] HE GETS UP TO GO.'}],
  after:{kill:[{who:'joryn',mood:'hard',text:'[PH] AFTER HE KILLS THE LOCAL.'}],
    run:[{who:'local',mood:'afraid',text:'[PH] THE LOCAL BREAKS AND RUNS.'}],
    lose:[{who:'joryn',mood:'hurt',text:'[PH] HE WAKES. SOMETHING HAS BEEN TAKEN.'}]},
  taken:'[PH] ITEM',offer:'[PH] OFFERED ITEM',// what they take when he loses; what a beaten one hands over (no key items yet: placeholders, kept in the stats save)
  cards:{miss:'MISS',graze:'GRAZE',wound:'WOUND',fatal:'FATAL'},
  ui:{press:'PRESS ANY KEY',tap:'TAP',strike:'STRIKE',strikeKey:'X STRIKE',block:'BLOCK',blockKey:'Z BLOCK',skip:'SKIP',
    talk:'TALK',threaten:'THREATEN',leave:'LEAVE',take:'TAKE IT',spare:'LET THEM GO'}};

