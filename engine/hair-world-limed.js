/* The limed hair of Celtic men: thick, coarse, washed in lime water, bleached and drawn back from the brow over the crown to the nape, so that it stands "like the mane of a horse" (Diodorus of Sicily 5.28,
   after Poseidonios, about 60 BC). The locks are the thick pointed ones of the Dying Gaul and of the Ludovisi group (Roman copies of bronzes of about 220 BC): each a few centimetres broad at the root, lifted off the skull,
   and no two alike.
     SI.hairstyles.h_limed   length_cm (10)   lime 0..1: how far the lengths are bleached (.6) */
{
const {clamp,mix,smooth}=SI,$=SI.small,light=c=>.2126*c[0]+.7152*c[1]+.0722*c[2]
/* Lime takes the dark out of the hair and leaves it straw: the hair's own colour made as light as the straw, half way to it. */
const bleached=(own,straw)=>{const a=SI.linear(own||'#5b4632'),b=SI.linear(straw),k=light(b)/Math.max(.004,light(a));return'#'+a.map((v,i)=>Math.round(clamp(SI.toSRGB(mix(Math.min(1,v*k),b[i],.55)))*255).toString(16).padStart(2,'0')).join('')}
SI.hairstyles.h_limed=(ctx,h)=>{const L=clamp(h.length_cm??10,5,22)*.1,lime=clamp(h.lime??.6),M=SI.mane,h1={...h,part:'none',mess:h.mess??.35,...(lime>0&&!h.tips?{tips:{col:bleached(h.col,lime>.5?'#d2b484':'#a58153'),cm:L*10*mix(.55,.85,lime)}}:{}),...(lime>0&&!h.streaks?{streaks:{col:bleached(h.col,'#cdb27c'),amount:.25+.35*lime,width:.55,where:'top'}}:{})},o=M.settled(ctx,h1)
 const end=az=>mix(6.95,mix(6.75,6.38,smooth(1.5,2.6,az)),smooth(.9,1.5,az))-.45*(L-1)
 return{strands:[M.kit.brushed(ctx,o,{name:'limed',over:.16+.10*L,sides:.10+.05*L,quiff:.15+.12*L,fan:.55,ends:end,drop:.22,len:r=>L*mix(.75,1.25,smooth(7.4,8.1,r[1])),wave:.35,waveSize:.8,lock:1,locks:62,clump:.94,spread:.105,wisps:500,stand:.95,stiff:.75,rise:.24,frizz:.06,rough:.26,taper:.55,sag:.15,shine:.05,width:.0027,scalp:.5})],meshes:[]}}
}
