/* 독해 글 3. 형식은 reading-en.js와 같습니다. 모두 새로 쓴 글입니다. */
(function (root) {
root.READING.push(
{ id: 'bench', t: '노란 벤치', lv: 1, kind: '짧은 이야기', p: [
 ['There is a yellow bench | in the park | near my office. // 노란 벤치가 있다 | 공원에 | 우리 사무실 근처의.', 'An old man sits there | every day at noon. // 한 노인이 거기 앉는다 | 매일 정오에.', 'He always brings two sandwiches. // 그는 항상 샌드위치 두 개를 가져온다.'],
 ['One day, | I was sitting on the grass | without any lunch. // 어느 날 | 나는 잔디에 앉아 있었다 | 점심도 없이.', 'He held out | the second sandwich. // 그가 내밀었다 | 두 번째 샌드위치를.', '"I make two | because someone is always hungry," | he said. // “나는 두 개를 만들어요 | 누군가는 늘 배가 고프니까요,” | 그가 말했다.'],
 ['Now I bring two coffees. // 이제 나는 커피를 두 잔 가져간다.'] ],
 g: { bench: '벤치, 긴 의자', noon: '정오', brings: '가져온다', grass: '잔디', 'held out': '내밀었다', without: '~ 없이' },
 q: [['노인이 샌드위치를 두 개 가져오는 까닭은?', ['배고픈 사람에게 주려고', '두 개를 다 먹으려고', '친구와 약속이 있어서', '싸게 팔아서'], 5, '누군가는 늘 배가 고프기 때문이라고 노인이 직접 말해요.'],
 ['글쓴이는 처음에 어떤 상황이었나요?', ['점심이 없었다', '벤치에 앉아 있었다', '회의에 늦었다', '커피를 사고 있었다'], 3, 'without any lunch, 점심 없이 잔디에 앉아 있었어요.'],
 ['마지막 문장에서 알 수 있는 것은?', ['글쓴이가 받은 친절을 돌려준다', '글쓴이가 커피를 좋아한다', '노인이 이제 오지 않는다', '커피값이 내렸다'], 6, '커피 두 잔 중 한 잔은 노인의 것이라고 짐작할 수 있어요.']] },
{ id: 'rules', t: '수영장 안내문', lv: 1, kind: '안내문', p: [
 ['Welcome to Hill Street Pool. // 힐 스트리트 수영장에 오신 것을 환영합니다.', 'Please shower | before you enter the water. // 샤워해 주세요 | 물에 들어가기 전에.', 'Swimming caps are required, | but goggles are not. // 수영모는 꼭 써야 하지만 | 물안경은 쓰지 않아도 됩니다.'],
 ['Children under ten | must be with an adult | at all times. // 열 살 미만 어린이는 | 어른과 함께 있어야 합니다 | 항상.', 'Do not run | near the pool. // 뛰지 마세요 | 수영장 근처에서.', 'Food is allowed | only in the garden. // 음식은 허용됩니다 | 정원에서만.'],
 ['The pool closes | for cleaning | every first Monday. // 수영장은 문을 닫습니다 | 청소를 위해 | 매달 첫째 월요일에.'] ],
 g: { enter: '들어가다', caps: '모자', required: '필수인', goggles: '물안경', adult: '어른', allowed: '허용된', cleaning: '청소' },
 q: [['꼭 준비해야 하는 것은?', ['수영모', '물안경', '도시락', '수건'], 2, '수영모는 required, 물안경은 not이라고 했어요.'],
 ['여덟 살 어린이에 대한 규칙은?', ['항상 어른과 함께 있어야 한다', '수영장에 들어올 수 없다', '정원에만 있어야 한다', '월요일에만 올 수 있다'], 3, '열 살 미만은 항상 어른과 함께 있어야 해요.'],
 ['음식을 먹을 수 있는 곳은?', ['정원', '수영장 옆', '샤워실', '어디든지'], 5, 'only in the garden, 정원에서만 된다고 했어요.']] },
{ id: 'roommate', t: '냉장고 쪽지', lv: 2, kind: '주고받은 쪽지', p: [
 ['Dear whoever ate my yogurt, | it had my name on it. // 내 요구르트를 먹은 사람에게 | 거기엔 내 이름이 적혀 있었어.', 'It was also | three weeks old. // 게다가 그건 | 삼 주나 지난 거였어.', 'I was saving it | for a science project. // 나는 그걸 아껴 두고 있었어 | 과학 과제에 쓰려고.', 'I hope you are feeling well. // 몸은 괜찮길 바라.', '- Priya // - 프리야'],
 ['Dear Priya, | I am not feeling well. // 프리야에게 | 나 몸이 안 좋아.', 'I thought | it was a new flavor. // 나는 생각했어 | 새로운 맛인 줄로.', 'I will buy you another one, | and I will let it get old | for you. // 하나 새로 사 줄게 | 그리고 오래 묵혀 둘게 | 너를 위해.', '- Sam // - 샘'],
 ['Dear Sam, | that is the kindest | and strangest offer | I have ever had. // 샘에게 | 그건 가장 친절하고 | 가장 이상한 제안이야 | 내가 받아 본 것 중에.', 'There is ginger tea | on the stove. // 생강차가 있어 | 가스레인지 위에.', '- Priya // - 프리야'] ],
 g: { whoever: '누구든 ~한 사람', saving: '아껴 두는', project: '과제', flavor: '맛', strangest: '가장 이상한', offer: '제안', ginger: '생강', stove: '가스레인지' },
 q: [['프리야가 요구르트를 둔 까닭은?', ['과학 과제에 쓰려고', '아침에 먹으려고', '샘에게 주려고', '버리는 것을 잊어서'], 2, 'for a science project라고 적었어요.'],
 ['샘이 요구르트를 먹은 까닭은?', ['새로운 맛인 줄 알아서', '너무 배가 고파서', '프리야가 허락해서', '이름이 자기 것이라서'], 6, '상한 맛을 새로운 맛으로 착각했어요.'],
 ['마지막 쪽지에서 프리야의 태도는?', ['샘을 용서하고 돌봐 준다', '샘에게 더 화를 낸다', '이사를 가려고 한다', '돈을 돌려 달라고 한다'], 10, '아픈 샘을 위해 생강차를 끓여 두었어요.']] },
{ id: 'night', t: '야간 버스 기사', lv: 2, kind: '인터뷰', p: [
 ['Rosa has driven the night bus | for nineteen years. // 로사는 야간 버스를 운전해 왔다 | 십구 년 동안.', 'We asked her | what the city looks like | after midnight. // 우리는 그녀에게 물었다 | 도시가 어떤 모습인지 | 자정이 지나면.'],
 ['"People think | the night is empty," | she says. // “사람들은 생각해요 | 밤은 텅 비어 있다고,” | 그녀가 말한다.', '"It is not. | Nurses, bakers, and cleaners | are my regular passengers. // “그렇지 않아요. | 간호사, 제빵사, 청소하는 사람들이 | 제 단골 승객이에요.', 'They keep the morning ready | for everyone else." // 그들이 아침을 준비해 두지요 | 다른 모든 사람을 위해.”'],
 ['Does she ever feel lonely? // 외로울 때는 없을까?', '"Sometimes. | But one baker | leaves warm bread | on my seat every Friday. // “가끔은요. | 하지만 한 제빵사가 | 따뜻한 빵을 두고 가요 | 금요일마다 제 자리에.', 'We have never said more | than good morning." // 우리는 그 이상 말해 본 적이 없어요 | 좋은 아침이라는 인사 말고는.”'] ],
 g: { driven: '운전해 온', midnight: '자정', empty: '텅 빈', regular: '단골의, 늘 오는', passengers: '승객들', ready: '준비된', lonely: '외로운', seat: '자리' },
 q: [['로사가 바로잡고 싶은 사람들의 생각은?', ['밤에는 아무도 없다는 생각', '버스가 늘 늦는다는 생각', '제빵사가 게으르다는 생각', '밤이 위험하다는 생각'], 2, '사람들은 밤이 비었다고 생각하지만 그렇지 않다고 해요.'],
 ['로사의 승객들이 하는 일은 무엇에 빗대어졌나요?', ['모두의 아침을 준비하는 일', '도시를 잠재우는 일', '버스를 고치는 일', '밤을 밝히는 등불'], 4, 'They keep the morning ready라고 표현했어요.'],
 ['제빵사와 로사의 관계로 알맞은 것은?', ['말은 적지만 마음을 나눈다', '오래된 가족이다', '서로 모르는 사이다', '금요일마다 다툰다'], 6, '인사 말고는 나눈 말이 없지만 매주 빵을 두고 가요.']] },
{ id: 'marathon', t: '꼴찌의 기록', lv: 2, kind: '짧은 기사', p: [
 ['The last runner | crossed the finish line | at 9:40 p.m. // 마지막 주자가 | 결승선을 넘었다 | 밤 9시 40분에.', 'By then, | the winner had already | gone home, eaten, and slept. // 그때쯤 | 우승자는 이미 | 집에 가서 먹고 자고 있었다.'],
 ['Daniel Cho, 71, | had promised his wife | that he would finish. // 일흔한 살 대니얼 조는 | 아내에게 약속했었다 | 완주하겠다고.', 'She had run the same race | every year | until she became ill. // 아내는 같은 대회를 뛰었다 | 매년 | 병이 들기 전까지.'],
 ['The race had officially closed | at six. // 대회는 공식적으로 끝났다 | 여섯 시에.', 'But forty volunteers | refused to leave. // 하지만 자원봉사자 마흔 명이 | 떠나기를 거부했다.', 'They lined up | with their phone lights on | and made a new finish line. // 그들은 줄지어 섰다 | 휴대전화 불을 켜고 | 그리고 새 결승선을 만들었다.'],
 ['"I was slow," Cho said, | "but I was not alone." // “나는 느렸어요,” 조 씨가 말했다 | “하지만 혼자가 아니었어요.”'] ],
 g: { crossed: '넘었다', 'finish line': '결승선', promised: '약속했다', ill: '아픈', officially: '공식적으로', volunteers: '자원봉사자들', refused: '거부했다', alone: '혼자인' },
 q: [['대니얼 조가 달린 까닭은?', ['아내와 한 약속 때문에', '상금을 타려고', '의사가 권해서', '기록을 세우려고'], 2, '완주하겠다고 아내에게 약속했다고 나와요.'],
 ['여섯 시가 지난 뒤 자원봉사자들은?', ['남아서 불빛으로 결승선을 만들었다', '모두 집에 돌아갔다', '조 씨를 차에 태웠다', '우승자를 축하했다'], 6, '떠나기를 거부하고 휴대전화 불빛으로 결승선을 만들었어요.'],
 ['두 번째 문장은 무엇을 보여 주나요?', ['조 씨가 얼마나 늦게 들어왔는지', '우승자가 얼마나 게으른지', '대회가 얼마나 짧았는지', '음식이 얼마나 맛있었는지'], 1, '우승자가 이미 자고 있었다는 말로 시간 차이를 보여 줘요.']] },
{ id: 'warm', t: '도시의 밤은 왜 더울까', lv: 3, kind: '설명하는 글', p: [
 ['On a summer night, | a city can be several degrees warmer | than the countryside around it. // 여름밤에 | 도시는 몇 도 더 따뜻할 수 있다 | 주변 시골보다.', 'The reason | is under your feet. // 그 이유는 | 당신의 발밑에 있다.'],
 ['All day long, | roads and concrete walls | store heat from the sun. // 하루 종일 | 도로와 콘크리트 벽은 | 태양의 열을 저장한다.', 'After dark, | they slowly let it go, | like a stone | taken from a fire. // 어두워지면 | 그것들은 천천히 열을 내보낸다 | 돌처럼 | 불에서 꺼낸.', 'Fields and forests | do the opposite. // 들과 숲은 | 정반대로 한다.', 'Plants release water | into the air, | and this cools everything nearby. // 식물은 물을 내보내고 | 공기 중으로 | 이것이 가까운 모든 것을 식힌다.'],
 ['Some cities | are now painting roofs white | and planting trees along busy streets. // 어떤 도시들은 | 이제 지붕을 하얗게 칠하고 | 붐비는 거리를 따라 나무를 심고 있다.', 'White surfaces | send sunlight back, | and shade keeps the ground cool. // 하얀 표면은 | 햇빛을 되돌려 보내고 | 그늘은 땅을 시원하게 지켜 준다.', 'A tree, | it turns out, | is a very quiet | air conditioner. // 나무는 | 알고 보면 | 아주 조용한 | 에어컨이다.'] ],
 g: { degrees: '도(온도 단위)', countryside: '시골', store: '저장하다', opposite: '정반대', release: '내보내다', cools: '식힌다', roofs: '지붕들', surfaces: '표면들', shade: '그늘' },
 q: [['도시의 밤이 더운 주된 까닭은?', ['도로와 벽이 낮에 저장한 열을 내보내서', '사람들이 늦게까지 일해서', '바람이 전혀 불지 않아서', '달빛이 강해서'], 3, '낮 동안 저장한 열을 어두워진 뒤 천천히 내보낸다고 해요.'],
 ['식물이 주변을 식히는 방법은?', ['물을 공기 중으로 내보낸다', '열을 저장한다', '햇빛을 되돌려 보낸다', '바람을 막는다'], 5, 'Plants release water into the air라고 설명해요.'],
 ['마지막 문장에서 나무를 에어컨에 빗댄 까닭은?', ['소리 없이 주변을 시원하게 해서', '전기를 많이 써서', '값이 비싸서', '건물 안에 두어서'], 8, '그늘과 물로 조용히 온도를 낮춰 준다는 뜻이에요.']] },
{ id: 'choice', t: '잼이 너무 많을 때', lv: 3, kind: '생각하는 글', p: [
 ['Imagine a shop | with six kinds of jam | and another with sixty. // 가게를 상상해 보자 | 잼이 여섯 가지 있는 | 그리고 예순 가지 있는 다른 가게를.', 'Which one makes you happier? // 어느 쪽이 당신을 더 행복하게 할까?', 'Most of us would say | the second. // 우리 대부분은 말할 것이다 | 두 번째라고.'],
 ['However, | more choice | can mean more work. // 하지만 | 선택이 많다는 것은 | 일이 많다는 뜻일 수 있다.', 'You compare labels, | worry about picking badly, | and go home wondering | about the other fifty-nine. // 라벨을 비교하고 | 잘못 고를까 걱정하고 | 궁금해하며 집에 간다 | 나머지 쉰아홉 가지를.'],
 ['This does not mean | that choice is bad. // 이것은 뜻하지 않는다 | 선택이 나쁘다고.', 'It means that attention is limited, | and we should spend it | on decisions that matter. // 주의력에는 한계가 있으며 | 우리는 그것을 써야 한다는 뜻이다 | 중요한 결정에.', 'For everything else, | try a simple rule: | choose the first one | that is good enough. // 나머지 모든 것에는 | 단순한 규칙을 써 보라 | 첫 번째 것을 고르라 | 충분히 괜찮은.'] ],
 g: { imagine: '상상하다', compare: '비교하다', labels: '라벨, 상표', worry: '걱정하다', wondering: '궁금해하는', attention: '주의력', limited: '한정된', decisions: '결정들' },
 q: [['글쓴이가 말하는 선택이 많을 때의 문제는?', ['비교하고 걱정하는 데 힘이 든다', '값이 비싸진다', '맛이 나빠진다', '가게가 붐빈다'], 4, '라벨을 비교하고, 걱정하고, 나머지를 궁금해한다고 해요.'],
 ['글쓴이가 권하는 규칙은?', ['충분히 괜찮은 첫 번째 것을 고르기', '가장 싼 것을 고르기', '모두 하나씩 사 보기', '남에게 맡기기'], 7, 'choose the first one that is good enough라고 했어요.'],
 ['글쓴이의 생각과 다른 것은?', ['선택은 언제나 나쁘다', '주의력에는 한계가 있다', '중요한 결정에 힘을 써야 한다', '많은 선택이 부담이 될 수 있다'], 5, '선택이 나쁘다는 뜻은 아니라고 분명히 말해요.']] },
{ id: 'silence', t: '말이 사라질 때', lv: 3, kind: '설명과 의견', p: [
 ['About seven thousand languages | are spoken today. // 약 칠천 개의 언어가 | 오늘날 쓰인다.', 'Many of them | have fewer than a thousand speakers, | and most of those speakers | are old. // 그중 다수는 | 말하는 사람이 천 명도 안 되고 | 그 사람들 대부분은 | 나이가 많다.'],
 ['When a language disappears, | we lose more than words. // 언어가 사라질 때 | 우리는 단어 이상을 잃는다.', 'A fishing village | may have twenty names | for the color of the sea, | each one a warning | or a promise. // 어촌에는 | 스무 개의 이름이 있을지 모른다 | 바다 색깔을 부르는 | 하나하나가 경고이거나 | 약속인.', 'Without the names, | the knowledge goes too. // 그 이름이 없으면 | 지식도 사라진다.'],
 ['Some people argue | that one shared language | would make life easier. // 어떤 사람들은 주장한다 | 하나의 공통 언어가 | 삶을 더 쉽게 만들 것이라고.', 'Perhaps it would. // 아마 그럴 것이다.', 'But learning a new language | does not require | giving up the old one. // 하지만 새 언어를 배우는 일은 | 요구하지 않는다 | 옛 언어를 버리는 것을.', 'The mind has room | for more than one sea. // 마음에는 자리가 있다 | 하나보다 많은 바다를 위한.'] ],
 g: { speakers: '말하는 사람들', disappears: '사라진다', village: '마을', warning: '경고', knowledge: '지식', argue: '주장하다', shared: '함께 쓰는', require: '요구하다', room: '자리, 여유' },
 q: [['바다 색깔의 이름을 예로 든 까닭은?', ['말에 삶의 지식이 담겨 있음을 보여 주려고', '바다가 아름답다고 말하려고', '어촌이 가난하다고 알리려고', '색깔 이름을 가르치려고'], 4, '이름이 없으면 지식도 사라진다고 이어서 설명해요.'],
 ['공통 언어에 대한 글쓴이의 태도는?', ['편할 수 있지만 옛 언어를 버릴 필요는 없다', '절대로 필요 없다', '당장 하나로 합쳐야 한다', '생각해 본 적이 없다'], 7, '편할 수 있다고 인정한 뒤 But으로 자기 주장을 해요.'],
 ['마지막 문장의 바다가 뜻하는 것은?', ['언어', '물고기', '여행', '기억력 시험'], 8, '사람은 여러 언어를 함께 품을 수 있다는 비유예요.']] }
);
})(typeof window === 'undefined' ? global : window);
