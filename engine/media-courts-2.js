/* How the sitters of three modern flat techniques are placed: gouache, linocut and screenprint, which are made elsewhere (media-gouache.js, media-lino.js).   (owner: media-courts)
   hide_painting, which used to be here, is in media-ledger.js. */
{
const still=(s,v)=>s.medium?.view||(SI.courtView?SI.courtView(s,v):v)
SI.courtSit||={}
SI.courtSit.gouache=s=>({view:still(s,'given'),frame:{head:.375,air:.02}})
SI.courtSit.linocut=s=>({view:still(s,'given'),frame:{head:.47,air:.035}})
SI.courtSit.screenprint=s=>({view:still(s,'given'),frame:{head:.44,air:.04}})
}
