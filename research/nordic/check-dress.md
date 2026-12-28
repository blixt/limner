# Costume check: anachronisms found and corrected

Checked: `wardrobe.json` and `vocabulary.json`, weight on 1700–1960 in Småland, Norway and the Faroes. Corrections were made in `wardrobe_build/*.py` and the JSON rebuilt with `build.py`, so data and builder agree. `validate_wardrobe.py` passes: 3,979 entries, no rural or town cell under two garment sets in any year 1450–2026. Nine new rules in the validator stop these errors from coming back.

Marks: **[C]** a museum record, period text or dated picture says so. **[I]** reasonable inference. **[?]** not found.

This was a targeted hunt, not a proof of every garment set. Sets not named here were either judged sound (section 9) or not examined one by one.

## 1. "National costume" taken for old dress

| Entry | Was | Now | Source |
|---|---|---|---|
| `se_f_1700cap` | 1700–64 bodice with a flowered silk ribbon along front and armholes | 1700–74 plain hooked wool bodice, no ribbon, marked inferred | The ribbon belongs to about ten surviving Kalmar bodices; the red set is a bride's dress of 1838 (museum: 1846), the green half-silk one c. 1780; put together as a costume in 1925 [C]: https://kalmarhemslojd.se/more/ , https://digitaltmuseum.se/021027802945/overdel |
| `se_f_1780ribbon`, `se_f_1780ribbonmaid` (new) | – | The ribbon bodice where it belongs: Småland, 1778–1849 | same |
| `se_f_1700maid` | ribbon-edged | no edging | same |
| `se_m_1700vest` | "text" | "inferred"; the striped waistcoat with ten brass buttons is a 1925 reconstruction after clothes of a man who died in 1739 | https://kalmarhemslojd.se/more/ |
| `no_m_1720inland`, `no_m_1740inlandtwo` | "text" from 1720/1740 | "inferred"; the reconstruction behind them copies garments of c. 1770–1830, the pictures are of 1819–22 | https://snl.no/Rekonstruert_Nordtr%C3%B8nderbunad_-_mann |
| `no_f_1745inlandkerch` → `no_f_1765inlandkerch`; `no_f_1760coastmaidcap` → `no_f_1770coastmaidcap` | from 1750 / 1755 | from 1765 / 1770; originals are late 1700s to early 1800s (1765–80 inferred) | https://snl.no/Orkdalsbunad_-_kvinne , https://snl.no/Nordm%C3%B8rsbunad_-_kvinne |
| `no_m_1800coastdb` | no warning | dates kept, note added: costume of 1988 built on c. 1,200 registered garments, first half of the 1800s | https://snl.no/Rekonstruert_Nordm%C3%B8rsbunad_-_mann |
| `fo_m_national2` | modern long tie, 30 cm; waistcoat open 6 cm down | see section 7 | – |

The county craft society itself says no uniform parish costume existed in Kalmar county: https://kalmarhemslojd.se/drakter/

## 2. Women's headwear in Småland

**Bindmössa** (hard silk cap). Record NM0008677A-B, quoting Vistrand 1901 [C]: http://kulturarvsdata.se/nomu/object/NM0008677A-B

- 1780s: only the vicar's and parish clerk's wives. `se_f_1770bindm` was open to farmers from 1768, married or not. Now 1768–89, married, clergy and town only.
- 1790s: second-day cap of rich farmers' brides, then holiday cap. New `se_f_1790bindm`, 1790–1812, married, mostly prosperous.
- Soon after: unmarried girls too, but **without the white lace strip (stycke)**. `se_f_1810bindm` gave everyone 3 cm. Now married only; new `se_f_1810bindmmaid` has `stycke_cm` 0, hair straight against the silk. Start year 1804 is [I].
- 1830s: confirmands. New `se_f_1830bindmconf`, plain light blue silk (colour: https://kalmarhemslojd.se/more/).
- The rule is local. In Hälsingland it differed; do not apply it to all Sweden without thought.
- `se_f_1782blackcap` (soft black cap of old women, seen in the Skirö picture of 1782) stays, weighted lower, with a note that it is not this cap.

**Bare head and throat.** Hyltén-Cavallius, *Wärend och wirdarne* II, §168–171 [C]: https://runeberg.org/gohcwow/2/

- Wives were never bareheaded: linen cloth knotted at the nape. The data already did this.
- Unmarried girls: bare parted hair, red band wound to a ring. Already right.
- Small children and wives were not to show a bare crown or bare throat. Bareheaded toddlers 1600–1859 cut from about half to one in six, with a thread or beads at the neck. For Norway and the Faroes this is [I].
- Girls wore a small heart, usually red glass, on a narrow ribbon until about the 1830s: added to `se_f_1700maid`, `se_f_1760maid`, `se_f_1815maid`. Wives wore a plain silver chain: added to `se_f_1700klut`, `se_f_1750klut`.

**Unmarried mothers** (new rule in the schema, `matching`). Neither maiden's bare hair nor wife's cap. Before c. 1860: a plain kerchief tied at the nape.
- Skåne and Hälsingland [C]: https://www.diva-portal.org/smash/get/diva2:1081916/FULLTEXT01.pdf
- West Norway, the girls' white cloth knotted at the nape instead of under the chin [C]: https://snl.no/skammaklut , https://snl.no/Hardangerbunad_-_kvinne
- Småland and the Faroes: [I], no source found.

## 3. Men's collars, neckcloths and caps in Småland

- **Neckcloths were still unknown to Värend farmers in 1749** and only then came in [C, same book, §168–171]. `se_m_1720cloth` (from 1720) is now `se_m_1745cloth` (1745–64), lower weight for poor farmers.
- **Shirt collar a hand across, folded over the shoulders outside the jacket**, 1741 and 1749 [C]. `se_m_1700hooks` had a 3.5 cm collar; now 60 % an 8 cm falling collar with a stitched hem.
- New `se_m_1750furcap` (rare): red wadmal cap, four gores, covered button on top, deep turn-up of brown calf fur (about 8 cm, judged from the picture), worn to church until the 1860s. Seen: http://kulturarvsdata.se/nomu/object/NM0008680
- New `se_m_1825pinnhatta` (rare, married men): tall white knitted cap, broad red bands, small birds, red and white tassel, 1830–50. Seen: http://kulturarvsdata.se/nomu/object/NM0027729

## 4. Beards, moustaches, wigs

| What | Was | Now | Source |
|---|---|---|---|
| Boys of 15–17 | up to 45 % with moustache around 1900, confirmands too | shaven in every year (new age band) | [I] |
| Swedish farmers 1660–89 | 95 % full beards | about half bearded, shorter; before 1660 unchanged | Beards go out towards the end of the century; parish decision of 1682 [C]: https://runeberg.org/gohcwow/2/ |
| Swedish soldiers 1798–1849 | 40 % moustache | 58 % | An 1840 paper speaks of the army's "monopoly" on moustaches [C]: https://www.saob.se/artikel/?seek=mustasch ; wax soldier's head with moustache: http://kulturarvsdata.se/arme/object/AM138786 . The share is [I] |
| Norwegian soldiers | same table as Sweden | own table: 10 % to 1838 (grenadiers only), 75 % 1839–47, mixed after | [C]: https://tidsskrift.dk/frakrigogfred/article/download/136484/181048/295024 . Shares are [I] |
| Town wigs | full-bottomed wig on children and from 1660 | grown men only, from 1678 | A wig is recorded in Sweden in 1631, in Stockholm estate lists in the 1680s [C]: https://www.saob.se/artikel/?seek=peruk . Exact start [I] |
| Gentry boys 1720–92 | powdered wig from age 6 | own hair tied back, hardly powdered | [I] |
| Town girls 6–14, 1685–1794 | tall pinned hair | plaits with ribbon or low rolled hair | [I] |

## 5. Soldiers, Kalmar regiment

Source for all: army museum series, infantry uniforms to 1844 [C]: https://sfhm.se/wp-content/uploads/2021/11/SFHM-skriftserie_Svenska-armens-uniformer-del2-Infanteriet.pdf

- Hair: bag until 1724, then the stiff queue. `so_se_1687blue` and `so_se_1706` had the queue from 1690.
- 1718: brass buttons and a **blue linen neckcloth** (was black).
- 1765: waistcoat of **yellow cloth** (was chamois).
- `so_se_1779` ends 1791. New `so_se_1792`: **red** lapels, collar and cuffs.
- `so_se_1798` (yellow chest panel, red collar) moved to 1800–08. The text says 1802; the plate shows it about 1798. Half the men are cropped, because no end date for the Swedish queue was found.
- Conflict left as it is: the text gives the 1779 jacket red edging, the plate shows pale piping. The data follows the plate.

## 6. Soldiers, Norway

Main source [C]: https://tidsskrift.dk/frakrigogfred/article/download/136484/181048/295024 . Plates seen: https://commons.wikimedia.org/wiki/Category:Vinkhuijzen:Norway

- One set covered 1713–93. Now: 1713–33 collarless, hair bag; 1734–57 collarless, queue, side curls from 1747; new `so_no_1758` (1758–88) red coat with a **small turned collar in the facing colour and no lapels**, dark blue on the plates of 1761. Lapels were for recruited regiments: https://www.chakoten.dk/galleri-3-danske-uniformer-1700-1800/
- `so_no_1788`: queue until 1803, then **cropped**. Dark-blue facings at Trondheim 1789 (https://lokalhistoriewiki.no/wiki/Nordenfjelske_Infanteri_Regiment), green edged white in Opland c. 1800 (https://digitaltmuseum.no/021189237129/troye-fra-oplandske-regiment).
- `so_no_1816`: red collar, mostly two rows of buttons (plate of 1830, an officer; for privates [I]).
- `so_no_1845` had every man cropped to 9 mm from 1848. Now ordinary short hair to 1884, cropped only 1885–1914. Two rows of buttons to 1859, one row from 1860 (`so_no_1860`).

## 7. Faroes

- `fo_m_national2`: rebuilt after the St Olaf procession photograph of 1945 [C, seen]: https://commons.wikimedia.org/wiki/File:Olavsskru%C3%B0gongan_1945_(FHM-205747).jpg . Standing collar with a pale edge; two large silver buttons joined by a chain at the throat; waistcoat closed high with small silver buttons; low white collar; thin black tie, about 4 cm showing.
- New `fo_m_national2hat`: the two-horned stavnhetta on older men to 1945, rare. It is a **man's** hat (Jensen 1989 [C]: https://ojs.setur.fo/index.php/frit/article/view/601). The data never gave it to women.
- The piece list has no chained buttons for a jacket. They are entered as two discs at the throat (`extra_brooch`, `row` 2); the renderer should join them with a short chain.

## 8. Children and confirmation, 1860–1960

- **White confirmation dress came too early.** `mo_g_conf` was white from 1902 at full weight everywhere. Now rare 1902–11 (town and gentry first), about even 1912–21, normal from 1922.
- New `mo_g_confblack`, 1858–1922: black wool, high neck, narrow white frill, small cross; heaviest in the countryside.
  - Sweden: coloured church dress to the 1850s, then black; white general in the first decades of the 1900s [C]: https://www.ne.se/uppslagsverk/encyklopedi/l%C3%A5ng/konfirmationskl%C3%A4der
  - Örebro group pictures: all black 1910, all white 1914 [C]: https://extra.orebro.se/stadsarkivet/berattelserurarkiven/berattelserurarkiven/konfirmationenhorvarentill.5.242f1fb1556288bfbf3b9ba.html
  - Blekinge photographs seen: white 1910 (http://kulturarvsdata.se/bhm/photo/UMFA54429%3A4674), white 1920 (http://kulturarvsdata.se/bhm/photo/UMFA54429%3A5089), black 1921 (http://kulturarvsdata.se/bhm/photo/UMFA54429%3A7510)
  - Norway: mostly black 1905, reversed ten years later. From a search summary only; the page itself was closed to me: https://www.researchgate.net/publication/402428810_Bunad_til_konfirmasjonen
- **Small boys in smocked frocks to 1949** was wrong. Kalmar studio pictures of 1931 and 1934 [C, seen] show light blouse, round collar or big soft bow, short braces trousers or romper: http://kulturarvsdata.se/ka/photo/KLMF03349 , http://kulturarvsdata.se/ka/photo/KLMFkwo06070 , http://kulturarvsdata.se/ka/photo/KLMFkwo06761 . The boys' frock now ends 1929, ages 2–3; new `mo_tM_1920romper`. The cut-off year is [I].
- Boys in frocks c. 1875 confirmed, Växjö, seen: http://kulturarvsdata.se/S-KPS/photo/Pf1564

## 9. Checked and left alone

- Farmers clean-shaven 1720–1840, chin beards 1850–89, civilians almost without moustache before c. 1850.
- Swedish priests with two tabs; Norwegian ruff to 1980; Faroese ruff still worn.
- Black bridal and Sunday dress around 1900. Marius pattern from 1954, Bohus from 1949.
- Hardanger dress as a studio costume c. 1900; general Swedish costume as festive dress only, 1903–38.
- Laced Småland bodices with tabs, red or dark-blue worsted, 1770–1840 (NM0011288, NM0007759, NM0007786, NM0008674).
- White pleated false collar, `se_m_1810nattkappa` (NM0007765, NM0007766).

## 10. Still uncertain

- Swedish order for soldiers' moustaches, and the end year of the Swedish queue.
- Which Norwegian national regiment had which facing colour after 1758. The blue coats of 1764–68 are left out.
- Kalmar regiment's own details for m/1860 and m/1886.
- Headwear of unmarried mothers in Småland and the Faroes.
- First white confirmation dress in Småland and on the Faroes.
- Dated pictures of Småland toddlers before 1850.
- Rim material of rural spectacles 1700–49; tape pattern on navy collars; how long Norwegian farmers kept shoulder-length hair (data: old men to 1859).
- Vistrand's article of 1901 was read only through the museum's summary, not in full.

## 11. Files

- Pictures looked at: `refs/check-dress/*.jpg` (20), contact sheets in `_sheets/`.
- Data before this check: `refs/check-dress/_work/*.before.json` and `wardrobe_build.before/`.
- Entry ids changed or split: `se_m_1720cloth`, `no_f_1745inlandkerch`, `no_f_1760coastmaidcap` are gone under those names. All ids with ages starting at 15 may differ, because 15–17 is now its own band.
