# People of any time, anywhere

How Limner knows what somebody wore. `world/cultures/*.json` holds the evidence, one file per part of the world. `world/pieces.cjs` holds the words for garments, hair and pictures; `world/cloths.cjs` the cloth.
The engine can also cut everything in `research/nordic/vocabulary.json` (hats, coats, collars, shirts, dresses of 1450-2026) and weave every cloth in `lib/wardrobe-data.json` under `cloth`. Use those for European
and modern international dress anywhere. `node tools/check-world.cjs [file]` checks a file against all of them.
Branches that both changed files under `world/` are joined with `node tools/merge-world.cjs --merge BRANCH`: entry by entry and key by key, and only what both changed differently is asked (see its head).

## A file
    {"region":"west-africa", "sources":{"s1":{"title":"","holder":"museum, author or journal","date":"","url":""}}, "cultures":[ ... ]}

## A culture
    {"id":"yoruba", "name":"Yoruba lands", "places":["Ile-Ife","Oyo","Lagos","Ibadan"], "peoples":["Yoruba"], "countries":{"NG":0.25,"BJ":0.1},
     "at":[[7.6,4.6,250]], "like":["hausa"], "western":[[1880,0.02],[1950,0.25],[2020,0.6]], "periods":[...], "outfits":[...]}
- `places`: names a caller may write, in English and in the local Latin spelling: cities, provinces, old states and their usual spellings. Not the country.
- `countries`: ISO codes, with the share of that country's people this culture stands for (weights, need not add to 1).
  Where newcomers settled a land in historic times (the Americas, Australia, New Zealand, Siberia...), `world/settled.json` says what share of everybody there they were, year by year; the shares here then only divide the two sides among themselves. `mixed` in a rule: a town that both lived in from its beginning (Cape Town).
  At a bare point on the map (latitude and longitude, no name) the people with a small circle there goes before one whose circle is at least twice as wide, whatever its share. Whoever lives scattered among a larger people stands in `among` in that file and does not.
  Every other town is found by itself: names of peoples (`world/names.json`) and the places here go first, then `world/towns.json`, then the small towns of `world/cities.json` (`tools/build-cities.cjs` makes it anew).
- `at`: latitude, longitude, radius in km, for callers who give coordinates. Several circles may be given.
- `like`: which cultures to borrow from, nearest first, when a year or person finds nothing here.
- `plucks` (optional): peoples who pull out the hair of face and body, men and women: `{"p":[[year, share]...],"brows":[least, most],"sources":[...]}`. Brows become thin or go, a bare chest has no hair.
- `keeps_hair` (optional; for most peoples outside Europe `world/hair-worn.cjs` has it already, see `docs/HAIR.md`): peoples whose men seldom go bald and who are grey late: `{"grey":0.4,"temples":0.9,"sources":[...]}`, how much of the usual grey they have before sixty, and how far it keeps to the temples (0..1). `till` moves the sixty: up to what age it holds. That the hair of a people is black (`world/hair-worn.cjs`) stands all the same, whatever a rule of its own says about grey.
- `behind` (optional): where people in this dress are met, when nobody asked for a ground: `[{"for":["outfit ids"],"id":"landscape","land":"palms","p":0.75}]`. Only for oil, gouache, pastel and watercolour (or for those a rule names in `media`); else the ground follows the medium. More under "How they are shown".
- `seen` (optional): how they stand and sit in their records, see "How they are shown".
- `western`: year, share of people whose portrait would show plain international (European-type) dress of the day. The engine has that wardrobe already, 1450-2026: never describe an ordinary suit, blouse or T-shirt here.
  `westernF` (optional), the same for women, where they differed from men (a headscarf or a sari outlived the suit). Naming a faith does not switch it off after 1850, nor a trade after 1900.
- A small people inside a large one (Roma, Jews, Amish) must not swallow a town: give `at` the wide circle of the land they live in (400 km), true shares in `countries`, and in `places` only names that mean them alone.

## A period
    {"from":1500,"to":1897,"name":"Oyo empire","about":"One or two plain sentences.","media":[{"id":"relief","stone":"terracotta","w":2},{"id":"wash","w":1}],"sure":"fair","sources":["s1"]}
Periods cover the culture's time without gaps, from the first people we can say anything about until 2026. `media` are the kinds of picture that could have been made of a person there and then, or, where nobody made
portraits, the nearest local picture-making (carving, wall painting), and lastly a neutral later drawing. Years BC are negative numbers.

## An outfit
    {"id":"yo_f_iro","from":1930,"to":2026,"sex":"F","age":[16,95],"rank":["middling","elite"],"w":3,"occasion":"feast",
     "wear":[{"id":"chest_tunic","neck":"boat","sleeve":"wide","cloth":{"name":["strip-weave","african-lace"],"col":["#7a2f3b","#2c3f66"],"col2":"#c9a24a"}},
             {"id":"head_wrap","form":"fan","height_cm":[10,16],"stiff":0.8,"cloth":{"name":"strip-weave","col":"same"}},
             {"id":"neck_bead_collar","kind":"strings","p":0.5,"metal":{"name":"coral","col":"#b5492f"}}],
     "hair":[{"style":"h_threaded","w":1},{"style":"h_cornrows","w":2}],
     "evidence":"seen","sure":"good","sources":["s1","s4"],"note":"Blouse, wrapper and stiff head tie, the dress of feasts and studio portraits."}
- `sex` "F", "M" or "any". `age` [from,to]. `rank`: any of "common","middling","elite" (left out: all). `work` (optional): "official","soldier","clergy","scholar","sea","herder","hunter","farmer","craft","servant","performer".
  `faith` (optional): "muslim","christian","jewish","hindu","sikh","buddhist","jain". `people` (optional): one of the culture's `peoples`; with `also` (a list, may be empty: the other names of that people) nobody else of them gets this dress, whatever name was asked for. `married` (optional): true or false. `occasion`: "daily","best","feast","office".
  Feast dress is worn by one sitter in seven where anything else is known, so every culture needs a daily outfit for women, men and children in every period, the present included.
  `places` and `at` (optional), as in a culture: dress of one town, valley or island. Sitters from elsewhere do not get it, and those from there get it first.
- `from` and `to` are the years the evidence speaks for, not the years the people existed. Outside them the planner uses the nearest outfit by itself and says so. Dress carried back from later pictures is `inferred` and `thin`.
- `wear`: pieces from inner to outer, headwear last. In a measurement `[a,b]` of numbers means anywhere between, a list of words means one of them, `p` is the chance the piece is worn at all. `from` and `to` give a piece years of its own inside those of the outfit. Leave out what is usual.
  Pieces that carry the same word under `either` ("either":"weapon") are choices: exactly one of them is worn, `p` its weight beside the others. So a spear never comes with a club, and a feather keeps all the colours of one bird.
  A garment or a sleeve that no outfit had before: let `tools/hands.cjs` find out whether a hand comes out of it (`lib/hands-out.json`; `run` with the name of the piece and `again` renew that one alone). Until then the planner says that this dress may hide the hands.
  Each piece takes `cloth`, `trim` (bands, borders, embroidery), `lining`, `linen`, `metal`, `sash_cloth` (of a robe with a sash; else the sash is of the lining), each `{name, col, col2, col3, style}`; `col` is the colour of clean cloth in daylight as a hex, or "same" for the cloth of the first piece, or "as chest_wrap" for the cloth of that piece, which must stand earlier in the list (in `fur` and `feather`: for what the earlier piece of the same outfit has there).
  **What he holds** stands in the same list (`held_*`, `docs/held.md`): `{"id":"held_spear","head":"leaf","length_cm":[190,220],"way":"upright","p":0.5}`. `hand` is his own right or left, `way` a word the piece knows. The hand, the sleeve and the mantle follow by themselves, and a sitter who holds something is
  shown to where one sees it. In ordinary dress give a `p` well under 1 (people were mostly not shown with their tools), and never a sign of rank: an orb, a sceptre, a crozier or a standard belongs to dress of honour. No weapon under 14, no sword, dagger or pipe under 18; that needs no rule of yours.
- `bare`, `bareF` (optional): how usual a bare chest was with this very dress, more than 0 and up to 1 (1 always, .5 every other one): `bare` for men, `bareF` for women. Each only where a source says or shows it for these people and these years; `bareF` holds Apart from this, a grown man whose only garment is a `chest_robe_side` of `sheer-figured` muslin wears it on the skin, as in Mughal albums: say it by leaving the shift out.
  between `from` and `to` and not a year outside. A sitter is then drawn that way as often as the number says: men from 18, women from 21, nobody else ever (rule 4). With `bareF`, look twice at the years: what a traveller drew in 1770 says nothing of 1950.
- `worked` and `placed` on a `chest_` or `outer_` piece: embroidery that has its place, a whole set by name or a list of figures; cloths with figures and bands for borders: `docs/patterns.md`. A cloth always says its `col`: the workshops that draw flat know a garment by it.
- `shift` (optional): the colour of what shows under the dress where no `chest_` piece is worn, "#8b5a38" under a hide for example. Without it that is cream linen, which nobody wore under a skin cloak. A sitter in a cloth marked `added` gets the colour of that cloth.
  A piece of `wear` that nobody wore there, and that stands in the list only because somebody has to be covered, carries `"added":true` (only `chest_` and `outer_` pieces). It is left off when the chest is bare. Let it be a cloth of their own kind and time, not a white shirt. A cape, sash or ornament that really was worn does not carry it.
  Do not write in `note` that the drawing adds a cloth: the planner says so itself, for those it has covered. An outfit for grown people alone needs no piece on the body at all if the chest was bare with it.
- **`waist`**: what goes round waist and loins stands beside the outfits, in a list of the culture between `periods` and `outfits`, one rule a line, because one belt or loin cloth goes with many outfits. It is given only to sitters whose chest is bare; nobody else is seen below the hips without his clothes. The rules (`for`, `wear`, `note`, `sources`, `cover`, `laid`, `build`) and the pieces are in `docs/BODY.md`, "Dress round waist and loins". Everybody who wears no `chest_` piece needs one.
- `ochre` (optional): skin rubbed with ochre and fat, `{"col":"#662413","share":0.66,"shine":0.6}`: the colour of the paste, how much of it lies in the skin (0 to .9), how it gleams. Only where the paste is a daily thing of that dress (Himba women). Paint with a form, of every day or of a feast, is a design on the skin: `docs/BODY.md`.
- `hair`, `beard`: lists of choices with weights `w`. Hair colour, texture and grey come from the sitter. `"style":"covered"` when none shows. A choice may carry `sex`, `from`, `to`, `age`, `married:false` and `people:[...]` (a queue only 1645-1912, plaits only for girls, the crest only for the Pawnee; whoever is named gets only what is told of him, see `docs/HAIR.md`). Existing European styles may be named by the hair ids of the Nordic vocabulary. `"plucked":[least, most]` on a choice of hair: the hairline drawn back with tweezers, as ladies wore it in the fifteenth century (0 not at all, 1 to the crown).
- `media` on an outfit: written like that of a period, and used instead of it when no medium is asked for; only for an office that the usual pictures of the land cannot show.
- `evidence`: "seen" (you looked at a dated picture, garment or carving of it), "text" (a good description), "inferred" (from neighbours or later use). `sure`: "good", "fair", "thin".
- `note`: one plain sentence for the reader. Say what is not known.
- `earned` and `title` (optional, always together): dress of honour, rule 3. `title` is the short name of who wore it ("Jaguar warrior", "King of France"): requests and names find it by its words. `earned` says in one or two plain sentences what it meant and who had the right to it;
  it stands beside the picture, so it must be true on its own and end with a full stop. Such an outfit is for grown people (`age` from 18, for a ruler or a leader rather 25 or 30), its `id` is found nowhere else, and `from` and `to` are the years it was really worn: it is never lent to another year or to the neighbours.
  `note` begins with what is seen ("Leopard skin over the shoulders, a necklace of claws..."), then what the drawing leaves away. With `people`, only that people gets it.
      {"id":"pl_h_lakota","from":1840,"to":1935,"sex":"M","age":[35,80],"people":"Lakota","title":"Lakota war leader","earned":"Every eagle feather stood for a brave or generous deed ...","wear":[...],...}

## How they are shown
Two lists of a culture say how people of one kind were pictured: `seen` (how he stands or sits) and `behind` (what is behind him). One rule a line, read by `lib/seen.cjs`, checked by `tools/check-world.cjs`. `for` names outfits (`"zu_h_*"` all that begin so, left out: everybody), `from` and `to` are years.

    "seen":[
     {"for":["zu_h_king*"],"turn":[4,28],"things":["throne"],"seat":{"make":"block"},"cut":{"half":8,"bust":2}}
    ],
    "behind":[
     {"for":["zu_h_*"],"id":"landscape","land":"downs","homes":"dome","fence":"poles"}
    ],

- **Whoever has a title** needs no rule to be seen well: he turns 4 to 34 degrees from the front, never stands from the side by chance, holds still, has the light in his face, is shown to the waist in seven of ten and has a quiet wall that is lighter than a European painter's dark ground, never a painted oval. A headdress that is known by its outline from the front (a disc or fan of feathers, a beast's jaws, a striped cloth) turns no further than it can: `WIDE` in `lib/seen.cjs`.
- `turn` [from, to] in degrees of the head from the front, `front` the share of those who face us (0 to 1), `profile` the share seen from the side, `side` `right` or `left` when what he wears belongs to one side and must be seen: the shoulder that is turned to us (each name of `for` has its own place in that chance, so that neighbours in a list do not all turn away for one seed); `body` [from, to] degrees of the shoulders beside the head; `still` 0 to 1 how much head and shoulders lean and nod (1 as everybody).
- `cut` a cut or shares `{"half":7,"bust":3}`; `size` [from, to] the head's share of the picture's height, where the records show him smaller than painters did their neighbours; `hands` the same as `cut`; `free: true` lets the hands come out from under a cope, a cape or a mantle, which is then thrown back over the elbows and drawn over the lap; `sits: true` says that he may be shown to the knees though his dress is not one of those we know how to seat; `things` what stands round him (`chair`, `armchair`, `throne`, `table`; `none`: nothing, where nobody had such furniture), `seat` which throne: `{"make":"dragon","panels":3,"col":"#b0842f","cloth":"#263a6a","high":92,"wide":120,"arms":false}`, in cm (`engine/seat-thrones.js` lists the makes; `figure` `lily` or `flower` on the velvet of a gilt one; `"across":"sword"` lays a sword in its scabbard over his knees, for hands `across`). `face: true` puts the light in his face.
- `near` [from, to] how near a workshop that is no easel painting (fresco, tempera) comes to him: .92 to .98 is usual, .6 to .66 shows him to the hips, where his cape or his robe is what one knows him by.
- `flat` [from, to] degrees for workshops that are no easel painting, `by` what one of them does for him, in the words of its own options (`docs/media`): `{"silk_portrait":{"pose":"front","throne":"red"}}`; of a list one is picked: `{"court_miniature":{"pose":["stand","stand","terrace"]}}`. What the request says under `medium` goes before it.
- `behind`: `id` a ground of `engine/ground.js`, for `landscape` a `land` and `homes`, `fence`, `storm`; for `wall` a `make`; for `studio` a painted `cloth`; `before` a list of what hangs or stands between the ground and him (curtains: `swag`, `drapes`, `scallops`, `pole_cloth`, with the colours `cloth`, `lining` and `trim`); `col`, `col2`; `p` how often (what is left goes to the quiet wall, or to the medium). `engine/ground-places.js` lists them all.
- Where a rule says nothing the picture stays as it was. Who asks in the request (`pose`, `cut`, `hands`, `things`, `seat`, `background`, `medium`) is always obeyed.

## Dress that many lands shared
`world/cultures/europe-best.json` has no cultures but a list `shared`: the best dress of the towns and courts of Europe and of those who followed their fashions, 1450 to 1914. Each outfit is written as above and says in `for`
which cultures wore it: their ids, or `"@wide"` for a whole circle of them that stands once in `circles`. `lib/world.cjs` lends it to them, with its own sources.

## Who could pay for the picture
A portrait in oil, on ivory, in pastel or on silk was paid for by the sitter, who put on his best. If a request names no rank and no calling, `means()` in `lib/world.cjs` draws the rank from shares that belong to the technique and the
time (oil before 1850: one in ten common, four middling, five great; after 1850 painters chose their own models, and the shares move back towards everybody). Then dress for `best` goes before dress for every day, soldiers, priests and
servants together stay at one in six, and great sitters get the silks among the cloths of a piece and more of its jewels. These shares are this library's own judgement after the sitters in `docs/references`; change them there.

## First and last year of everything, and what nobody went without
`world/when.cjs` is one table for the whole library, read by `lib/when.cjs`, which `plan()` asks last of all: whatever an outfit says, nothing leaves the planner outside it.
- **Limits**: `hair`, `beard` and `pieces` give every style its first and last year, by circle: `EU` (the Latin west, settlers overseas, and anybody anywhere in town dress of the European kind), `PL` (Poland to Croatia, where men kept the
  moustache), `JEW`, `NORTH` (old countryside of the north), `W` (everybody else). Outside them the style is refused and `steps` gives one of the time: hair of men, women and children of town and country and the beards of men, Europe 1100 to 1915,
  by quarters of a century after 1500. A style that is not named is a plain shape and has no years.
- **Compulsory**: `must` on a step (the periwig, the wig, the queue: townsmen and men of rank, 1665 to 1792) and the list `must` for the rest of the world: place, years, sex, ages, and `head` (the headgear of the dress is never left off, however small its
  `p`), `hair`, `beard`, `sash`. Each has the sentence that says it, `sure`, and its sources; where these are thin the plainest known thing was taken and the line says so.
- **Which dress**: dress of these very years goes before dress that is only near. In Europe after 1450 near means 24 years, after 1700 fourteen, after 1900 twelve; when a land has nothing within that, the sitter gets the plain town dress of the year instead,
  and outside the north only sets that were new then. A picture that belongs to a tradition (codex, painted hide, court miniature, scroll) shows its own people in their own dress; nobody wears mail or a helmet in a mummy portrait, a fresco or a panel
  unless a soldier was asked for.
`test/when.test.cjs` plans more than seven thousand sitters and finds nothing outside. A new style belongs in the table on the day it is made.

## Who wore it
`world/persons.json`, read by `lib/persons.cjs`, says what kind of person the pictures and written records show in a dress: an outfit alone would put a lad of twenty or a thin stranger into it. One line for one or more of them:
    {"for":["zulu/zu_h_king*"],"reigns":[[1840,1872,1798]],"weight":[0.88,1.05],"shapes":{"skin/shine":0.35},"beard":[{"style":"beard_none","w":1}],"note":"...","sources":[...]}
- `for`: `culture/outfit`, the beginning of one with a star, or a culture alone (everybody of it). `from` and `to`: only in these years. Where several fit, the more exact line goes first, thing by thing.
- `reigns` [[from, to, year of birth]...]: the sitter is as old as the holder of the office was; `ages` [[from, to, youngest, oldest]...]. Only when nobody asked for an age, and never under 18; a fourth number in `reigns` lets a king who was painted in state as a child be as young as he was. `seat`: the town he lived in, for whoever asks without one.
- `weight`, `muscle` [least, most] are the build itself; `heavier`, `stronger` move the build of a whole people beside the mean of all. Who is heavy gets full cheeks, a second chin and a thick neck by himself. `shapes`: any slider of `world/shapes.cjs`, by how much it moves from where the genes leave it.
- `beard` goes before the beard of the outfit; `keeps` is `keeps_hair` for one dress (kings whose hair was dyed); `tan` moves the skin, + is darker, 1 is 13 steps of L*, `gold` its yellow against its red. A bare chin is `beard_none` alone: `test/faces.test.cjs` counts a hundred men of each.
- `within` {slider: [least, most]}: limits for the whole of a people, after everything else (null: open on that side), so that nobody of sixty is the one narrow, pale stranger; the way between the limits stays his own. `skin` [palest, darkest] does the same for the gene of the skin, as it stands in the genes of the plan (0.5 is about L* 60 in a room, 1 is 51, 2 is 40, 3 is 30): whoever falls outside is folded back in, not cut off at the edge. `aged` [youngest, oldest]: the line is only for sitters of these years. Whoever asks for genes gets them.
- `makeup` (the second list): who was painted, how, and how many of a hundred: `set` holds sliders `makeup/...`, `brows` words of `spec.brows`. Only from 18, and never where the request says something about it. `"west"` in `for` means the town dress of the European kind, `any/outfit` that outfit whatever the culture.
What a request says (age, `look`) always goes before all of this. Nobody here is a portrait: the sitter gets the age and the build of the office and a face of his own.
**`pictures`** in an outfit (optional): the only ways of painting this sitter was shown in, by id of the medium (`"pictures":["silk_portrait"]` for an emperor whom only the painters of his court painted). It narrows the `media` of the period; where none of them is left, the whole list holds. **`same`** in an outfit with `earned`: `"same":"france/fr_h_king"` takes everything not written here from that one, for a second house that wore the same. **`w`** of an outfit may be a ramp over the years like `western`: `[[1840,2],[1860,1]]`. **`westernK`** is `western` for children. **`rare`** (0..1) times the weight unless the request asks for that occasion, for the costume of one feast a year. **Town and country**: `world/country-dress.json` lists, for each culture, the dress of farmers, herders and villagers; within 18 km of any town of half a million (`world/towns.json`) it weighs hardly anything (`left`) from the year when a third of the land wore town dress (`western`; `since` names the year where the towns kept a dress of their own). It stays for whoever asks for a farmer, a feast or the dress of the place. A new country outfit goes into that list, or into **`notAt`** `[[latitude, longitude, km, from year]]` when it left one town only. A ruler asked for where nobody of that title sat (an emperor in Berlin in 1628) gives whoever did rule there, and the note says so. From 1960 on nobody wears a coat, a scarf or a second shirt in plain town dress where the coldest month is above twenty degrees (`warmth` in `lib/wardrobe.cjs`).
Town dress is mended in `research/nordic/amend.json` (a set begins or ends in other years, new sets after the pattern of one that is there, each with its reason); `node research/nordic/build-wardrobe.cjs` then writes `lib/wardrobe-data.json` anew.

## A town that changed hands
`"since":{"Constantinople":1453}` in a culture: that town is theirs only from that year on.

## Names of peoples
`world/names.json` holds what people are called, by themselves, by their neighbours and in old books: Vikings, Huns, Samurai, Lapps, Red Indians. `lib/places.cjs` reads it (`asked`, `who`, `like`), for `people` and for `place` alike.
    {"n":["Vikings","Viking","Viking Age"], "to":["norse"], "from":793, "to_year":1066}
    {"n":["Lapps","Lapp"], "own":"Sámi", "to":["sapmi-medieval","sapmi"], "say":"“Lapp” is an old word that many find hurtful; the people call themselves Sámi."}
    {"each":["Kvens|Kven","Vepsians|Veps"], "beside":["finland"]}
- The head of the file says what each word means. `n` is one people and its spellings, `each` a row of different peoples with the same answer: never put two peoples into one `n`, the first name is the one that is shown.
- A culture's own `peoples` need no entry. An entry without `to` leads to every culture that lists one of its names, and so does one with `beside`, as soon as there is such a culture: whoever adds a culture only writes its `peoples`.
- "Hallstatt culture" and "Corded Ware people" are also found as Hallstatt and Corded Ware: write the longer name only.
- What a name says about the sitter (`ask`: Samurai, a man, a soldier) fills in only what the request leaves open. A people of the past gets the middle of its time where no year is given, and the nearest date where the year does not fit; the notes say so.
- A name can mean dress of honour: then `wear` holds the ids of those outfits (`{"n":["Winged hussars"],"to":["poland"],...,"wear":["eua_h_hussar"]}`). King, queen, emperor, chief, leader, bishop and their like need no entry: "Zulu king", "Queen of France", "Lakota chief" find them by the `title`.
- A name that cultures have themselves leads where it always did in the years they lived, unless the entry says `over`. A town of the same name comes first where the name is marked `~`.
- Old words are understood and answered with the people's own name. Words that are nothing but insults are left out. Who wants no contact is `alone`: the answer says so, and nobody is drawn.
- `test/names.test.cjs` checks all of it.

## Rules
1. Everyday and ordinary people first, then the well-off, then office and court. Women, men, children and the old, equally. Kings, queens and war leaders never come by chance: only when asked for (rule 3).
2. No clichés: not a feather bonnet for every Native American, not a geisha for every Japanese woman. The commonest dress carries the most weight.
3. Dress that was earned or that went with an office (a war bonnet, a jaguar suit, a crown, a mitre) carries `earned`, and nobody gets it by chance. It comes only when asked for: by a name that means it ("Jaguar warrior", "Pharaoh", "Zulu king", "Lakota war leader"), by `honours` in the request,
   or by the choice "Dress of honour" in the editor. It goes only to the kind of person who wore it, of the right sex, age, years and people; anybody else gets ordinary dress and a sentence that says why. What it meant is always shown with it.
   This holds for the pictures too: a workshop never adds a sign of rank or office that the dress does not have (a square on the breast, two swords, a court cap, feathers, the headdress of a courtesan), however often its tradition painted such people.
   It shows a type of person, never a named one: a king of Benin of about 1700, not a certain oba. The insignia of states long gone are history like any other, but they too come only on request, so that ordinary people stay the rule.
   Always left out, whoever asks: what a people asks strangers not to show or see (Katsina and other masks, False Faces, the Sun Dance and other ceremonies, initiation dress, what is secret to men or to women, sandpainting, Aboriginal ceremonial designs, medicine bundles, priestly regalia of living closed religions).
   Paint, tattoos, scars and other marks on the skin, and what goes through lips, noses and ears, are drawn, by default, on whoever would have worn them then: `docs/BODY.md`, data in `world/body/`. Marks that tell one person's own descent or deeds (moko, crests, honours) keep their structure and places, but the parts are put together anew, never copied, and the note says so.
   An outfit may name the designs that belong to it: `"art": ["kayapo_men"]`, or `[]` for none. The period's `about` says in a few words what is left out and what is drawn only when asked for.
4. Nobody is shown undressed. The engine puts a plain shift on everybody, and below the waist everybody is covered. The one thing that may be bare is the trunk of a grown person down to the belt, and the legs of who wears a short piece, where people really dressed so: say it with `bare` and `bareF`, from a source, and give the cloth, cape or ornaments they wore with it, and in `waist` what they wore round the loins. Nobody is ever drawn without that piece, however the picture is cut; without a rule the engine wraps him in a plain cloth.
   A woman (21 or older) only in the very dress of an outfit with `bareF`, never by request. Everybody under 18, and every woman under 21, is always covered; under 18 to the throat, in every technique, even where the pictures of that place show an open collar or sheer linen. The drawing is neutral and upright, as in a book about dress: nothing sheer, nothing suggestive. Where a living people asks that such pictures are not shown, leave the words out.
5. Use the names people use for themselves. A colonial term may stand in `places` or a source's title only.
6. Every outfit has at least one source you really opened. Never invent a source, a museum number or a URL. Where there is none, use `inferred` and `thin`, and cite what it was inferred from.
