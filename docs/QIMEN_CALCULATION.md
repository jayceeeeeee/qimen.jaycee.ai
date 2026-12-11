# Qi Men calculation notes

## Selected method

The MVP targets **traditional Hour Qi Men, Zhi Run (置閏), with Rotating Palace (轉盤) placement**. The engine calculates the Zhi Run Ju schedule and the Earth Plate.

| Choice | Governs | Working distinction |
|---|---|---|
| Zhi Run 置閏 | Ju scheduling | Keeps upper, middle and lower Yuan in successive five-day blocks. The schedule can lead or follow the astronomical term. It repeats a complete Mangzhong or Daxue cycle when the selected intercalation rule calls for it. |
| Chai Bu 拆補 | Ju scheduling | Uses the active solar term at its astronomical crossing and gets the Yuan from the day's Fu Tou. A crossing can cut through a five-day Yuan. |
| Rotating Palace 轉盤 | Placement | Moves aligned groups of stars and Heaven Plate stems around the outer ring. Doors use a separate anchor and rotate around the ring. Center lodging needs explicit rules. |
| Flying Palace 飛盤 | Placement | Uses a Luo Shu flight sequence for placement. The flight order, center treatment and deity set depend on the lineage. |

Primary Zhi Run sources include [Dun Jia Yan Yi, volume 1](https://ctext.org/wiki.pl?chapter=140678&if=gb) and [Gujin Tushu Jicheng, Art and Science volume 708](https://zh.wikisource.org/zh-hans/%E6%AC%BD%E5%AE%9A%E5%8F%A4%E4%BB%8A%E5%9C%96%E6%9B%B8%E9%9B%86%E6%88%90/%E5%8D%9A%E7%89%A9%E5%BD%99%E7%B7%A8/%E8%97%9D%E8%A1%93%E5%85%B8/%E7%AC%AC708%E5%8D%B7). See also the [modern Chai Bu worked explanations](https://zishuju.com/cn/guide/qimen) and the [placement overview](https://zh.wikipedia.org/wiki/%E5%A5%87%E9%96%80%E9%81%81%E7%94%B2).

## Implemented calendar rules

| Calculation | Rule and convention | Reference |
|---|---|---|
| Civil time | Resolve Gregorian wall time with a named zone. Ambiguous and nonexistent times default to rejection. Callers can pass a UTC instant or explicitly request Temporal's earlier/later disambiguation. Time-zone rules come from runtime Intl data. | [MDN Temporal ZonedDateTime](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime) |
| Day pillar | Count Gregorian calendar days from the Jia Zi anchor on 2000-01-07 and wrap modulo 60. The time-based utility supports a midnight or 23:00 day boundary. | [Anchor date](https://www.chinese-almanac.com/wnl/20000107.html) · [Independent sexagenary day series](https://www.hko.gov.hk/en/gts/astron2026/files/HKO_almanac_2026.pdf#page=12) |
| Hour pillar | Zi covers 23:00 up to 01:00 on the local civil clock. The Five Rats rule sets the Zi stem from the selected day stem. Advance one stem per double-hour. In midnight mode, the day and the Zi stem can change at midnight within the Zi branch. The preview uses midnight for demonstration. | [Five Rats table in the calendar literature](https://pdfs.semanticscholar.org/8455/9dd48ea10c47acbc4bffff7646d9cad64c19.pdf#page=10) |
| Astronomical solar terms | Search geocentric apparent solar longitude at 15° intervals with Astronomy Engine 2.1.19. Vernal equinox is 0°, summer solstice is 90° and winter solstice is 270°. The crossing belongs to the new term. Terms are computed on demand for four-digit Gregorian UTC years. Early January may return the last crossing from the previous year. | [Hong Kong Observatory solar terms](https://www.hko.gov.hk/en/gts/time/24solarterms.htm) · [Astronomy Engine](https://github.com/cosinekitty/astronomy) |

The library reports an angular accuracy target of approximately one arcminute. Millisecond formatting defines which side of a **computed** boundary an input falls on. The 2026 vernal equinox and both solstices are tested within five minutes of the published HKO values. Tests for distant years check that the model returns crossings in the requested year. Their accuracy near individual historical or future boundaries remains unverified. Geographic coordinates, solar-time correction, and any additional lunar or pillar values needed by the chart are pending. [HKO astronomical times and time-zone convention](https://www.hko.gov.hk/en/gts/astronomy/Solar_Term.htm).

## Implemented Zhi Run schedule

- Upper Yuan starts on Jia Zi, Ji Mao, Jia Wu or Ji You days. These recur every 15 days. Each term receives 15 consecutive dates, with five days each for upper, middle and lower Yuan.
- Compare the next scheduled solstice start with the local civil date of the computed solstice. Include both dates in the count when the start leads the crossing. In Joey Yap's 1998 examples, June 16 through June 21 counts as six dates and December 13 through December 22 counts as ten.
- The engine currently intercalates when the lead exceeds nine dates inclusive. The examples establish the outcomes at six and ten. One passage uses wording that could include exactly nine. The code follows the repeated instruction to intercalate beyond nine and has a test for this assumption. A dated reference at exactly nine would resolve the wording difference.
- Complete every scheduled term through the final Yuan of Mangzhong or Daxue. When intercalating, repeat all three Yuan. Switch Yin/Yang Dun on the assigned solstice block's first day. The astronomical term can change during a scheduled block.
- The implementation derives nearby solstice starts from the sexagenary day cycle and local crossing dates. It preserves all twelve term blocks from the previous solstice before a new half-year can begin. This also handles rare computed half-years in which choosing the qualifying Fu Tou for each solstice independently would drop a term block.
- Look up the Ju from the scheduled term and its Yuan. Dongzhi through Mangzhong belongs to Yang Dun and Xiazhi through Daxue belongs to Yin Dun. The complete Ju table follows the [Yanbo Diaosou Ge in the Gujin Tushu Jicheng](https://baihuamingli.com/books/gujin-tushu-jicheng-qimen/juan-703/#%E9%99%BD%E9%81%81%E6%AD%8C).

The app compares term crossings using the named zone requested for the chart. The placement date follows the requested day-boundary convention. The preview uses civil midnight. The test dates use Hong Kong civil time for the book examples, which matches their printed solstice dates. The book excerpts do not establish which mode Joey Yap uses for an hour chart between 23:00 and midnight.

## Implemented Earth Plate

The engine places Wu (戊) in the Luo Shu palace matching the Ju. It places the remaining stems in order Ji, Geng, Xin, Ren, Gui, Ding, Bing and Yi. It advances through the palace numbers for Yang Dun and descends for Yin Dun, wrapping between 1 and 9. The center palace retains its own Earth stem. Tests compare all nine placements against worked Yang 5 and Yin 9 examples. [Worked Yang 5](https://qimena.com/en/wiki/qimen-calculation-rules/) · [Worked Yin 9](https://dougleschan.com/qi-men-dun-jia/plotting-hour-chart-step-by-step/).

## Placement sequence to validate for the MVP

1. **Xun Shou.** The hour's sexagenary decade identifies one of six heads. Jia Zi hides under Wu, Jia Xu under Ji, Jia Shen under Geng, Jia Wu under Xin, Jia Chen under Ren and Jia Yin under Gui.
2. **Chief Star and Heaven Plate.** Use the Xun Shou's hidden-stem palace to identify the native chief star. Move the chief to the Earth Plate palace of the hour stem, substituting the Xun Shou's hidden stem for Jia. Rotate stars and associated Heaven stems around the outer ring. Verify how Tian Qin and the center stem travel and how to handle a center origin or destination.
3. **Chief Door and Deities.** The Chief Door starts from the native door of the Xun Shou palace. Count the offset from the Xun head in Luo Shu order according to Dun, then rotate the door ring around the resulting anchor. Confirm the center substitution. The deity sequence starts at the placed chief star and runs in opposite directions for Yin and Yang. Confirm the deity identities for this lineage, including Gou Chen/Zhu Que versus Bai Hu/Xuan Wu.
4. **Void, Horse and configurations.** Verify the two branches absent from the hour's Xun and the Yi Ma lookup by hour branch before projecting either onto palaces. Add relationship and configuration rules individually with cited fixtures.

Traditional configurations describe a symbolic system. The [Yi Xue Xiang Shu Lun worked examples](https://zh.wikisource.org/zh-hans/%E6%98%93%E5%AD%B8%E8%B1%A1%E6%95%B8%E8%AB%96_%28%E5%9B%9B%E5%BA%AB%E5%85%A8%E6%9B%B8%E6%9C%AC%29/%E5%8D%B76) and this [modern rotating worked chart](https://divinationhub.tw/blog/qimen/classics/yanbo-diaosou-ge.html) describe placements and illustrate lineage choices.

## Reference fixtures

- **Classical intercalation.** Use the Wanli Ji Chou example (lunar month 11, day 6, Geng Xu day, Wu Yin hour). The source repeats Daxue for lunar days 5–19 and begins Dongzhi on day 20. The example uses Daxue upper Yuan, Yin Dun 4. Record the given lunar inputs directly for schedule unit tests. Apply a historical date conversion only after independently validating it. [Classical example](https://zh.wikisource.org/zh-hans/%E6%AC%BD%E5%AE%9A%E5%8F%A4%E4%BB%8A%E5%9C%96%E6%9B%B8%E9%9B%86%E6%88%90/%E5%8D%9A%E7%89%A9%E5%BD%99%E7%B7%A8/%E8%97%9D%E8%A1%93%E5%85%B8/%E7%AC%AC708%E5%8D%B7).
- **Joey Yap 1998 examples.** The supplied pages show Yin upper Ju 9 from June 16, five days before the local summer-solstice date. They show the repeated Yin Daxue sequence 4/7/1 from December 13 through December 27 and Yang upper Ju 1 from December 28. The tests cover the Yuan changes and the day after the repeated block.
- **Joey Yap daily schedule.** The supplied *Qi Men Dun Jia Ten Thousand Year Calendar 2023–2027* gives daily Yuan and Ju bands. PDF page 15 shows upper Ju 9 beginning June 19, 2026, before the June 21 summer solstice. On page 21, the Daxue sequence 4/7/1 starts on November 26, 2027, repeats from December 11 through December 25, and gives way to upper Ju 1 on December 26. The tests check selected dates in both schedules.
- **Summer intercalation and time zones.** The Hong Kong Observatory gives the local June 21, 2013 solstice at 13:04. The same instant falls on June 20 in Honolulu. The tests derive the two Ju schedules using each zone and the same threshold rule. [HKO June 2013 calendar](https://www.weather.gov.hk/tc/gts/astron2013/files/2013cal06.pdf#page=1).
- **Full charts.** Use a public or user-supplied Hour chart with known method, date, time and zone. Verify Yang and Yin separately, center lodging for both chiefs, late Zi and both sides of intercalation. Joey Yap's [January 27, 2024 published example](https://joeyyap.com/dlll209/FSA2024%20VIRTUAL%20ENCORE%20notes.pdf#page=3) is a candidate once its calculation conventions are confirmed. Compare palace identities and coordinates before treating a displayed number as Luo Shu.

For each fixture, record the source and page, observed values, time basis, method assumptions and any unresolved differences. Keep reference-derived data independent of the rendering.
