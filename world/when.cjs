/* When and where: the years of every head of hair, beard, cap and sleeve this library can draw, and what nobody of a place, a time, a sex and a rank went without.
   Data only; lib/when.cjs reads it and corrects a planned sitter by it, test/when.test.cjs plans thousands and finds nothing outside.

   Two tables. LIMITS: a style and its years, by circle: outside them it is refused. STEPS and MUST: what was usual (STEPS, Europe, by quarters of a century after 1500) and what was compulsory (MUST, everywhere).
   Years are when the thing was worn by enough people to be likely on a sitter, not its first and last trace: a beginning is set some years late rather than early.
   sure: 'good' known from dated pictures or written rules; 'fair' the usual reading of the pictures; 'thin' this library's own judgement, and then the plainest thing that is known was chosen.
   src: numbers in `sources`; every page named there was opened and read for it (26 December 2026). Where a line has none, the years are after the dated portraits listed in docs/references and the critics' reading of them (docs/compared). */
const E=1e9
exports.sources=[
 {title:'Beard (history: Rome, Middle Ages, Renaissance to present day)',holder:'Wikipedia',date:'',url:'https://en.wikipedia.org/wiki/Beard'},//0
 {title:'Roman hairstyles',holder:'Wikipedia',date:'',url:'https://en.wikipedia.org/wiki/Roman_hairstyles'},//1
 {title:'The Wigmaker in Eighteenth-Century Williamsburg',holder:'Colonial Williamsburg, at Project Gutenberg',date:'1959',url:'https://www.gutenberg.org/ebooks/58384'},//2
 {title:'1600–1650 in Western fashion',holder:'Wikipedia',date:'',url:'https://en.wikipedia.org/wiki/1600%E2%80%931650_in_Western_fashion'},//3
 {title:'1650–1700 in Western fashion',holder:'Wikipedia',date:'',url:'https://en.wikipedia.org/wiki/1650%E2%80%931700_in_Western_fashion'},//4
 {title:'1700–1750 in Western fashion',holder:'Wikipedia',date:'',url:'https://en.wikipedia.org/wiki/1700%E2%80%931750_in_Western_fashion'},//5
 {title:'1750–1775 in Western fashion',holder:'Wikipedia',date:'',url:'https://en.wikipedia.org/wiki/1750%E2%80%931775_in_Western_fashion'},//6
 {title:'1775–1795 in Western fashion',holder:'Wikipedia',date:'',url:'https://en.wikipedia.org/wiki/1775%E2%80%931795_in_Western_fashion'},//7
 {title:'1830s in Western fashion',holder:'Wikipedia',date:'',url:'https://en.wikipedia.org/wiki/1830s_in_Western_fashion'},//8
 {title:'Leg-of-mutton sleeves (gigot)',holder:'Fashion History Timeline, Fashion Institute of Technology',date:'',url:'https://fashionhistory.fitnyc.edu/leg-of-mutton-sleeves/'},//9
 {title:'1860s in Western fashion',holder:'Wikipedia',date:'',url:'https://en.wikipedia.org/wiki/1860s_in_Western_fashion'},//10
 {title:'1890s in Western fashion',holder:'Wikipedia',date:'',url:'https://en.wikipedia.org/wiki/1890s_in_Western_fashion'},//11
 {title:'Eboshi (Japanese traditional formal headwear)',holder:'Japanese Wiki Corpus, after the Japanese Wikipedia',date:'',url:'https://japanese-wiki-corpus.github.io/culture/Eboshi%20(Japanese%20traditional%20formal%20headwear).html'},//12
 {title:'Chonmage',holder:'Wikipedia',date:'',url:'https://en.wikipedia.org/wiki/Chonmage'},//13
 {title:'Hairstyles of Japanese women',holder:'Wikipedia',date:'',url:'https://en.wikipedia.org/wiki/Hairstyles_of_Japanese_women'},//14
 {title:'Obi (sash): widths from Heian to Edo',holder:'Wikipedia',date:'',url:'https://en.wikipedia.org/wiki/Obi_(sash)'},//15
 {title:'Futou',holder:'Wikipedia',date:'',url:'https://en.wikipedia.org/wiki/Futou'},//16
 {title:'Wangjin',holder:'Wikipedia',date:'',url:'https://en.wikipedia.org/wiki/Wangjin'},//17
]
/* ---- who goes by which years ---- */
/* EU: the towns and countryside of the Latin west and whoever dressed like them, settlers overseas too. In lib/when.cjs a sitter in plain town dress of the European kind counts as EU wherever he lived.
   PL: Poland to Croatia, where men kept the moustache through the shaven eighteenth century. JEW: Jews of Europe, who kept the beard. NORTH: old countryside of the north, where some things stayed longer. */
exports.circles={
 EU:'sweden smaland norway faroes czech slovak italy italy-south sardinia malta castile galicia-asturias basque catalonia-valencia portugal france brittany provence alsace-blackforest bavaria-austria germany sorbs frisians switzerland holland zeeland-zuiderzee flanders england wales scotland-highlands scotland-lowlands ireland denmark iceland finland usa canada australia-nz boers quakers-plain southern-settlers france-medieval england-medieval germany-medieval low-countries-medieval italy-medieval christian-iberia-medieval scotland-medieval ireland-medieval wales-medieval nordic-medieval latvia-estonia cape-verde mascarene'.split(' '),
 PL:'poland lithuania hungary croatia hungary-medieval west-slavs-medieval romania'.split(' '),
 JEW:'ashkenazi ashkenazi-west sephardi-west ashkenaz-medieval sefarad-medieval sephardi-balkans hasidic'.split(' '),
 HAN:'china-north china-jiangnan china-yangzi cantonese hongkong-macau hokkien hakka taiwan-han she'.split(' '),
 NORTH:'sweden smaland norway faroes iceland finland denmark'.split(' '),
}
/* ---- LIMITS ---- [first year, last year] pairs. EU: in Europe; W: everybody else (0 = nobody). A style that is not named here is a plain shape (hair tied in a knot, two plaits, cropped, shaved) and has no years. */
exports.hair={
 // men
 bowl:{EU:[[1000,1100],[1360,1466],[1500,1550]],PL:[[1000,1640]],W:[[-E,E]],say:'the bowl cut'},
 h_bowl:{EU:[[1000,1100],[1360,1466],[1500,1550]],PL:[[1000,1900]],W:[[-E,E]],to:14,say:'hair cut straight round'},// children apart: see `to`: the age up to which it is free
 pageboy:{EU:[[1000,1550]],W:[[900,1560]],say:'the pageboy'},
 reformation:{EU:[[500,1666]],W:[[1400,1720]]/* out there a plain short crop */},
 long1650:{EU:[[1000,1545],[1590,1732]],work:{clergy:[[1590,1791]]}/* bishops who wore no wig: Colbert de Croissy, engraved 1727 */,W:[[1540,1740]],say:'long loose hair of men'},
 country:{EU:[[1600,1890]],W:[[1600,1930]]},countryback:{EU:[[1640,1870]],W:[[1600,1930]]},
 plaited:{EU:0,NORTH:[[1450,1855]],W:0},
 fullwig:{EU:[[1660,1750]],W:[[1665,1748]],src:[2,4],sure:'good',say:'the full-bottomed wig'},
 bobwig:{EU:[[1698,1818]],W:[[1700,1815]],src:[2],sure:'good',say:'the bob wig'},
 longwig:{EU:[[1735,1800]],W:0},
 queue:{EU:[[1722,1812]],W:[[1725,1812]],src:[5,7],sure:'good',say:'side rolls and a queue'},
 tied:{EU:[[1695,1818]],W:[[1700,1818]],src:[5],sure:'good',say:'hair tied in the nape'},
 brutus:{EU:[[-E,600],[1000,1400],[1500,1666],[1790,1862]],W:[[-E,E]],say:'the Brutus crop'},
 locks1830:{EU:[[1400,1545],[1808,1858]],W:[[1810,1870]]},side1860:{EU:[[1828,1898]],W:[[1835,1935]]},centre1860:{EU:[[1836,1896]],W:[[1840,1910]]},back1870:{EU:[[1852,1932]],W:[[1855,1945]]},
 centre1900:{EU:[[1884,1934]],W:[[1884,1940]]},side1900:{EU:[[1876,1962]],W:[[1878,E]]},back1930:{EU:[[1914,1992]],W:[[1914,E]]},slick1930:{EU:[[1914,1962]],W:[[1914,1975]]},side1950:{EU:[[1938,1985]],W:[[1938,E]]},
 fringe1966:{EU:[[1960,2000]],W:[[1960,E]]},top1965:{EU:[[1955,2000]],W:[[1955,E]]},long1975:{EU:[[1965,1988]],W:[[1966,1992]]},eighties:{EU:[[1976,2000]],W:[[1978,2002]]},curtains:{EU:[[1984,2012]],W:[[1986,2012]]},
 crop1995:{EU:[[1985,E]],W:[[1986,E]]},textured:{EU:[[1994,E]],W:[[1996,E]]},short2010:{EU:[[1976,E]],W:[[1980,E]]},undercut:{EU:[[2005,E]],W:[[2008,E]]},long2015:{EU:[[1998,E]],W:[[2000,E]]},buzz:{EU:[[-E,1300],[1985,E]],W:[[-E,E]]},
 cropped:{EU:[[-E,1300],[1838,E]],W:[[-E,E]]},
 // boys
 boybowl:{EU:[[-E,1932]],W:[[-E,E]]},boylong:{EU:[[1640,1830]],W:[[1700,1830]]},boytousled:{EU:[[1786,1930]],W:[[1790,1935]]},boyside:{EU:[[1832,2000]],W:[[1836,E]]},
 // women
 'w-1650':{EU:[[1622,1696]],W:[[1630,1700]],src:[4],sure:'good',say:'curls beside the cheeks'},
 'w-1700':{EU:[[1683,1716]],W:[[1685,1716]],src:[4],sure:'good',say:'the high front of the fontange years'},
 'w-1750':{EU:[[1712,1774]],W:[[1714,1782]],src:[5,6],sure:'good'},'w-1780':{EU:[[1764,1792]],W:[[1766,1790]],src:[6,7],sure:'good',say:'the high dressed hair of the 1770s'},
 'w-hedgehog':{EU:[[1780,1802]],W:[[1782,1802]],src:[7],sure:'good'},'w-empire':{EU:[[1792,1828]],W:[[1795,1830]]},'w-1830':{EU:[[1820,1842]],W:[[1822,1845]],src:[8],sure:'good'},
 'w-1850':{EU:[[1834,1870]],W:[[1836,1905]],src:[10],sure:'good'},'w-1870':{EU:[[1860,1890]],W:[[1862,1900]]},'w-1890':{EU:[[1876,1904]],W:[[1880,1908]],src:[11],sure:'good'},
 'w-pompadour':{EU:[[1550,1642],[1892,1920]],W:[[1893,1930]],src:[11],sure:'good'},'w-1915':{EU:[[1906,1945]],W:[[1908,1950]]},'w-1920':{EU:[[1918,1938]],W:[[1918,1945]]},'w-1930':{EU:[[1926,1950]],W:[[1926,1955]]},'w-1940':{EU:[[1935,1960]],W:[[1935,1965]]},
 'w-1950':{EU:[[1938,1990]],W:[[1940,E]]},'w-1960':{EU:[[1955,1976]],W:[[1956,1985]]},'w-feathered':{EU:[[1970,2005]],W:[[1970,E]]},'w-1985':{EU:[[1976,2002]],W:[[1978,2005]]},'w-grey-perm':{EU:[[1945,2004]],W:[[1948,E]]},'w-short-grey':{EU:[[1966,E]],W:[[1968,E]]},
 'w-crown-plait':{EU:[[-E,1560],[1836,1950]],NORTH:[[-E,E]],PL:[[-E,E]],W:[[-E,E]],say:'a crown of plaits'},'w-pixie':{EU:[[1950,E]],W:[[1953,E]]},'w-bob':{EU:[[1962,E]],W:[[1962,E]]},'w-bun':{EU:[[1950,E]],W:[[1960,E]]},'w-ponytail':{EU:[[1946,E]],W:[[1950,E]]},
 // of the wide world, on people of Europe: a man's long hair parted in the middle is a fashion of the Middle Ages and of the 1970s, not of 1620
 h_long:{EU:[[-E,1590],[1965,E]],office:[[1600,1660],[1716,1727]]/* kings of France painted in state with their own long hair: Louis XIII, Louis XIV before his wig, Louis XV as a boy */,PL:[[-E,1500],[1965,E]],W:[[-E,E]],sex:'M',say:'long hair parted in the middle'},
 // hairdos made after dated records of one time (hair-worn.cjs, docs/HAIR.md)
 h_jaw_roll:{EU:[[1150,1420]],W:[[1100,1450]],say:'hair rolled outward at the jaw'},h_ribbon_ring:{EU:[[1280,1430]],W:[[1280,1450]]},h_two_rolls:{EU:[[1180,1420]],W:[[-E,E]],say:'two rolls of hair before the ears'},h_florence:{EU:[[1430,1505]],W:0},h_ring:{EU:[[500,1970]],W:[[-E,E]],say:'the ring of hair of the tonsure'},
 h_loose_curls:{EU:[[1655,1735],[1786,1812]],W:[[1660,1740],[1788,1815]],say:'the curled wig, and loose curls of the 1790s'},h_drawn_curls:{EU:[[1732,1795]],W:[[1735,1795]]},h_low_1740:{EU:[[1726,1762]],W:[[1728,1765]]},h_cushion:{EU:[[1774,1791]],W:[[1775,1792]]},
 h_bob_1925:{EU:[[1919,1935]],W:[[1920,1940]]},h_teased_cap:{EU:[[1957,1973]],W:[[1958,1978]]},h_spiked:{EU:[[1976,1995]],W:[[1977,1998]]},
}
exports.beard={
 none:{},
 small1660:{EU:[[1618,1700]],PL:[[1600,1800]],W:[[1500,E]],src:[3,4],sure:'good',say:'the thin moustache of about 1660'},
 vandyke:{EU:[[1570,1668]],PL:[[1570,1680]],W:[[1560,1700],[1850,E]],src:[3],sure:'good',say:'the Van Dyke beard'},
 pointed:{EU:[[1540,1662]],PL:[[1540,1690]],W:[[-E,E]]},spade:{EU:[[500,1100],[1500,1664]],PL:[[1400,1690]],W:[[-E,E]]},
 full:{EU:[[-E,1650],[1838,E]],PL:[[-E,1700],[1840,E]],JEW:[[-E,E]],W:[[-E,E]],src:[0],sure:'good',say:'the full beard'},
 patriarch:{EU:[[-E,1668],[1852,1940]],PL:[[-E,1740],[1845,1940]],JEW:[[-E,E]],W:[[-E,E]],src:[0],sure:'good',say:'the long beard'},
 trimmed:{EU:[[-E,1650],[1842,E]],PL:[[-E,1700],[1840,E]],JEW:[[-E,E]],W:[[-E,E]]},
 moustache:{EU:[[1816,E]],PL:[[-E,E]],W:[[-E,E]],work:{soldier:[[1690,E]]},src:[0],sure:'good',say:'a moustache alone'},
 whiskers:{EU:[[1792,1892]],PL:[[1798,1895]],W:[[1805,1920]],say:'side whiskers'},
 wreath:{EU:[[1826,1896]],NORTH:[[1828,1922]],W:[[1830,1920]],say:'the beard under the chin'},chinstrap:{EU:[[1822,1880]],NORTH:[[1825,1915]],W:[[1825,1915]]},
 chops:{EU:[[1836,1902]],W:[[1840,1910]]},burnsides:{EU:[[1850,1906]],W:[[1852,1910]]},
 walrus:{EU:[[1862,1934]],W:[[1865,E]]},handlebar:{EU:[[1864,1930]],W:[[1868,E]]},goatee:{EU:[[1836,1874],[1882,E]],W:[[1840,E]]},
 pencil:{EU:[[1920,1958]],W:[[1920,1975]]},toothbrush:{EU:[[1905,1946]],W:[[1908,1950]]},moustache1975:{EU:[[1964,2004]],W:[[1966,E]]},chevron:{EU:[[1862,E]],W:[[1862,E]]},stubble:{EU:[[1980,E]],W:[[1982,E]]},short:{EU:[[-E,1650],[1975,E]],W:[[-E,E]]},
 b_grooved:{EU:[[-E,1450]],W:[[-E,E]],say:'the beard laid in waved locks'},b_curled_rows:{EU:0,W:[[-3000,-300]],say:'the beard in rows of curls'},b_thin_long:{EU:0,PL:0,W:[[-E,E]]},
}
/* Pieces that have years of their own whatever outfit they came with, in Europe unless `where` says otherwise: [years], `opt` and `is` (one value of one option) or `over` (a number above it); sex, ages: only for them.
   then: 'drop', or options that are set instead ({id:...} makes another piece of it). Nobody is asked to go without a collar: lib/when.cjs puts a plain linen band where a neck piece went. */
exports.pieces=[
 {id:'outer_long_gown',opt:'facing_cm',over:2.6,years:[[1494,E]],then:{facing_cm:2.4},say:'the broad fur facing of the sixteenth century: before 1495 the fur was a narrow edge'},
 {id:'chest_gown',opt:'neck',is:'off_shoulder',years:[[1625,1706],[1822,E]],then:{neck:'round'},say:'the neckline below the shoulders: between about 1705 and 1822 the gown is cut low but lies on the shoulder'},
 {id:'chest_gown',opt:'sleeve',is:'gigot',years:[[1824,1838]],then:{sleeve:'fitted'},src:[8,9],sure:'good',say:'the leg-of-mutton sleeve'},
 {id:'chest_gown',opt:'front',is:'open_robe',years:[[1672,1796]],then:{front:'closed'}},{id:'chest_gown',opt:'front',is:'stomacher',years:[[1680,1786]],then:{front:'closed'}},{id:'chest_gown',opt:'front',is:'gathered',years:[[1780,1866]],then:{front:'closed'}},
 // the great shoulder of 1893 to 1897, and the small one before and after
 {id:'chest_dress_bodice',opt:'puff_cm',over:3,years:[[1892,1901]],then:{puff_cm:2.5},src:[11],sure:'good',say:'the high puffed shoulder of 1895'},{id:'chest_dress_bodice',opt:'puff_cm',over:.4,years:[[1889,1907]],then:{puff_cm:0},src:[11],sure:'good',say:'the puffed shoulder of the 1890s'},
 {id:'chest_dress_bodice',years:[[1824,1945]],soft:true},
 {id:'chest_child_frock',opt:'sleeve',is:'short',years:[[1450,1866],[1884,E]],then:{sleeve:'long'}},
 {id:'neck_ruff',years:[[1542,1664],[1802,1834]],unless:'clergy',then:'drop',src:[3],sure:'good',say:'the ruff'},
 {id:'neck_falling_collar',sex:'M',ages:[14,99],years:[[1604,1702]],unless:'clergy',then:'drop',src:[3],sure:'good',say:'the falling collar of men'},{id:'neck_falling_collar',opt:'corners',is:'scalloped',years:[[1612,1672]],then:{corners:'round'},src:[3],sure:'good',say:'the broad scalloped lace collar'},
 {id:'neck_cloth',sex:'M',opt:'knot',is:'hanging',years:[[1656,1752]],then:{knot:'small_knot'},src:[4],sure:'good',say:'the long hanging cravat'},{id:'neck_cloth',sex:'M',opt:'knot',is:'clasped_behind',years:[[1712,1808]],then:{knot:'bow'}},{id:'neck_cloth',sex:'M',opt:'knot',is:'bow',years:[[1784,1876]],then:{knot:'small_knot'}},{id:'neck_cloth',sex:'M',opt:'knot',is:'twisted',years:[[1688,1725]],then:{knot:'hanging'}},
 {id:'neck_tie',years:[[1838,E]],then:{id:'neck_cloth',knot:'small_knot'}},{id:'neck_tie',opt:'kind',is:'long',years:[[1856,E]],then:{kind:'bow'}},{id:'neck_sailor_collar',years:[[1846,E]],then:'drop'},
 {id:'outer_lapel_coat',opt:'gorge',is:'M_notch',years:[[1794,1866]],then:{gorge:'notch'}},{id:'outer_lapel_coat',opt:'shoulder',is:'sloped',years:[[1786,1896]],then:{shoulder:'natural'}},
 {id:'outer_early_coat',opt:'closure',is:'open',years:[[1658,1822]],then:{closure:'buttons'}},
 {id:'outer_early_coat',opt:'collar',is:'band',sex:'M',years:[[-E,1662],[1760,E]],unless:'soldier',then:{collar:'none'},src:[6],sure:'fair',say:'the coat worn open over a waistcoat had no collar until the 1760s, when a small standing one came'},
 {id:'chest_doublet',sex:'M',years:[[1330,1680]],soft:true},
 {id:'head_brimmed_hat',opt:'brim_form',is:'three_sides',years:[[1690,1806]],then:{brim_form:'level'}},{id:'head_chaperon',years:[[1300,1486]],then:'drop'},
 {id:'head_war_helmet',years:[[-E,1500],[1914,E]],unless:'soldier',then:'drop',say:'the helmet on the head of somebody who sits for a portrait'},{id:'head_peaked_cap',years:[[1790,E]],then:'drop'},
 {id:'extra_watch_chain',years:[[1770,1950]],then:'drop'},
]
/* Day caps of women in the towns, away from the countryside of the north: from which age. Before 1800 anybody might wear one. [from, to, youngest]; younger: bareheaded, the hair dressed as in STEPS. */
exports.caps=[[1800,1830,20],[1830,1845,30],[1845,1880,48],[1880,1900,62],[1900,E,99]]
/* Girls went capped in linen, indoors too, until the 1770s let children's hair hang: [from, to, youngest, oldest, share]. Seen in portraits from de Vos to Chardin; that it was nearly all of them is an estimate. */
exports.girls=[1560,1772,2,12,.8]
/* ---- MUST: outside those towns, and there too ---- */
/* what: `head`: the headgear written down for the dress is never left off (or `cap`, where none is written); `hair`: [weight, style, options, [ages]] and nothing else (`any`: these are left alone too); `beard` likewise, 'none' for shaven; `sash`: [least, most] width in cm.
   work: only for it; not: not for these. */
exports.must=[
 {in:['japan'],from:794,to:1540,sex:'M',ages:[16,99],not:/clergy|performer|soldier/,head:true,cap:{id:'head_court_cap',kind:'eboshi_flat',height_cm:9,cloth:{name:'gauze',col:'#26211f'}},hair:[[1,'h_topknot',{place:'crown',size_cm:5}]],say:'a grown man was not seen without his eboshi',src:[12],sure:'fair'},
 {in:['japan'],from:1615,to:1871,sex:'M',ages:[18,99],not:/clergy|performer/,hair:[[1,'h_topknot',{place:'crown',size_cm:4,shaved_front:true,folded:true,band_cm:1}]],say:'shaven crown and folded topknot',src:[13],sure:'good'},
 {in:['japan'],from:1660,to:1871,sex:'M',ages:[14,99],not:/clergy/,beard:[[1,'none']],say:'beards were forbidden',src:[13],sure:'good'},
 {in:['japan'],from:794,to:1590,sex:'F',ages:[14,99],not:/clergy/,hair:[[3,'h_long',{length_cm:50,part:'centre',tied:'nape'}],[1,'h_east_updo',{form:'taregami_long',part:'centre'}]],say:'long loose hair',src:[14],sure:'fair'},
 {in:['japan'],from:1680,to:1885,sex:'F',ages:[14,24],not:/clergy/,hair:[[1,'h_east_updo',{form:'shimada',height_cm:9,width_cm:23,side_wings:.5}]],any:/h_east_updo/,sash:[[1680,10],[1720,20],[1800,26]],say:'dressed hair and a broad obi',src:[14,15],sure:'good'},
 {in:['japan'],from:1680,to:1885,sex:'F',ages:[25,99],not:/clergy/,hair:[[1,'h_east_updo',{form:'marumage',height_cm:6,width_cm:22,side_wings:.4}]],any:/h_east_updo/,sash:[[1680,10],[1720,18],[1800,24]],say:'dressed hair and a broad obi',src:[14,15],sure:'good'},
 {in:['@HAN'],from:581,to:1644,sex:'M',ages:[18,99],not:/clergy|performer/,head:true,cap:{id:'head_court_cap',kind:'putou',height_cm:11,cloth:{name:'gauze',col:'#26231f'}},hair:[[1,'h_topknot',{place:'crown',size_cm:5}]],any:/h_topknot|h_queue/,say:'a grown man wore his hair up and covered it: a soft cap of gauze, under the Ming the net (wangjin) and a cap on it',src:[16,17],sure:'fair'},
 {in:['@HAN','manchu'],from:1650,to:1911,sex:'M',ages:[14,99],not:/clergy/,hair:[[1,'h_queue',{shaved:'front',plait_cm:60}]],any:/h_queue/,say:'shaven brow and queue, by order',sure:'good'},
 {in:['korea','korea-north'],from:1392,to:1895,sex:'M',ages:[20,99],not:/clergy|performer/,head:true,cap:{id:'head_band_world',kind:'cloth',width_cm:4,brow_gap_cm:2,cloth:{name:'horsehair-gauze',col:'#23201e'}},hair:[[1,'h_topknot',{place:'crown',size_cm:4}]],any:/h_topknot/,say:'topknot, headband and hat of a married man',src:[17],sure:'fair'},
 {in:['siam'],from:1600,to:1868,sex:'M',ages:[14,99],not:/clergy/,hair:[[3,'h_shaved',{left:'tuft',stubble:.35}],[1,'h_shaved',{left:'crest',stubble:.35}]],any:/h_shaved/,say:'a brush of hair on a shaven head',sure:'thin'},
 {in:['persia-ancient'],from:-550,to:-331,sex:'M',ages:[18,99],head:true,cap:{id:'head_cap_world',shape:'dome',height_cm:9,material:'felt',brow_gap_cm:2,cloth:{name:'felt',col:'#b9a27a'}},beard:[[1,'b_curled_rows',{length_cm:9,rows:4,moustache:true}]],any:/b_curled_rows|full|patriarch/,hair:[[1,'h_ancient',{form:'persian_bunch',height_cm:2.5}]],keep:/h_ancient|w-|hidden|h_shaved/,say:'beard, bunched hair and a cap of felt',sure:'fair'},
 {in:['greek'],from:-700,to:-335,sex:'M',ages:[27,99],not:/performer/,beard:[[3,'full',{length:.6}],[1,'b_chin_only',{length_cm:4,form:'pointed'}]],any:/full|b_chin_only|patriarch/,say:'the grown citizen was bearded, until Alexander',src:[0],sure:'good'},
 {in:['greek','greeks-anatolia'],from:-325,to:110,sex:'M',ages:[17,65],beard:[[1,'none']],free:.12,say:'shaven, after Alexander',src:[0],sure:'fair'},
 {in:['rome-early','rome'],from:-200,to:116,sex:'M',ages:[17,99],beard:[[1,'none']],say:'being clean-shaven was a sign of being Roman',src:[0],sure:'good'},
 {in:['rome','roman-northwest','roman-danube','iberians'],from:118,to:235,sex:'M',ages:[23,99],not:/soldier/,beard:[[1,'full',{length:.55}]],any:/full|trimmed|short|patriarch/,free:.2,say:'the beard of Hadrian and those after him',src:[0,1],sure:'good'},
 {in:['@EU'],from:1625,to:1650,sex:'M',ages:[16,49],not:/clergy/,beard:[[4,'vandyke'],[1.5,'small1660'],[2,'none']],any:/pointed|goatee|moustache|handlebar|small|stubble/,say:'the full beard was left to old men and the clergy; others wore it small and pointed, or a moustache',src:[3],sure:'good'},
 {in:['rome','byzantium'],from:315,to:560,sex:'M',ages:[17,99],not:/clergy/,beard:[[1,'none']],free:.22,say:'shaven again since Constantine',sure:'fair'},
 {in:['byzantium'],from:650,to:1453,sex:'M',ages:[21,99],beard:[[1,'full',{length:.75}]],any:/full|patriarch|trimmed|spade/,say:'the full beard',sure:'fair'},
 {in:['egypt-ancient'],from:-3000,to:-340,sex:'M',ages:[14,99],hair:[[2,'h_shaved',{left:'none',stubble:.12}],[1,'cropped',{length:.8}]],any:/h_wig_egypt|h_shaved|cropped|buzz|shaved|brutus/,beard:[[1,'none']],keep:/b_chin_only|moustache/,say:'shaven, or a wig',sure:'good'},
 {in:['nahua-central-mexico'],from:1200,to:1560,sex:'M',ages:[15,99],hair:[[1,'h_bowl',{length_cm:11,fringe_cm:5}]],any:/h_bowl|h_shaved|h_long|h_topknot/,beard:[[1,'none']],say:'cut straight at the jaw and over the brow',sure:'fair'},
 {in:['nahua-central-mexico'],from:1200,to:1560,sex:'F',ages:[17,99],hair:[[1,'h_brow_horns',{height_cm:5,nape:'full'}]],any:/h_brow_horns/,say:'a married woman wound her hair to two points over the brow',sure:'fair'},
 {in:['maya'],from:250,to:1200,sex:'M',ages:[15,99],hair:[[1,'h_topknot',{place:'crown',size_cm:6,hanging_cm:10}]],any:/h_topknot/,beard:[[1,'none']],head:true,say:'long hair bound up over the crown',sure:'fair'},
 {in:['andes-highland'],from:1400,to:1570,sex:'M',ages:[14,99],head:true,cap:{id:'head_band_world',kind:'plaited',width_cm:3,cloth:{name:'wool-plain',col:'#a3372c'}},hair:[[1,'h_bowl',{length_cm:9,fringe_cm:5}]],any:/h_bowl/,beard:[[1,'none']],say:'the band round the head told where a man came from',sure:'fair'},
 {in:['plains'],from:-1000,to:1888,sex:'M',ages:[14,99],hair:[[4,'h_two_plaits',{length_cm:36,part:'centre',wrap:'cloth'}],[2,'h_long',{length_cm:34,part:'centre'}]],any:/h_two_plaits|h_long|h_shaved|h_one_plait|h_crest/,beard:[[1,'none']],say:'long hair, mostly in two plaits',sure:'fair'},
]
/* Pictures that belong to a tradition show people of that tradition in their own dress: never somebody in town dress of the European kind, soldiers only where the picture was made of soldiers. */
exports.pictures={local:/^(codex|hide_painting|yamatoe|court_miniature|cloth_painting|silk_portrait|earth_wall|encaustic|wall_egypt|rock_art)$/,until:{ukiyoe:1872},unarmed:/^(encaustic|fresco|tempera_gold|panel|miniature|mosaic|silk_portrait|illumination|pastel|silhouette|wall_egypt)$/,not:{ukiyoe:/farm|work_bare|_w_|clergy/}}
/* ---- STEPS: hair and beard in Europe, by quarters of a century ---- 
   Each row: from, to (not included). M and F: `r` people of town and rank, `f` country people, `k` children of 3 to 13. An entry: [weight, style, options, [youngest, oldest]]. must: whoever is of rank (r) had one of these; beards likewise. */
const T=(from,to,x)=>({from,to,...x})
exports.steps=[
 T(1100,1360,{M:{r:[[1,'pageboy',{length:.85}]],f:[[1,'pageboy',{length:.8}]],k:[[1,'boybowl']]},F:{r:[[1,'w-country',{part:0,ears:.5}]],f:[[1,'w-country',{part:0,ears:.5}]],k:[[1,'w-plaits',{part:0}]]},beard:[[2,'none'],[2,'full',{length:.6}]]}),
 T(1360,1500,{M:{r:[[4,'pageboy',{length:.95,wave:.3}],[1,'pageboy',{length:1.1,wave:.6}]],f:[[1,'pageboy',{length:.85}]],k:[[1,'boybowl']]},F:{r:[[1,'w-country',{part:0,ears:.5}]],f:[[1,'w-country',{part:0,ears:.5}]],k:[[1,'w-plaits',{part:0}]]},beard:[[5,'none'],[1,'full',{length:.6},[35,99]]]}),
 T(1500,1525,{M:{r:[[5,'pageboy',{length:.95}],[2,'bowl',{},[14,45]],[1.5,'brutus',{length:1}]],f:[[3,'pageboy',{length:.9}],[2,'bowl']],k:[[1,'boybowl']]},F:{r:[[1,'w-country',{part:0,ears:.6}]],f:[[1,'w-country',{part:0,ears:.5}]],k:[[1,'w-plaits',{part:0}]]},beard:[[3,'none'],[1,'spade'],[1,'full',{length:.7}]]}),
 T(1525,1550,{M:{r:[[4,'reformation'],[2,'brutus',{length:1}],[1,'pageboy',{length:.85},[45,99]]],f:[[3,'reformation'],[1,'brutus']],k:[[1,'boybowl']]},F:{r:[[1,'w-country',{part:0,ears:.6}]],f:[[1,'w-country',{part:0,ears:.5}]],k:[[1,'w-plaits',{part:0}]]},beard:[[1,'none'],[2,'spade'],[3,'full',{length:.7}]]}),
 T(1550,1600,{M:{r:[[4,'reformation'],[1,'brutus',{length:.9}]],f:[[3,'reformation'],[1,'brutus']],k:[[1,'boybowl']]},F:{r:[[3,'w-pompadour',{full:.22,wave:.4,part:false}],[2,'w-country',{part:0,ears:.3}]],f:[[1,'w-country',{part:0,ears:.3}]],k:[[1,'w-plaits',{part:0}]]},beard:[[1,'none'],[2,'pointed'],[2,'full',{length:.7}],[1,'spade']]}),
 T(1600,1625,{M:{r:[[4,'reformation'],[1,'long1650',{length:.62,wave:.6},[17,45]]],f:[[1,'reformation']],k:[[1,'boybowl']]},F:{r:[[3,'w-pompadour',{full:.4,wave:.6,part:false}],[1,'w-country',{part:false,ears:0}]],f:[[1,'w-country',{part:false,ears:0}]],k:[[1,'w-country',{part:false,ears:0}]]},beard:[[1,'none'],[3,'pointed'],[2,'vandyke'],[1,'full',{length:.7}]]}),
 T(1625,1650,{M:{r:[[4,'long1650',{length:.72,wave:.6},[17,60]],[2,'reformation',{},[38,99]]],f:[[2,'reformation'],[2,'country']],k:[[1,'boybowl']]},F:{r:[[1,'w-1650',{curls:.6}]],f:[[1,'w-country',{part:false,ears:.2}]],k:[[1,'w-country',{part:false,ears:.2}]]},beard:[[1.5,'none'],[4,'vandyke'],[1.5,'small1660'],[1,'full',{length:.7},[50,99]]]}),
 T(1650,1665,{M:{r:[[1,'long1650',{length:.85,wave:.6}]],f:[[2,'country'],[2,'countryback'],[1,'long1650',{length:.6}]],k:[[2,'country'],[1,'boylong']]},F:{r:[[1,'w-1650',{curls:.75}]],f:[[1,'w-country',{part:false,ears:.2}]],k:[[1,'w-country',{part:false,ears:.2}]]},beard:[[2,'none'],[3,'small1660'],[.5,'vandyke',{},[45,99]]]}),
 T(1665,1690,{must:'the periwig, or as long hair of his own',src:[2,4],sure:'good',M:{r:[[3,'fullwig',{powder:0,length:.92},[20,99]],[2,'long1650',{length:1.05,curl:.35,wave:.7}]],f:[[3,'country'],[2,'countryback'],[1,'long1650',{length:.6}]],k:[[2,'country'],[1,'boylong']]},F:{r:[[1,'w-1650',{curls:.7}]],f:[[1,'w-country',{part:false,ears:.2}]],k:[[1,'w-country',{part:false,ears:.2}]]},beard:[[4,'none'],[1,'small1660',{},[30,99]]]}),
 T(1690,1700,{must:'the periwig, or as long hair of his own',src:[2,4],sure:'good',M:{r:[[3,'fullwig',{powder:0,length:.92},[20,99]],[2,'long1650',{length:1.05,curl:.35,wave:.7}]],f:[[3,'country'],[2,'countryback'],[1,'long1650',{length:.6}]],k:[[2,'country'],[1,'boylong']]},F:{r:[[1,'w-1700',{tall:.4}]],f:[[1,'w-country',{part:false,ears:.2}]],k:[[1,'w-country',{part:false,ears:.2}]]},beard:[[4,'none'],[1,'small1660',{},[30,99]]]}),
 T(1700,1713,{must:'the wig, full or bobbed',src:[2,5],sure:'good',M:{r:[[4,'fullwig',{powder:.25},[20,99]],[2,'bobwig',{powder:.3,neat:.3}],[1,'long1650',{length:.95,curl:.3},[14,30]]],f:[[2,'country'],[3,'countryback'],[1,'tied']],k:[[2,'boylong'],[2,'country']]},F:{r:[[1,'w-1700',{tall:.45}]],f:[[1,'w-country',{part:false,ears:.1}]],k:[[1,'w-country',{part:false,ears:.1}]]},beard:[[1,'none']]}),
 T(1713,1725,{must:'the wig, full or bobbed',src:[2,5],sure:'good',M:{r:[[4,'fullwig',{powder:.25},[20,99]],[2,'bobwig',{powder:.3,neat:.3}],[1,'long1650',{length:.95,curl:.3},[14,30]]],f:[[2,'country'],[3,'countryback'],[1,'tied']],k:[[2,'boylong'],[2,'country']]},F:{r:[[1,'w-1750',{curls:true}]],f:[[1,'w-country',{part:false,ears:.1}]],k:[[1,'w-country',{part:false,ears:.1}]]},beard:[[1,'none']]}),
 T(1725,1750,{must:'the wig, bobbed or with a queue, or his own hair dressed and powdered like one',src:[2,5],sure:'good',M:{r:[[3,'bobwig',{powder:.55,neat:.6,rows:3},[30,99]],[4,'queue',{powder:.7,rows:2}],[.8,'fullwig',{powder:.5},[62,99]]],f:[[3,'tied'],[3,'countryback'],[1,'country']],k:[[3,'tied',{length:.9}],[1,'boylong']]},F:{r:[[1,'w-1750',{part:false,powder:true}]],f:[[1,'w-country',{part:false,ears:.05}]],k:[[1,'w-country',{part:false,ears:.05}]]},beard:[[1,'none']]}),
 T(1750,1775,{must:'side rolls and a queue, his own or a wig, mostly powdered',src:[2,6],sure:'good',M:{r:[[6,'queue',{powder:.7,rows:2}],[1,'queue',{powder:.12,rows:1,own:true},[14,34]],[2,'bobwig',{powder:.6,neat:.85,rows:4},[45,99]]],f:[[4,'tied'],[2,'countryback']],k:[[3,'tied',{length:.9}],[1,'boylong']]},F:{r:[[1,'w-1750',{part:false,powder:true}]],f:[[1,'w-country',{part:false,ears:.05}]],k:[[1,'w-country',{part:false,ears:.05}]]},beard:[[1,'none']]}),
 T(1775,1792,{must:'side rolls and a queue, mostly powdered; the last years also his own hair in its own colour',src:[2,7],sure:'good',M:{r:[[5,'queue',{powder:.75,rows:1}],[1.5,'queue',{powder:.3,rows:1,own:true},[14,40]],[1,'bobwig',{powder:.7,neat:.9,rows:4},[58,99]]],f:[[4,'tied'],[2,'country']],k:[[2,'boylong'],[1,'tied',{length:.9}]]},F:{r:[[1,'w-1780',{tall:.55,rolls:2,powder:true}]],f:[[1,'w-country',{part:false,ears:.05}]],k:[[1,'w-girl-loose',{}]]},beard:[[1,'none']]}),
 T(1792,1812,{M:{r:[[6,'brutus',{length:.95},[14,60]],[1,'queue',{powder:.4,rows:1,own:true},[50,99]],[2,'country',{length:.85}]],f:[[3,'country'],[2,'brutus'],[1,'tied',{},[45,99]]],k:[[3,'boytousled'],[1,'boylong']]},F:{r:[[1,'w-empire',{curls:true}]],f:[[1,'w-country',{part:0,ears:.2}]],k:[[1,'w-country',{part:0,ears:.2}]]},beard:[[5,'none'],[2,'whiskers',{length:.7,thick:.35}]]}),
 T(1812,1824,{M:{r:[[5,'locks1830'],[2,'brutus',{length:1.05}]],f:[[3,'country'],[2,'locks1830']],k:[[3,'boytousled'],[2,'boybowl']]},F:{r:[[1,'w-empire',{curls:true}]],f:[[1,'w-country',{part:0,ears:.3}]],k:[[1,'w-country',{part:0,ears:.3}]]},beard:[[4,'none'],[4,'whiskers',{length:.85,thick:.4}]]}),
 T(1824,1838,{M:{r:[[5,'locks1830'],[2,'brutus',{length:1.05}]],f:[[3,'country'],[2,'locks1830']],k:[[3,'boytousled'],[2,'boybowl']]},F:{r:[[1,'w-1830',{side:'curls',tall:.45}]],f:[[1,'w-country',{part:0,ears:.3}]],k:[[1,'w-country',{part:0,ears:.3}]]},beard:[[4,'none'],[4,'whiskers',{length:.85,thick:.4}]]}),
 T(1838,1862,{M:{r:[[6,'side1860'],[1,'centre1860']],f:[[3,'side1860'],[2,'country']],k:[[1,'boyside']]},F:{r:[[1,'w-1850',{ears:.8}]],f:[[1,'w-country',{part:0,ears:.6}]],k:[[1,'w-plaits',{part:0}]]},beard:[[3,'none'],[3,'whiskers'],[1,'wreath'],[1,'full',{length:.8}]]}),
 T(1862,1885,{M:{r:[[4,'side1860'],[2,'back1870',{},[38,99]]],f:[[3,'side1860'],[1,'back1870',{},[38,99]]],k:[[1,'boyside']]},F:{r:[[1,'w-1870',{top:'plait'}]],f:[[1,'w-country',{part:0,ears:.3}]],k:[[1,'w-plaits',{part:0}]]},beard:[[2,'none'],[2,'full'],[1,'whiskers'],[1,'moustache'],[1,'chops',{},[40,99]]]}),
 T(1885,1893,{M:{r:[[4,'side1900'],[1.5,'centre1900',{},[14,45]],[1,'back1870',{},[45,99]]],f:[[3,'side1900'],[1,'cropped',{length:2}]],k:[[1,'boyside']]},F:{r:[[1,'w-1890',{curl:.4}]],f:[[1,'w-country',{part:0,ears:.1}]],k:[[1,'w-plaits',{part:0}]]},beard:[[2,'none'],[4,'moustache'],[1,'full',{},[40,99]]]}),
 T(1893,1915,{M:{r:[[4,'side1900'],[1.5,'centre1900',{},[14,45]],[1,'back1870',{},[45,99]]],f:[[3,'side1900'],[1,'cropped',{length:2}]],k:[[1,'boyside']]},F:{r:[[1,'w-pompadour',{full:.35}]],f:[[1,'w-country',{part:0,ears:.1}]],k:[[1,'w-plaits',{part:0}]]},beard:[[2,'none'],[4,'moustache'],[1,'full',{},[40,99]]]}),
]
