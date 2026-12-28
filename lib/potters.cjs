/* Whose hand paints a pot (engine/media-vase.js, engine/media-vase-america.js). The Greek and the Italian pots carry their style in world/cultures; for every other people it is told here.
   way(culture, year) -> maya | isthmus | moche | chancay | wari | inca | cauca | amazon | guarani | araucan, or undefined: figures in brown slip on pale clay, as they were painted from Mycenae to the Iberians; so does whoever painted nobody on his pots. */
const AMERICA={maya:'maya',lacandon:'maya','nahua-central-mexico':'isthmus',oaxaca:'isthmus','west-mexico':'isthmus','central-america':'isthmus','guna-ngabe':'isthmus','andes-highland':y=>y<1431?'wari':'inca',aymara:y=>y<1001?'wari':'inca','andes-coast':y=>y<=700?'moche':y<=1470?'chancay':'inca',
 'northern-andes':'cauca','otavalo-canari-misak':'cauca',tairona:'cauca','sierra-nevada':'cauca',amazonia:'amazon',shipibo:'amazon','tupi-coast':'guarani','guarani-paraguay':'guarani',mapuche:'araucan'}
const way=(c,y)=>{const v=AMERICA[c.id];return typeof v==='function'?v(y):v}
module.exports={way}
