// Common kanji table, simplest first.
// Grouped by JLPT level (N5 first), then fewest strokes first within each level.
// Format: kanji|readings|example word id|English meaning. Okurigana goes in brackets.
// Source: KANJIDIC2 and tanos.co.uk levels, via davidluzgouveia/kanji-data.
window.KANJI_TABLE = `
一|いち ひと(つ)|n5-62|one
人|ひと じん|n5-564|person
入|はい(る) にゅう|n5-522|enter, insert
十|じゅう とお|n4-421|ten
二|に ふた(つ)|n5-584|two
九|きゅう ここの(つ)|n5-255|nine
八|はち やっ(つ)|n5-673|eight
七|なな(つ) しち|n5-487|seven
大|おお(きい) だい|n5-99|large, big
上|うえ じょう|n4-633|above, up
下|した か|n5-222|below, down, descend
子|こ し|n5-263|child, sign of the rat, 11pm-1am
小|しょう ちい(さい)|n5-399|little, small
女|じょ おんな|n5-141|woman, female
山|やま さん|n5-674|mountain
三|さん みっ(つ)|n5-643|three
土|ど つち|n5-470|soil, earth, ground
万|まん|n5-634|ten thousand, 10,000
日|にち ひ|n5-501|day, sun, japan
中|ちゅう なか|n4-611|in, inside, middle
分|わ(かる) ぶん|n5-712|part, minute of time, segment
水|みず すい|n5-638|water
月|つき げつ|n5-270|month, moon
今|いま こん|n5-271|now
父|ちち ふ|n3-1466|father
火|ひ か|n5-177|fire
木|き もく|n5-659|tree, wood
友|とも ゆう|n5-469|friend
円|えん|n5-94|circle, yen, round
五|ご いつ(つ)|n5-63|five
天|てん|n5-438|heaven, sky
六|ろく むっ(つ)|n5-653|six
午|ご|n5-253|noon
生|い(きる) せい|n4-10|life, genuine, birth
出|で(る) しゅつ|n5-436|exit, leave, go out
外|そと がい|n5-144|outside
本|ほん|n5-612|book, present, main
母|はは ぼ|n3-1793|mother
四|よん し|n5-688|four
半|はん|n5-556|half
白|しろ(い) はく|n5-325|white
北|きた ほく|n5-194|north
気|き|n5-241|spirit, mind, air
行|い(く) こう|n5-49|going, journey, carry out
年|ねん とし|n5-261|year
名|めい な|n5-490|name, noted, distinguished
先|さき せん|n5-355|before, ahead, previous
休|やす(む) きゅう|n5-672|rest, day off, retire
毎|まい|n5-618|every
西|にし せい|n4-115|west
百|ひゃく|n5-569|hundred
見|み(る) けん|n5-648|see, hopes, chances
車|しゃ くるま|n5-302|car
来|く(る) らい|n5-230|come, next
何|なに なん|n3-1661|what
男|おとこ だん|n5-120|male
学|まな(ぶ) がく|n5-168|study, learning
金|きん かね|n5-104|gold
長|なが(い) ちょう|n5-480|long, leader, superior
国|くに こく|n5-145|country
雨|あめ う|n5-37|rain
東|ひがし とう|n5-557|east
後|あと うし(ろ)|n5-77|behind, back, later
食|た(べる) しょく|n5-393|eat, food
前|まえ ぜん|n5-256|in front, before
南|みなみ なん|n5-646|south
書|か(く) しょ|n5-155|write
時|とき じ|n5-294|time, hour
高|たか(い) こう|n5-379|tall, high, expensive
校|こう|n4-483|school
間|あいだ かん|n4-608|interval, space
話|はな(す) わ|n5-541|tale, talk
電|でん|n5-440|electricity
語|ご かた(る)|n5-90|word, speech, language
聞|き(く) ぶん|n5-193|hear, ask, listen
読|よ(む) どく|n5-690|read
力|ちから りょく|n3-1633|power, strength, strong
口|くち こう|n5-431|mouth
工|こう|n4-583|craft, construction
夕|ゆう|n5-677|evening
手|て しゅ|n5-198|hand
切|き(る) せつ|n5-209|cut, cutoff, be sharp
方|ほう かた|n5-676|direction, person, alternative
文|ぶん|n5-591|sentence, literature, style
不|ふ|n4-379|negative, non-, bad
心|こころ しん|n4-37|heart, mind, spirit
止|と(まる) し|n5-468|stop, halt
公|こう|n5-245|public, prince, official
少|すこ(し) しょう|n5-335|few, little
元|げん もと|n2-432|beginning, former time, origin
牛|ぎゅう うし|n5-203|cow
目|め もく|n3-1065|eye, class, look
用|よう もち(いる)|n4-274|utilize, business, service
正|せい ただ(しい)|n4-428|correct, justice, righteous
立|た(つ) りつ|n5-385|stand up, rise, set up
代|だい か(わる)|n4-576|substitute, change, convert
主|しゅ おも|n3-118|lord, chief, master
広|ひろ(い) こう|n5-575|wide, broad, spacious
世|せ よ|n4-172|generation, world, society
以|い|n4-440|from, by means of
台|だい|n5-377|stand, platform
古|ふる(い) こ|n5-589|old
仕|つか(える) し|n5-296|serve, do
写|うつ(す) しゃ|n5-311|copy, photograph
兄|あに きょう|n5-126|elder brother, big brother
田|た でん|n4-471|rice field, rice paddy
去|きょ さ(る)|n5-207|leave, past
地|ち じ|n5-404|ground, earth
会|あ(う) かい|n5-2|meeting, meet, party
自|じ|n5-306|oneself
同|おな(じ) どう|n5-125|same, agree, equal
字|じ|n5-188|character, letter, word
色|いろ しょく|n5-190|color
有|ゆう あ(る)|n5-680|have, exist
安|やす(い) あん|n5-670|cheap, peaceful
肉|にく|n5-472|meat
死|し し(ぬ)|n5-304|death, die
考|かんが(える) こう|n4-570|think, consider
多|おお(い) た|n5-98|many
早|はや(い) そう|n5-543|early, fast
体|からだ たい|n3-1366|body, substance, object
作|つく(る) さく|n5-418|make, production, prepare
売|う(る) ばい|n5-84|sell
言|い(う) げん|n5-46|say
近|ちか(い) きん|n4-539|near, close
別|べつ わか(れる)|n4-606|separate, another
足|あし そく|n2-136|foot, leg, enough
社|しゃ|n5-146|company, firm, office
図|ず と|n5-460|diagram, plan
住|す(む) じゅう|n5-342|live, reside
花|はな か|n5-538|flower
赤|あか(い) せき|n5-6|red
医|い|n5-53|medicine, doctor
私|わたし し|n5-714|I, private
弟|おとうと だい|n5-206|younger brother, faithful service to elders
町|まち ちょう|n5-627|town
物|もの ぶつ|n5-387|thing
事|こと じ|n4-69|matter, thing, fact
明|あか(るい) めい|n5-7|bright
味|み あじ|n5-67|taste, flavor
空|そら くう|n4-317|sky, empty
者|しゃ もの|n4-213|person
知|し(る) ち|n5-323|know
夜|よる や|n5-691|night, evening
店|みせ てん|n5-639|shop, store
始|はじ(める) し|n5-528|begin
注|ちゅう そそ(ぐ)|n4-73|pour, note, attention
画|が かく|n5-88|picture, stroke
歩|ある(く) ほ|n5-42|walk
服|ふく|n5-684|clothes, obey
青|あお(い) せい|n5-4|blue, green
使|つか(う) し|n5-413|use
姉|あね し|n5-127|elder sister
英|えい|n2-239|England, English, excellent
妹|いもうと まい|n5-68|younger sister
度|ど たび|n4-62|degrees, occurrence, time
重|おも(い) じゅう|n5-134|heavy, important
発|はつ|n4-556|depart, emit
品|ひん しな|n4-146|goods, article
思|おも(う) し|n4-116|think
計|けい はか(る)|n5-456|measure, plan
屋|や おく|n5-596|shop, roof
音|おん おと|n5-139|sound
風|かぜ ふう|n4-74|wind, style
送|おく(る) そう|n4-461|send
急|いそ(ぐ) きゅう|n4-602|hurry, sudden
持|も(つ) じ|n5-661|hold, have
待|ま(つ) たい|n5-628|wait
茶|ちゃ さ|n5-115|tea
昼|ひる ちゅう|n5-574|noon, daytime
室|しつ|n5-205|room
海|うみ かい|n4-283|sea
映|えい うつ(る)|n5-89|reflect, project
建|た(てる) けん|n4-64|build
洋|よう|n2-347|ocean, Western
界|かい|n3-855|world, boundary
研|けん|n4-613|sharpen, research
通|つう とお(る)|n4-318|traffic, pass through, avenue
家|いえ か|n5-165|house, home
真|しん ま|n3-186|true, reality
料|りょう|n5-701|fee, materials
特|とく|n4-400|special
員|いん|n4-310|member, employee
紙|かみ し|n5-429|paper
帰|かえ(る) き|n5-151|return home
院|いん|n5-570|institution
起|お(きる) き|n5-105|get up, wake
病|びょう|n5-571|illness
借|か(りる) しゃく|n5-180|borrow, rent
旅|りょ たび|n5-702|trip, travel
理|り|n4-355|reason, logic
動|うご(く) どう|n5-449|move
教|おし(える) きょう|n5-112|teach
強|つよ(い) きょう|n5-423|strong
転|てん ころ(がる)|n4-277|turn, roll
問|もん と(う)|n5-665|question, ask
習|しゅう なら(う)|n5-707|learn, practice
週|しゅう|n5-694|week
終|お(わる) しゅう|n4-207|end, finish
悪|わる(い) あく|n5-718|bad, evil
野|や の|n5-668|field, plain
黒|くろ(い) こく|n5-233|black
魚|さかな ぎょ|n5-277|fish
場|ば じょう|n4-497|place
着|き(る) つ(く)|n5-210|wear, arrive
道|みち どう|n5-641|road, way
集|あつ(まる) しゅう|n4-642|gather, collect
運|うん はこ(ぶ)|n4-30|carry, luck
開|あ(ける) かい|n5-10|open
答|こた(える) とう|n5-257|answer
飯|はん めし|n5-265|meal, cooked rice
朝|あさ ちょう|n5-12|morning
貸|か(す) たい|n5-161|lend
飲|の(む) いん|n5-515|drink
買|か(う) ばい|n5-149|buy
意|い|n4-13|mind, idea
業|ぎょう|n5-317|business, work
新|あたら(しい) しん|n5-21|new
楽|たの(しい) らく|n5-388|fun, comfort, music
試|し ため(す)|n4-202|test, try
歌|うた か|n5-80|song, sing
質|しつ|n5-301|quality, nature
親|おや しん|n5-700|parent, intimate
館|かん|n5-373|building, hall
曜|よう|n3-1133|day of the week
題|だい|n5-318|topic, title
験|けん|n4-597|test, experience
亡|な(くなる) ぼう|n4-334|deceased, perish
引|ひ(く) いん|n5-559|pull, tug, jerk
予|よ|n4-261|beforehand, previous
支|し ささ(える)|n3-74|support, branch
内|ない うち|n4-290|inside
化|か ば(ける)|n4-543|change, -ization
夫|おっと ふ|n3-1860|husband, man
反|はん|n4-304|opposite, anti-
王|おう|n3-491|king
収|しゅう おさ(める)|n3-104|obtain, income
欠|か(ける) けつ|n3-596|lack, missing
太|ふと(い) たい|n5-586|thick, fat
互|たが(い) ご|n3-517|mutual
付|つ(ける) ふ|n3-1514|attach, apply
平|へい ひら|n3-1844|flat, peace
加|か くわ(える)|n3-13|add
可|か|n3-638|possible, can
込|こ(む)|n4-616|crowded, into
石|せき いし|n3-1932|stone
失|しつ うしな(う)|n4-577|lose
申|もう(す) しん|n3-1061|say (humble), report
民|みん|n4-467|people, nation
払|はら(う) ふつ|n4-544|pay, sweep away
号|ごう|n5-554|number, name
必|ひつ かなら(ず)|n4-82|certain, must
市|し いち|n3-392|city, market
末|まつ すえ|n2-551|end
由|ゆう ゆ|n4-572|reason, from
打|う(つ) だ|n4-362|hit, strike
礼|れい|n4-210|thanks, bow
他|た ほか|n3-1419|other
示|しめ(す) じ|n3-81|show
未|み|n3-1023|not yet, un-
犯|はん おか(す)|n3-1803|crime, offense
合|あ(う) ごう|n4-513|fit, join, match
当|とう あ(たる)|n3-2086|hit, right, appropriate
全|ぜん すべ(て)|n5-357|all, whole
交|こう ま(じる)|n5-246|mix, associate
成|せい な(る)|n3-267|become, achieve
伝|つた(える) でん|n4-433|transmit, tell
回|かい まわ(る)|n4-562|times, revolve
向|こう む(く)|n5-651|face, turn toward
好|す(き) こう|n5-331|like, fond of
式|しき|n3-268|style, ceremony, rite
光|こう ひか(る)|n4-184|ray, light
在|ざい|n3-860|exist, be located
存|そん|n3-1350|exist, know
次|つぎ じ|n5-415|next
両|りょう|n4-594|both
宅|たく|n4-40|home, residence
共|きょう とも|n3-752|together, both
曲|ま(がる) きょく|n2-1585|bend, tune
争|そう あらそ(う)|n4-179|fight, dispute
列|れつ|n3-1179|row, line
危|あぶ(ない) き|n5-34|dangerous
吸|す(う) きゅう|n5-329|inhale, suck
米|こめ べい|n4-368|rice, America
守|まも(る) しゅ|n3-1002|protect, guard
件|けん|n3-136|matter, case
任|にん まか(せる)|n3-1968|entrust, duty
身|しん み|n3-41|body, oneself
形|かたち けい|n4-276|shape, form
対|たい|n2-1038|opposite, versus
冷|れい つめ(たい)|n5-422|cold, cool
決|き(める) けつ|n4-180|decide, fix, agree upon
役|やく|n4-609|role, duty, service
初|しょ はじ(め)|n5-530|first, beginning
利|り き(く)|n5-600|profit, advantage
判|はん|n3-1806|judge, seal
返|かえ(す) へん|n5-150|return, give back
助|たす(ける) じょ|n3-1400|help
余|よ あま(る)|n3-1150|surplus, extra
迎|むか(える) げい|n4-123|welcome, greet
位|い くらい|n3-389|rank, position
局|きょく|n2-1713|office, bureau
似|に(る) じ|n4-484|resemble
折|お(る) せつ|n4-20|fold, break, occasion
状|じょう|n3-144|condition, letter
告|こく つ(げる)|n3-1931|tell, announce
声|こえ せい|n5-249|voice
戻|もど(る)|n4-612|return, go back
投|な(げる) とう|n3-1584|throw
束|そく たば|n3-1282|bundle, tie up
更|さら(に) こう|n3-9|furthermore, renew
完|かん|n3-682|complete
求|もと(める) きゅう|n3-1080|seek, request
労|ろう|n3-812|labor
実|じつ み|n3-61|reality, truth, fruit
直|なお(す) ちょく|n4-534|straight, direct, fix
定|てい さだ(める)|n3-359|decide, fix
所|ところ しょ|n4-237|place
表|ひょう おもて|n3-1842|surface, express, table
取|と(る) しゅ|n2-1259|take
苦|にが(い) く|n4-11|suffering, bitter
受|う(ける) じゅ|n3-439|receive
命|めい いのち|n3-1049|life, command
性|せい|n4-367|nature, gender
具|ぐ|n4-447|tool, equipment
法|ほう|n4-300|law, method
突|とつ つ(く)|n3-1617|sudden, thrust
果|か は(たす)|n3-879|fruit, result
例|れい たと(える)|n4-384|example
放|ほう はな(す)|n4-465|release, let go
制|せい|n3-266|system, control
和|わ|n3-1916|harmony, peace
居|きょ い(る)|n3-414|be, reside
非|ひ|n4-39|not, un-
参|さん まい(る)|n3-14|participate, visit
育|そだ(てる) いく|n4-286|raise, grow up
治|じ おさ(める)|n4-466|cure, govern
的|てき|n3-292|target, -like
幸|しあわ(せ) こう|n3-20|happiness
刻|こく きざ(む)|n3-35|carve, time
呼|よ(ぶ) こ|n5-689|call
押|お(す) おう|n5-113|push
易|やさ(しい) い|n5-669|easy, exchange
官|かん|n5-234|government official
供|きょう そな(える)|n3-749|offer, accompany
泳|およ(ぐ) えい|n5-136|swim
杯|はい さかずき|n4-352|cup, glass
彼|かれ かの|n4-351|he, that
念|ねん|n4-135|thought, wish
抱|だ(く) かか(える)|n3-572|hug, hold
点|てん|n2-1100|point, mark
面|めん|n3-1795|face, surface
指|し ゆび|n4-470|finger, point
科|か|n4-335|department, course
要|よう い(る)|n3-106|need, essential
便|べん たよ(り)|n3-1112|convenience, mail
相|そう あい|n4-629|mutual, appearance
乗|の(る) じょう|n5-516|ride, get on
段|だん|n4-516|step, grade
信|しん|n3-206|trust, believe
変|へん か(わる)|n4-411|change, strange
飛|ひ と(ぶ)|n5-562|fly
昨|さく|n5-200|yesterday
洗|あら(う) せん|n5-39|wash
単|たん|n4-603|simple
活|かつ|n4-644|lively, activity
退|たい|n4-517|leave, retreat
限|げん かぎ(る)|n3-578|limit
約|やく|n4-537|promise, about
神|しん かみ|n4-659|god, spirit
美|び うつく(しい)|n4-197|beauty
客|きゃく|n4-195|guest, customer
負|ふ ま(ける)|n4-469|lose, bear
首|くび しゅ|n3-117|neck, head
追|お(う) つい|n3-489|chase
背|はい せ|n4-559|back
祖|そ|n4-339|ancestor
迷|めい まよ(う)|n3-1050|lost, confused
係|けい かかり|n4-646|in charge
怒|おこ(る) ど|n4-27|angry
政|せい|n3-282|politics, government
流|りゅう なが(れる)|n3-1654|flow, current
消|しょう き(える)|n5-192|erase, extinguish
差|さ さ(す)|n3-999|difference
記|き しる(す)|n4-482|record, write
速|そく はや(い)|n5-544|fast
能|のう|n3-1713|ability
留|りゅう る|n5-699|stay, keep
格|かく|n3-883|status, rank
連|つ(れる) れん|n4-193|connect, take along
原|げん はら|n4-233|original, plain
容|よう|n3-1643|contain, appearance
降|お(りる) ふ(る)|n5-137|get off, descend
席|せき|n4-121|seat, occasion
害|がい|n2-580|harm, damage
残|のこ(る) ざん|n4-229|remain
配|はい くば(る)|n3-1742|distribute
倒|たお(れる) とう|n4-567|fall, overthrow
捕|つか(まえる) ほ|n4-128|catch
恐|きょう おそ(れる)|n3-515|fear
破|やぶ(る) は|n3-1099|break, tear
酒|さけ しゅ|n5-108|alcohol, sake
座|すわ(る) ざ|n5-344|sit, seat
途|と|n4-621|way
笑|わら(う) しょう|n4-498|laugh
眠|ねむ(る) みん|n4-632|sleep
息|いき そく|n4-495|breath, rest
師|し|n3-371|teacher, master
庭|にわ てい|n5-170|garden, yard
除|じょ のぞ(く)|n3-1721|remove
値|ち ね|n3-622|price, value
馬|うま ば|n3-455|horse
候|こう|n3-702|weather, season
浮|う(く) ふ|n2-212|float
掛|か(ける)|n5-158|hang, cost
産|さん う(む)|n4-356|produce, birth
現|げん あらわ(れる)|n3-346|appear, present
部|ぶ|n4-347|part, section
経|けい へ(る)|n4-405|pass, manage
情|じょう なさ(け)|n3-157|feeling
断|ことわ(る) だん|n3-936|refuse, cut
組|そ く(む)|n4-649|group, assemble
都|と みやこ|n3-1592|capital
規|き|n4-52|rule, standard
商|しょう|n3-154|trade
進|すす(む) しん|n4-301|advance
常|じょう つね|n3-1682|usual, always
務|む つと(める)|n4-192|duty
寄|よ(る) き|n4-130|drop by
得|え(る) とく|n3-1660|gain
望|ぼう のぞ(む)|n3-723|hope
深|ふか(い) しん|n4-95|deep
術|じゅつ|n4-293|skill, art
閉|し(める) へい|n5-308|close
宿|しゅく やど|n4-295|inn, lodging
済|す(む) さい|n4-413|finish, settle
婦|ふ|n3-1876|woman, wife
偶|ぐう|n3-780|by chance
球|きゅう たま|n3-1461|ball
船|ふね せん|n2-1000|ship, boat
欲|ほ(しい) よく|n5-605|desire
婚|こん|n5-238|marriage
頂|ちょう いただ(く)|n3-1487|receive, top
敗|はい やぶ(れる)|n2-846|defeat
険|けん けわ(しい)|n4-451|steep, risky
盗|ぬす(む) とう|n4-4|steal
許|ゆる(す) きょ|n3-1120|allow
無|む な(い)|n4-143|none, without
期|き|n3-709|period, term
過|す(ぎる) か|n4-79|pass, exceed
番|ばん|n5-59|number, turn
御|ご|n5-13|honorific
最|さい もっと(も)|n4-515|most
割|わ(る) かつ|n4-558|divide, ratio
然|ぜん ねん|n4-605|so, thus
等|とう ひと(しい)|n3-1829|etc., equal
覚|おぼ(える) かく|n5-132|remember, wake
落|お(ちる) らく|n2-297|fall
勝|か(つ) しょう|n4-598|win
越|えつ こ(す)|n4-330|cross, exceed
程|てい ほど|n3-1545|degree, extent
葉|は よう|n5-262|leaf
達|たつ|n3-145|reach
散|さん ち(る)|n5-289|scatter
備|び そな(える)|n4-171|prepare
満|まん み(ちる)|n3-1008|full
歯|は し|n5-517|tooth
報|ほう|n4-453|report
給|きゅう|n3-744|supply, pay
痛|いた(い) つう|n5-56|pain
遅|おそ(い) ち|n5-114|late, slow
勤|つと(める) きん|n5-420|work, serve
晴|は(れる) せい|n5-548|clear up
晩|ばん|n5-555|evening
景|けい|n4-255|scenery
遊|あそ(ぶ) ゆう|n5-18|play
絵|え かい|n5-87|picture
登|のぼ(る) とう|n5-513|climb
悲|かな(しい) ひ|n4-100|sad
港|こう みなと|n4-324|harbor
絶|ぜつ た(える)|n3-294|cut off
費|ひ つい(やす)|n3-153|spend, expense
陽|よう|n3-1381|sun
数|すう かず|n4-542|number
解|かい と(く)|n3-555|solve, untie
感|かん|n3-672|feeling
続|つづ(く) ぞく|n4-535|continue
違|ちが(う) い|n5-402|differ
想|そう|n3-1319|idea, think
愛|あい|n3-301|love
寝|ね(る) しん|n5-510|sleep, go to bed
遠|とお(い) えん|n5-452|far
園|えん|n4-127|garden, park
戦|たたか(う) せん|n3-1405|war, battle
辞|じ や(める)|n5-297|resign, word
置|お(く) ち|n5-106|put
暗|くら(い) あん|n5-226|dark
路|ろ|n3-1589|road
資|し|n3-2004|resources
煙|けむり えん|n3-768|smoke
働|はたら(く) どう|n5-535|work
歳|さい|n5-534|age, years old
関|かん|n3-679|related, barrier
様|さま よう|n3-2|manner, Mr./Ms.
説|せつ と(く)|n4-435|explain, theory
増|ふ(える) ぞう|n4-244|increase
適|てき|n3-1551|suitable
演|えん|n3-485|perform
構|こう かま(える)|n2-596|care, construct
雑|ざつ|n5-283|mixed
慣|な(れる) かん|n4-490|get used to
鳴|な(く) めい|n5-481|cry, ring
際|さい|n4-370|occasion
暮|ぼ く(れる)|n4-359|live, grow dark
種|しゅ たね|n3-121|kind, seed
精|せい|n3-270|spirit, refined
静|しず(か) せい|n5-298|quiet
髪|かみ はつ|n3-645|hair
察|さつ|n4-600|guess, inspect
認|にん みと(める)|n3-591|recognize
確|かく たし(か)|n3-261|certain
調|ちょう しら(べる)|n4-181|investigate, tone
論|ろん|n3-849|argument
熱|あつ(い) ねつ|n5-24|heat, fever
選|えら(ぶ) せん|n4-248|choose
舞|ぶ ま(う)|n3-1880|dance
横|よこ おう|n5-686|side, horizontal
機|き|n4-63|machine, chance
積|せき つ(む)|n2-1673|pile up
頭|あたま とう|n5-20|head
頼|たの(む) らい|n5-389|rely on, ask
薬|くすり やく|n5-217|medicine
優|やさ(しい) ゆう|n4-591|gentle, excellent
難|むずか(しい) なん|n5-652|difficult
観|かん|n3-670|view
類|るい|n3-208|kind, type
職|しょく|n3-162|job
警|けい|n3-828|warn, police
識|しき|n3-375|knowledge
願|ねが(う) がん|n3-1699|wish, request
議|ぎ|n4-640|discuss
片|かた へん|n5-166|piece, one side
毛|け もう|n4-382|hair, fur
区|く|n3-1462|ward, district
戸|と こ|n5-442|door
比|くら(べる) ひ|n4-45|compare
布|ふ ぬの|n5-276|cloth, spread
包|つつ(む) ほう|n4-141|wrap
皮|かわ ひ|n3-655|skin, hide
幼|おさな(い) よう|n3-505|young, infancy
刊|かん|n3-1250|publish
辺|へん あた(り)|n3-325|area, vicinity
皿|さら|n5-109|plate, dish
史|し|n4-378|history
圧|あつ|n2-548|pressure
庁|ちょう|n2-566|government office
団|だん|n3-1447|group, association
血|ち けつ|n4-380|blood
再|さい ふたた(び)|n3-1882|again, re-
灯|とう ひ|n4-389|light, lamp
印|いん しるし|n3-431|seal, mark
汚|きたな(い) お|n5-196|dirty, pollute
仲|なか ちゅう|n3-1648|relationship, go-between
衣|い|n3-413|clothes, garment
各|かく おのおの|n2-361|each
池|ち いけ|n5-52|pond
灰|はい かい|n5-521|ash
寺|てら じ|n4-489|temple
羽|はね う|n3-1791|feather, wing
角|かく かど|n5-171|corner, angle
防|ぼう ふせ(ぐ)|n3-1878|defend, prevent
坊|ぼう|n4-182|boy, priest
改|かい あらた(める)|n3-561|change, reform
辛|から(い) つら(い)|n5-178|spicy, painful
芸|げい|n3-832|art, skill
低|ひく(い) てい|n5-561|low
技|ぎ わざ|n3-747|skill, technique
床|ゆか しょう|n2-460|floor, bed
囲|い かこ(む)|n3-1801|surround
材|ざい|n3-968|material, lumber
快|かい こころよ(い)|n3-562|pleasant, cheerful
児|じ|n3-67|child, infant
並|なら(ぶ) へい|n5-492|line up, ordinary
油|ゆ あぶら|n5-321|oil
刺|し さ(す)|n3-32|stab, sting
周|しゅう まわ(り)|n4-377|around, lap
泊|と(まる) はく|n4-311|stay overnight
効|こう き(く)|n3-699|effect
毒|どく|n2-845|poison
延|えん の(びる)|n3-480|extend, postpone
門|もん|n4-459|gate
季|き|n4-129|season
林|はやし りん|n4-175|woods, grove
承|しょう うけたまわ(る)|n4-481|consent, hear
協|きょう|n3-755|cooperate
板|はん いた|n3-381|board, plank
券|けん|n3-852|ticket
省|しょう はぶ(く)|n3-159|ministry, omit
紅|こう べに|n5-247|crimson, deep red
祝|しゅく いわ(う)|n4-288|celebrate
逆|ぎゃく さか(らう)|n3-730|reverse, opposite
査|さ|n3-1485|investigate
砂|さ すな|n5-284|sand
専|せん|n3-1303|exclusive, major
則|そく|n2-1551|rule
巻|かん ま(く)|n3-1969|roll, volume
荒|あ(れる) こう|n2-155|rough, wild
帯|たい おび|n3-1273|belt, wear
造|ぞう つく(る)|n3-274|make, build
庫|こ|n2-996|storehouse
弱|よわ(い) じゃく|n5-692|weak
個|こ|n3-925|individual
島|しま とう|n4-436|island
恋|こい れん|n3-876|love, romance
針|はり しん|n3-1800|needle
根|こん ね|n3-1098|root
浴|あ(びる) よく|n5-33|bathe
純|じゅん|n3-1444|pure
被|ひ|n3-1811|suffer, cover
党|とう|n2-951|party, faction
凍|こお(る) とう|n3-910|freeze
接|せつ|n3-1490|touch, contact
混|ま(ぜる) こん|n3-1985|mix
乾|かわ(く) かん|n4-263|dry
清|せい きよ(い)|n3-265|clean, pure
祭|まつ(り) さい|n4-220|festival
貨|か|n3-1496|goods, currency
停|てい|n3-1544|stop, halt
郵|ゆう|n5-678|mail
掃|そう は(く)|n5-359|sweep
瓶|びん|n5-173|bottle
移|うつ(る) い|n4-579|move, shift
袋|ふくろ たい|n4-325|bag
域|いき|n3-1453|area, region
設|せつ もう(ける)|n3-293|set up, establish
採|さい と(る)|n3-1292|pick, adopt
温|あたた(かい) おん|n3-320|warm
詞|し|n3-1046|words, part of speech
筆|ひつ ふで|n5-95|brush, writing
替|か(える) たい|n4-601|replace, exchange
短|みじか(い) たん|n5-637|short
換|かん か(える)|n3-884|exchange
順|じゅん|n3-125|order, obey
量|りょう はか(る)|n3-1169|amount, measure
減|へ(る) げん|n3-1919|decrease
象|しょう ぞう|n3-1367|elephant, image
極|きょく きわ(める)|n2-1568|extreme, pole
測|はか(る) そく|n3-1752|measure
税|ぜい|n3-264|tax
湯|ゆ とう|n4-638|hot water
植|う(える) しょく|n4-593|plant
敬|けい うやま(う)|n3-1349|respect
湿|しつ しめ(る)|n3-58|damp, moist
階|かい|n5-147|floor, stairs
普|ふ|n4-491|general, ordinary
畳|たたみ じょう|n4-136|tatami mat, fold
復|ふく|n4-607|restore, again
超|ちょう こ(える)|n3-906|exceed, super-
補|ほ おぎな(う)|n2-276|supplement
装|そう よそお(う)|n3-1321|dress, equip
童|どう|n3-1587|child
鉄|てつ|n3-1561|iron
農|のう|n3-1711|farming, agriculture
蒸|じょう む(す)|n3-1034|steam
準|じゅん|n3-212|standard, semi-
詰|つ(める)|n3-1530|pack, stuff
溶|と(ける) よう|n3-1604|melt, dissolve
塩|しお えん|n5-292|salt
裏|うら|n4-408|back, reverse
腰|こし|n3-923|waist, hip
照|しょう て(る)|n3-2024|shine, compare
勢|せい いきお(い)|n2-733|force, energy
損|そん そこ(なう)|n3-1348|loss, damage
算|さん|n3-829|calculate
領|りょう|n3-1373|territory
境|きょう さかい|n3-668|boundary, border
管|かん くだ|n3-687|pipe, manage
複|ふく|n4-65|double, multiple
綿|めん わた|n4-652|cotton
層|そう|n3-398|layer
憎|にく(む) ぞう|n2-1296|hate
線|せん|n4-178|line
課|か|n4-83|lesson, section
賞|しょう|n3-155|prize, reward
劇|げき|n3-838|drama, play
編|へん あ(む)|n2-1539|knit, edit
輪|りん わ|n3-1189|wheel, ring
輸|ゆ|n4-429|transport
薄|うす(い) はく|n5-78|thin, weak
講|こう|n4-474|lecture
績|せき|n3-273|achievement
額|がく ひたい|n3-769|amount, forehead
競|きょう きそ(う)|n4-639|compete
丁|ちょう|n4-137|town block, polite
士|し|n3-2084|man, samurai
句|く|n3-1087|phrase, verse
弁|べん|n5-131|speech, valve
仮|か かり|n5-572|temporary, fake
旬|じゅん|n2-1105|ten-day period
応|おう|n3-490|respond, apply
伯|はく|n5-128|older uncle, count
我|が われ|n3-1204|self, ego
攻|こう せ(める)|n3-888|attack
妙|みょう|n3-1835|strange, exquisite
志|し こころざし|n3-373|will, aim
系|けい|n2-533|system, lineage
価|か あたい|n3-1841|price, value
叔|しゅく|n5-110|uncle, aunt
房|ぼう ふさ|n4-486|bunch, chamber
典|てん|n4-228|ceremony, classic
邪|じゃ|n5-163|evil, wicked
拡|かく|n3-590|expand
免|めん|n3-1057|excuse, exempt
為|い ため|n2-427|do, sake
故|こ|n4-226|reason, old, late
保|ほ たも(つ)|n3-2116|keep, protect
級|きゅう|n2-581|grade, class
独|どく ひと(り)|n3-1602|alone, independent
看|かん|n2-446|watch, nurse
悔|くや(しい) かい|n3-797|regret
素|そ す|n3-1131|plain, element
振|ふ(る) しん|n3-1903|wave, shake
案|あん|n3-1540|plan, idea
修|しゅう|n3-107|study, repair
射|しゃ い(る)|n4-526|shoot
展|てん|n4-518|exhibit, unfold
従|したが(う) じゅう|n3-47|follow, obey
恵|え めぐ(む)|n3-1456|blessing, favor
梅|うめ ばい|n3-1532|plum
扇|せん おうぎ|n2-987|fan
張|ちょう は(る)|n4-156|stretch, insist
訳|やく わけ|n4-634|translate, reason
基|き もと|n3-724|base, foundation
視|し|n3-2012|look, regard
率|りつ ひき(いる)|n2-367|rate, lead
異|こと(なる) い|n3-934|different, unusual
粗|そ あら(い)|n3-1340|rough, coarse
授|じゅ|n3-750|teach, grant
釣|つ(る)|n4-360|fishing
盛|さか(ん) せい|n4-104|prosperous
陰|いん かげ|n4-636|shade, yin
唯|ゆい ただ|n3-1103|only, sole
勘|かん|n3-675|intuition
第|だい|n3-46|number, ordinal
帳|ちょう|n2-1187|notebook
結|けつ むす(ぶ)|n3-842|tie, result
統|とう|n3-1569|unite, govern
評|ひょう|n3-1845|criticize, comment
属|ぞく|n3-773|belong
棚|たな|n4-651|shelf
隊|たい|n3-820|squad, group
筋|きん すじ|n3-776|muscle, line
就|しゅう つ(く)|n3-95|take a job, settle
裁|さい さば(く)|n3-967|judge, tailor
診|しん み(る)|n3-191|examine, diagnose
焦|しょう こ(げる)|n2-844|burn, impatient
嫌|きら(い) いや|n5-208|dislike
暖|あたた(かい) だん|n5-19|warm
節|せつ ふし|n3-1297|season, joint
義|ぎ|n3-108|justice, meaning
遣|けん つか(う)|n2-635|send, use
飾|かざ(る) しょく|n4-149|decorate
微|び|n3-1955|slight, tiny
傷|しょう きず|n3-708|wound, injury
献|けん|n3-889|offer, contribute
製|せい|n3-281|manufacture
障|しょう|n4-158|obstacle, hinder
態|たい|n3-1372|condition, attitude
端|たん はし|n2-983|edge, tip
酸|さん|n3-17|acid, sour
磁|じ|n3-2007|magnet, porcelain
器|き うつわ|n3-625|container, device
締|し(める) てい|n5-309|tighten, tie
標|ひょう|n3-1066|mark, sign
養|よう やしな(う)|n3-472|raise, nourish
儀|ぎ|n3-509|ceremony
敷|し(く)|n2-725|spread, lay
影|えい かげ|n3-469|shadow
盤|ばん|n2-467|board, tray
激|はげ(しい) げき|n3-1759|intense, violent
整|せい ととの(える)|n3-285|arrange, put in order
興|きょう|n4-329|interest, rise
操|そう|n3-1318|operate, manipulate
謡|よう|n3-649|song, chant
膨|ふく(らむ) ぼう|n2-1472|swell
縮|しゅく ちぢ(む)|n2-806|shrink
擦|さつ す(る)|n2-1587|rub, scrape
騒|さわ(ぐ) そう|n4-463|noisy, make noise
鏡|かがみ きょう|n5-657|mirror
離|はな(れる) り|n3-1788|separate
繰|く(る)|n3-805|reel, repeat
響|ひび(く) きょう|n2-1442|echo, affect
魔|ま|n4-369|demon, evil spirit
驚|おどろ(く) きょう|n4-234|surprise
鑑|かん|n2-911|judge, model
剥|む(く) は(がす)|n3-1031|peel
頃|ころ|n4-617|time, about
溜|た(まる)|n3-1433|accumulate, collect
繋|つな(がる)|n3-1522|connect, tie
`;
