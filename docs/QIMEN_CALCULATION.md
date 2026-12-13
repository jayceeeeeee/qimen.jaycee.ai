# Qi Men calculation notes

## Supported methods

The default is **traditional Hour Qi Men, Zhi Run (置閏), with Rotating Palace (轉盤) placement**. Chai Bu is also selectable for setting the Ju. Both methods use the same Earth and Heaven placement rules.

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
| Hour pillar | Zi covers 23:00 up to 01:00 on the local civil clock. The Five Rats rule sets the Zi stem from the selected day stem. Advance one stem per double-hour. In midnight mode, the day and the Zi stem can change at midnight within the Zi branch. The Hour interval tag shows the local bounds of the branch, with an exclusive end. | [Five Rats table in the calendar literature](https://pdfs.semanticscholar.org/8455/9dd48ea10c47acbc4bffff7646d9cad64c19.pdf#page=10) |
| Year and month pillars | The solar year starts at the computed Lichun crossing. The month starts at Lichun and each subsequent 30° sectional crossing. The Five Tigers rule picks the Yin month's stem from the year stem and advances one pair per solar month. Both pillars use the astronomical crossings independently of the Qi Men Ju schedule. | [Four Pillars rules and Five Tigers table](https://baihuamingli.com/en/bazi/learn/chart/) |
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

## Implemented Chai Bu schedule

The astronomical crossing selects the term. The day's Fu Tou selects the Yuan, using the same four Upper Yuan starts and three successive five-day groups. The term's longitude determines Dun and the term/Yuan table gives its Ju. Chai Bu has no intercalated block. The test for February 6, 2027 at 10:00 in Shanghai reproduces the published Lichun middle-Yuan Yang 5 configuration. A separate test checks both sides of the December 2027 crossing. [Rule and worked example](https://qimena.com/en/wiki/qimen-calculation-rules/).

## Day, Month and Year

The rotating plate uses the pillar for the selected chart type. The Ju is calculated separately for each scale.

- **Day.** The chosen local civil date determines the day pillar. From Dongzhi, Yushui and Guyu the Jia Zi base is Yang 1, 7 and 4 respectively. From Xiazhi, Chushu and Shuangjiang it is Yin 9, 3 and 6. Each block starts on the local calendar date of the term. Add the day's zero-based sexagenary index in Yang and subtract it in Yin, wrapping from 1 to 9. The 7 and 13 December 2026 and 7 February 2027 chart fixtures check the resulting Ju and Chief Star. [Day chart references](https://joeyyap.com/dlll341/QiMen_Resource_Charts_NOV-DEC.pdf#page=6)
- **Month.** The solar month's sectional crossing selects the month pillar. The most recent Jia or Ji year begins a five-year group. Head branches Zi, Mao, Wu and You give Yin 1. Yin, Si, Shen and Hai give Yin 4. Chou, Chen, Wei and Xu give Yin 7. The 5 February 2012 example checks the Ju and the Chief placements. [Joey Yap's Month Charts](https://imp.dayawisesa.com/wp-content/uploads/2023/07/Qi-Men-Dun-Jia-Month-Charts-Joey-Yap.pdf#page=18)
- **Year.** The Lichun crossing selects the year pillar. The year chart uses traditional San Yuan Yin 1, 4 or 7 for the three 60-year cycles beginning in 1864, 1924 and 1984 respectively. The 180-year cycle repeats. [Traditional year rule and worked example](https://calcumancy.com/en/divination/qi-men-dun-jia/#day-month-and-year-charts)

The Period Luck Plate (元星) is a separate numerical layer. It places the Ju in the center and advances in fixed Luo Shu number order for either Dun. The Sephirah shown in Palace Details is fixed Jaycee palace metadata.

## Implemented Earth Plate

The engine places Wu (戊) in the Luo Shu palace matching the Ju. It places the remaining stems in order Ji, Geng, Xin, Ren, Gui, Ding, Bing and Yi. It advances through the palace numbers for Yang Dun and descends for Yin Dun, wrapping between 1 and 9. The center palace retains its own Earth stem. Tests compare all nine placements against worked Yang 5 and Yin 9 examples. [Worked Yang 5](https://qimena.com/en/wiki/qimen-calculation-rules/) · [Worked Yin 9](https://dougleschan.com/qi-men-dun-jia/plotting-hour-chart-step-by-step/).

## Implemented Heaven Plate

1. The hour's sexagenary decade determines the Xun Shou. The six heads Jia Zi, Jia Xu, Jia Shen, Jia Wu, Jia Chen and Jia Yin use the concealed stems Wu, Ji, Geng, Xin, Ren and Gui respectively.
2. The native star of the Xun Shou's Earth Palace is the Chief Star. Its group moves to the Earth Palace of the hour stem. A Jia hour uses its Xun Shou's concealed stem as the hour stem for placement.
3. Move the eight outer stars with their native Earth stems as one ring in the order 1, 8, 3, 4, 9, 2, 7, 6. The rotation offset is the difference between the source and destination indices in this ring. The same ring order applies in Yin and Yang. [Worked Yang 1](https://dcqimenacademy.com/what-is-qi-men-dun-jia/qi-men-dun-jia-chart-construction) · [Worked Yin 7](https://oracleeast.com/qimen-auspicious-door-outcome/).
4. The implemented center-lodging convention uses Kun 2 for either a source or a destination in Center 5. Tian Qin and the center Earth stem travel with Tian Rui. Tian Qin is chief when the Xun Shou originates in Center 5. The center retains its terrestrial stem and its heavenly pair is recorded in the palace hosting Tian Rui. This convention is documented by rotating-plate sources. The supplied Joey Yap Zhi Run calendar establishes Ju dates. Correspondence with his hourly center-lodging rule still needs a worked hour chart. [Center-lodging rules](https://yzt.app/wiki/articles/qimen-zhonggong-jikun/) · [Center source and target example](https://divinationhub.tw/blog/qimen/nine-palaces/center-five.html).

## Implemented door and deity plates

1. **Chief Door.** Start counting in the Earth Palace of the Xun Shou's hidden stem. The number of double-hours elapsed in the Xun gives the step count. Count through all nine Luo Shu numbers, forward in Yang and backward in Yin. When the original palace or destination is Center 5, use Kun 2 to place the door on the outer ring. Keep Center 5 in the numerical count. Rotate the other doors around the same eight-palace ring by the Chief Door's resulting offset. [Rotating chart rules](https://qimena.com/en/wiki/jiugong-paipan-bushou/).
2. **Deities.** Place Chief with the Chief Star and advance clockwise in Yang or counterclockwise in Yin. The next three are Surging Snake, Great Moon and Six Harmony. The fifth and sixth slots are Grappling Hook and Red Phoenix in Yang, White Tiger and Black Tortoise in Yin. Nine Earth and Nine Heaven complete the ring. [Spirit plate variants](https://zishuju.com/en/guide/qimen/teach/qm-shenpan).

The supplied Yin 1 chart for December 12, 2026 at 07:32 UTC+1 confirms all eight doors and deities. The published Yang 6 Gui Wei board corroborates the Yang deity sequence and its names. The naming table in the user's `Data Dao Sefirot.md` supplies the door and deity labels. It contains additional correspondences beyond these display labels. [Published Yang chart](https://joeyyap.com/dlll209/FSA2024%20VIRTUAL%20ENCORE%20notes.pdf#page=3).

## Placement sequence to validate for the MVP

**Void and Horse.** The active pillar's Xun leaves two branches unpaired. The active branch's three-harmony group determines the Horse. Each branch maps to its fixed palace, and both void branches appear in the details when they share a palace. [Void, Horse and palace correspondences](https://npcc.app/learn/qimen/kong-wang-ma-xing) · [Joey Yap Day chart example](https://joeyyap.com/dlll341/QiMen_Resource_Charts_NOV-DEC.pdf#page=10)

Traditional configurations describe a symbolic system. The [Yi Xue Xiang Shu Lun worked examples](https://zh.wikisource.org/zh-hans/%E6%98%93%E5%AD%B8%E8%B1%A1%E6%95%B8%E8%AB%96_%28%E5%9B%9B%E5%BA%AB%E5%85%A8%E6%9B%B8%E6%9C%AC%29/%E5%8D%B76) and this [modern rotating worked chart](https://divinationhub.tw/blog/qimen/classics/yanbo-diaosou-ge.html) describe placements and illustrate lineage choices.

## Reference fixtures

- **Classical intercalation.** Use the Wanli Ji Chou example (lunar month 11, day 6, Geng Xu day, Wu Yin hour). The source repeats Daxue for lunar days 5–19 and begins Dongzhi on day 20. The example uses Daxue upper Yuan, Yin Dun 4. Record the given lunar inputs directly for schedule unit tests. Apply a historical date conversion only after independently validating it. [Classical example](https://zh.wikisource.org/zh-hans/%E6%AC%BD%E5%AE%9A%E5%8F%A4%E4%BB%8A%E5%9C%96%E6%9B%B8%E9%9B%86%E6%88%90/%E5%8D%9A%E7%89%A9%E5%BD%99%E7%B7%A8/%E8%97%9D%E8%A1%93%E5%85%B8/%E7%AC%AC708%E5%8D%B7).
- **Joey Yap 1998 examples.** The supplied pages show Yin upper Ju 9 from June 16, five days before the local summer-solstice date. They show the repeated Yin Daxue sequence 4/7/1 from December 13 through December 27 and Yang upper Ju 1 from December 28. The tests cover the Yuan changes and the day after the repeated block.
- **Joey Yap daily schedule.** The supplied *Qi Men Dun Jia Ten Thousand Year Calendar 2023–2027* gives daily Yuan and Ju bands. PDF page 15 shows upper Ju 9 beginning June 19, 2026, before the June 21 summer solstice. On page 21, the Daxue sequence 4/7/1 starts on November 26, 2027, repeats from December 11 through December 25, and gives way to upper Ju 1 on December 26. The tests check selected dates in both schedules.
- **Summer intercalation and time zones.** The Hong Kong Observatory gives the local June 21, 2013 solstice at 13:04. The same instant falls on June 20 in Honolulu. The tests derive the two Ju schedules using each zone and the same threshold rule. [HKO June 2013 calendar](https://www.weather.gov.hk/tc/gts/astron2013/files/2013cal06.pdf#page=1).
- **Full charts.** Use a public or user-supplied Hour chart with known method, date, time and zone. Verify Yang and Yin separately, center lodging for both chiefs, late Zi and both sides of intercalation. Joey Yap's [January 27, 2024 published example](https://joeyyap.com/dlll209/FSA2024%20VIRTUAL%20ENCORE%20notes.pdf#page=3) is a candidate once its calculation conventions are confirmed. Compare palace identities and coordinates before treating a displayed number as Luo Shu.

For each fixture, record the source and page, observed values, time basis, method assumptions and any unresolved differences. Keep reference-derived data independent of the rendering.
