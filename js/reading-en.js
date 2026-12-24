/* 독해 글. 모두 새로 쓴 글입니다.
   p: 문단 > 문장 "영어 | 끊어 읽기 // 한국어 | 끊은 뜻", g: 낱말 풀이
   q: [질문, 보기들(첫 번째가 정답), 근거 문장 번호(0부터), 풀이] */
(function (root) {
root.READING = [
{ id: 'umbrella', t: '노란 우산', lv: 1, kind: '짧은 이야기', p: [
 ['It was raining | when Sora left the library. // 비가 오고 있었다 | 소라가 도서관을 나설 때.', 'She did not have an umbrella. // 소라에게는 우산이 없었다.', 'An old man | was standing by the door | with a yellow one. // 한 노인이 | 문 옆에 서 있었다 | 노란 우산을 들고.'],
 ['"Take it," | he said. | "My bus is already here." // “가져가요,” | 그가 말했다. | “내 버스는 벌써 왔거든.”', 'Sora wanted to say thank you, | but he was already gone. // 소라는 고맙다고 말하고 싶었지만 | 그는 이미 가고 없었다.'],
 ['The next week, | it rained again. // 그다음 주에 | 또 비가 왔다.', 'Sora saw a boy | at the same door, | looking up at the sky. // 소라는 한 남자아이를 보았다 | 같은 문 앞에서 | 하늘을 올려다보는.', 'She smiled | and held out the yellow umbrella. // 소라는 미소 지으며 | 노란 우산을 내밀었다.'] ],
 g: { library: '도서관', standing: '서 있는', already: '이미, 벌써', gone: '가고 없는', same: '같은', smiled: '미소 지었다', 'held out': '내밀었다' },
 q: [['노인은 왜 우산을 줄 수 있었나요?', ['버스가 와서 더는 필요 없었기 때문에', '우산이 두 개 있었기 때문에', '비가 그쳤기 때문에', '소라의 할아버지였기 때문에'], 3, '노인은 버스가 이미 왔다고 말했어요. 이제 비를 맞지 않아도 된다는 뜻이에요.'],
 ['남자아이는 왜 하늘을 보고 있었을까요?', ['우산이 없어 비를 걱정해서', '새를 구경하려고', '노인을 기다리느라', '별을 세느라'], 6, '비 오는 날 문 앞에 멈춰 하늘을 보는 모습은, 지난주 소라와 같은 처지임을 보여 줘요.'],
 ['이 이야기가 전하는 것은 무엇인가요?', ['받은 친절을 다른 사람에게 이어 준다', '우산은 늘 챙겨야 한다', '낯선 사람을 조심해야 한다', '도서관은 비를 피하기 좋다'], 7, '소라는 받은 우산을 같은 처지의 아이에게 건네요.']] },
{ id: 'notice', t: '엘리베이터 안내문', lv: 1, kind: '생활 안내문', p: [
 ['The elevator will be closed | on Thursday | from 9 a.m. to 2 p.m. // 엘리베이터를 쓸 수 없습니다 | 목요일에 | 오전 9시부터 오후 2시까지.', 'We are replacing an old part. // 오래된 부품을 교체합니다.'],
 ['Please use the stairs | during this time. // 계단을 이용해 주세요 | 이 시간 동안.', 'If you need help | with heavy bags, | call the front desk. // 도움이 필요하시면 | 무거운 짐에 | 안내 데스크로 전화하세요.', 'Deliveries will be kept | on the first floor | until the work is done. // 택배는 보관됩니다 | 1층에 | 작업이 끝날 때까지.'],
 ['Thank you | for your patience. // 감사합니다 | 양해해 주셔서.'] ],
 g: { elevator: '엘리베이터', replacing: '교체하는 중', part: '부품', stairs: '계단', during: '~ 동안', heavy: '무거운', deliveries: '배달물, 택배', kept: '보관된', until: '~할 때까지', patience: '참을성, 양해' },
 q: [['목요일 오후 1시에 5층으로 가려면 어떻게 해야 하나요?', ['계단을 이용한다', '엘리베이터를 탄다', '오후 9시까지 기다린다', '1층에서 표를 받는다'], 0, '오후 1시는 오전 9시와 오후 2시 사이라서 엘리베이터를 쓸 수 없어요.'],
 ['무거운 짐이 있는 사람은 무엇을 하면 되나요?', ['안내 데스크에 전화한다', '짐을 계단에 둔다', '택배로 다시 보낸다', '작업자에게 부탁한다'], 3, '안내 데스크로 전화하라고 했어요.'],
 ['공사 중에 온 택배는 어디에 있나요?', ['1층', '각 집 문 앞', '엘리베이터 안', '우체국'], 4, '작업이 끝날 때까지 1층에 보관해요.']] },
{ id: 'bakery', t: '새벽 빵집', lv: 2, kind: '인물 이야기', p: [
 ['Most people | on Mill Street | are asleep | at four in the morning. // 대부분의 사람들은 | 밀 스트리트의 | 잠들어 있다 | 새벽 네 시에.', 'Daniel is not. // 대니얼은 아니다.', 'By the time | the first bus passes, | he has already made | two hundred rolls. // ~할 때쯤이면 | 첫 버스가 지나갈 | 그는 이미 만들어 놓았다 | 롤빵 이백 개를.'],
 ['He did not plan | to become a baker. // 그는 계획하지 않았다 | 제빵사가 되려고.', 'He was an accountant | until his father got sick | and could not run the shop. // 그는 회계사였다 | 아버지가 병들 때까지 | 그래서 가게를 운영할 수 없게 될 때까지.', '"I told him | I would help for a month," | Daniel says. | "That was eleven years ago." // “아버지께 말씀드렸죠 | 한 달만 돕겠다고,” | 대니얼은 말한다. | “그게 11년 전이에요.”'],
 ['He still keeps | his old calculator | next to the oven. // 그는 여전히 둔다 | 예전 계산기를 | 오븐 옆에.', 'He says | it reminds him | that a different life was possible, | and that he chose this one. // 그는 말한다 | 계산기가 떠올리게 해 준다고 | 다른 삶도 가능했다는 것을 | 그리고 자신이 이 삶을 골랐다는 것을.'] ],
 g: { asleep: '잠든', 'by the time': '~할 때쯤에는', rolls: '롤빵', accountant: '회계사', run: '운영하다', calculator: '계산기', oven: '오븐', reminds: '떠올리게 하다', possible: '가능한', chose: '골랐다' },
 q: [['대니얼은 왜 빵집 일을 시작했나요?', ['아버지가 아파서', '회사에서 해고되어서', '어릴 때부터 꿈이어서', '회계 일이 지루해서'], 4, '아버지가 병들어 가게를 운영할 수 없게 됐어요.'],
 ['“That was eleven years ago”에 담긴 뜻은?', ['잠깐 도우려던 일이 인생이 되었다', '아버지와 11년째 연락이 없다', '한 달만 하고 그만두었다', '11년 뒤에 그만둘 계획이다'], 5, '한 달만 돕겠다고 했는데 11년이 지났다는 대비가 핵심이에요.'],
 ['계산기를 오븐 옆에 두는 이유는?', ['이 삶을 스스로 골랐음을 기억하려고', '빵값을 계산하려고', '아버지의 유품이라서', '회계사로 돌아가려고'], 7, '다른 삶도 가능했지만 이 삶을 골랐다는 것을 떠올리게 해 준다고 말해요.']] },
{ id: 'email', t: '일정을 바꾸는 이메일', lv: 2, kind: '업무 이메일', p: [
 ['Hi Jiwon, // 지원 님, 안녕하세요.', 'Thank you for sending the draft | so quickly. // 초안을 보내 주셔서 감사합니다 | 이렇게 빨리.', 'The design team likes the first two pages, | but they have some concerns | about the third. // 디자인팀은 처음 두 쪽을 마음에 들어 합니다 | 하지만 우려되는 점이 있습니다 | 세 번째 쪽에 대해.'],
 ['Would it be possible | to move our call | from Tuesday to Thursday? // 가능할까요 | 통화를 옮기는 것이 | 화요일에서 목요일로?', 'That would give them time | to write down their comments, | so you would not have to guess | what they mean. // 그러면 그분들에게 시간이 생깁니다 | 의견을 적을 | 그래서 짐작하지 않으셔도 됩니다 | 무슨 뜻인지.'],
 ['There is no need | to change anything yet. // 필요는 없습니다 | 아직 아무것도 고칠.', 'Best, | Hannah // 고맙습니다, | 해나 드림'] ],
 g: { draft: '초안', quickly: '빨리', concerns: '우려, 걱정되는 점', third: '세 번째', possible: '가능한', comments: '의견', guess: '짐작하다', mean: '뜻하다', need: '필요' },
 q: [['해나가 부탁하는 것은 무엇인가요?', ['통화를 목요일로 옮기기', '초안을 화요일까지 다시 보내기', '세 번째 쪽을 삭제하기', '디자인팀을 직접 만나기'], 3, '화요일 통화를 목요일로 옮길 수 있는지 물었어요.'],
 ['지원이 지금 해야 할 수정은?', ['아직 없다', '처음 두 쪽을 고친다', '세 번째 쪽을 다시 쓴다', '의견을 대신 적는다'], 5, '아직 아무것도 고칠 필요가 없다고 했어요.'],
 ['“they have some concerns”를 가장 잘 풀이한 것은?', ['마음에 걸리는 점이 있다는 부드러운 표현', '관심이 아주 많다는 칭찬', '회사에 큰일이 났다는 소식', '이해하지 못했다는 사과'], 2, '업무 이메일에서 concerns는 불만이나 문제를 부드럽게 말할 때 써요.']] },
{ id: 'octopus', t: '문어는 어떻게 숨을까', lv: 3, kind: '과학 글', p: [
 ['An octopus has no shell | and no bones, | so hiding is a matter of survival. // 문어에게는 껍데기도 없고 | 뼈도 없다 | 그래서 숨는 것은 생존의 문제다.', 'Its skin is covered | with tiny sacs of color | that open and close | in less than a second. // 피부는 덮여 있다 | 아주 작은 색소 주머니로 | 열리고 닫히는 | 1초도 안 되는 사이에.', 'By controlling them, | the animal can match | a rock, a patch of sand, | or a piece of coral. // 그것들을 조절해서 | 이 동물은 맞출 수 있다 | 바위나 모래밭, | 산호 조각에.'],
 ['Color, however, | is only half of the trick. // 그러나 색은 | 비결의 절반일 뿐이다.', 'An octopus can also push up | small bumps on its skin, | turning a smooth surface | into something that looks like seaweed. // 문어는 밀어 올릴 수도 있다 | 피부의 작은 돌기들을 | 그래서 매끈한 표면을 바꾼다 | 해초처럼 보이는 것으로.'],
 ['What makes this surprising | is that most octopuses | seem to be color-blind. // 이것이 놀라운 이유는 | 대부분의 문어가 | 색을 구별하지 못하는 것으로 보인다는 점이다.', 'Scientists are still debating | how an animal copies colors | that it may not see. // 과학자들은 여전히 논쟁하고 있다 | 어떻게 동물이 색을 따라 하는지 | 보지 못할지도 모르는.'] ],
 g: { shell: '껍데기', bones: '뼈', survival: '생존', sacs: '주머니', controlling: '조절하기', match: '맞추다, 어울리게 하다', patch: '작은 구역', coral: '산호', however: '그러나', trick: '비결, 속임수', bumps: '돌기', smooth: '매끈한', surface: '표면', seaweed: '해초', 'color-blind': '색을 구별하지 못하는', debating: '논쟁하는 중' },
 q: [['첫 문단에서 숨는 것이 중요한 이유로 든 것은?', ['몸을 지켜 줄 단단한 부분이 없어서', '헤엄이 느려서', '먹이가 부족해서', '바다가 어두워서'], 0, '껍데기도 뼈도 없다는 말이 so로 이어져 이유가 돼요.'],
 ['“Color is only half of the trick”의 나머지 절반은?', ['피부의 질감을 바꾸는 것', '먹물을 뿜는 것', '몸을 작게 줄이는 것', '빠르게 도망가는 것'], 4, '바로 다음 문장에서 피부 돌기를 세워 해초처럼 보이게 한다고 설명해요.'],
 ['과학자들이 아직 풀지 못한 것은?', ['색을 못 보는 듯한 문어가 색을 따라 하는 방법', '문어 피부에 색소 주머니가 있는지', '문어가 바위에 숨는 까닭', '산호의 색이 변하는 까닭'], 6, '마지막 문장의 how 이하가 논쟁의 내용이에요.']] },
{ id: 'quiet', t: '조용한 칸', lv: 3, kind: '의견 글', p: [
 ['Our city recently added | a quiet car to every train, | and I was against it at first. // 우리 도시는 최근에 추가했다 | 모든 열차에 조용한 칸을 | 그리고 나는 처음에 반대했다.', 'It seemed to me | that people who wanted silence | could simply wear headphones. // 내 생각에는 | 조용함을 원하는 사람들은 | 그냥 헤드폰을 쓰면 될 것 같았다.'],
 ['Then I spent a month | riding in it. // 그러다 한 달을 보냈다 | 그 칸을 타면서.', 'What I noticed | was not the lack of noise | but the way people behaved. // 내가 알아챈 것은 | 소음이 없다는 것이 아니라 | 사람들이 행동하는 방식이었다.', 'They lowered their bags gently. // 사람들은 가방을 살며시 내려놓았다.', 'They stepped aside | without being asked. // 그들은 비켜섰다 | 부탁받지 않아도.'],
 ['A rule about sound | had somehow become | a habit of paying attention to others. // 소리에 관한 규칙이 | 어느새 되어 있었다 | 다른 사람에게 마음을 쓰는 습관이.', 'I still think headphones are useful. // 나는 여전히 헤드폰이 쓸모 있다고 생각한다.', 'But they only protect me from you; | they do not make me | any kinder to you. // 하지만 헤드폰은 당신에게서 나를 지켜 줄 뿐 | 나를 만들지는 않는다 | 당신에게 조금이라도 더 친절하게.'] ],
 g: { recently: '최근에', against: '~에 반대하는', silence: '침묵, 조용함', simply: '그저', noticed: '알아챘다', lack: '없음, 부족', behaved: '행동했다', lowered: '내려놓았다', gently: '살며시', 'stepped aside': '비켜섰다', somehow: '어떻게든, 어느새', attention: '주의, 관심', protect: '지키다', kinder: '더 친절한' },
 q: [['글쓴이의 생각은 어떻게 바뀌었나요?', ['반대했다가 가치를 인정하게 되었다', '찬성했다가 반대하게 되었다', '처음부터 끝까지 반대했다', '관심이 없다가 화를 냈다'], 0, '처음에는 반대했지만 한 달 동안 타 본 뒤 좋은 변화를 발견했어요.'],
 ['글쓴이가 가장 인상 깊게 본 것은?', ['서로를 배려하는 행동', '완벽한 고요함', '깨끗한 좌석', '헤드폰을 쓴 사람들'], 3, 'not A but B 구조예요. 강조하는 것은 but 뒤의 행동 방식이에요.'],
 ['마지막 문장의 뜻에 가장 가까운 것은?', ['피하는 것과 배려하는 것은 다르다', '헤드폰은 귀에 해롭다', '헤드폰을 금지해야 한다', '친절한 사람은 음악을 듣지 않는다'], 8, '헤드폰은 나를 막아 줄 뿐, 남에게 친절해지게 하지는 않는다는 말이에요.']] }
];
})(typeof window === 'undefined' ? module.exports : window);
