# 말나루

강을 따라 나루를 하나씩 건너며 영어와 일본어를 익히는 웹앱입니다. 서버와 빌드 과정이 없습니다.

## 열어 보기

`index.html`을 두 번 눌러도 학습은 됩니다. 설치, 오프라인 사용, 구글 드라이브 동기화는 웹 주소(https)나 `http://localhost`에서 열 때만 됩니다.

    npx http-server -p 8000     # 또는  py -m http.server 8000

그다음 브라우저에서 `http://localhost:8000`을 엽니다.

## 웹 주소

- 앱 주소: https://duulnet-dev.github.io/malnaru/
- 이 저장소에는 앱 코드만 있습니다. 학습 기록은 올라오지 않습니다.

## 구글 드라이브 연결

「정보, 창조 그리고 실천」 앱과 같은 방식입니다. 주소의 앞부분(`https://duulnet-dev.github.io`)이 같아서 그 앱의 구글 클라이언트 ID를 그대로 쓸 수 있고, 같은 브라우저에서는 ID가 저절로 채워집니다. 다른 기기에서는 기록 화면에 같은 ID를 한 번 넣어 주세요.

- 권한은 `drive.file` 하나입니다. 내 드라이브의 「말나루영어」 폴더에 기기마다 파일 하나를 두고, 읽어서 합칩니다.
- 기기에 먼저 저장하고, 바뀌면 약 1초 뒤 올리고, 화면이 켜진 동안 15초마다 변경을 확인합니다.
- 로그인은 약 한 시간 뒤 끊기지만, 화면을 누르면 조용히 다시 이어집니다.

## 세 과정

화면 위(PC는 왼쪽)의 단추로 영어, 일본어, 일본어 회화를 바꿉니다. 기록은 과정마다 따로 저장합니다. 기기에는 `malnaru:en`, `malnaru:ja`, `malnaru:talk`, 드라이브에는 `malnaru-en-…json`, `malnaru-ja-…json`, `malnaru-talk-…json`입니다.

일본어 회화는 장면 30개를 듣기, 따라 말하기, 바꿔 말하기, 역할 대화의 네 걸음으로 익힙니다. 한글 발음은 `LANG.hangul`이 읽는 법에서 자동으로 만듭니다.

일본어 글은 `私[わたし] は 学生[がくせい] です。`처럼 한자 뒤 `[ ]`에 읽는 법을 적고 낱말 사이를 띄웁니다. 드라마의 빈칸은 `{ }`입니다.

## 파일

| 파일 | 하는 일 |
|---|---|
| `js/content-en.js`, `content-en2~4.js` | 영어 코스 (단원 40, 레슨 160, 단어 1120, 문장 800) |
| `js/reading-en.js`, `reading-en2~3.js` | 독해 글 20편 |
| `js/drama-en.js` | 미니 드라마 「자정의 신청곡」 10화 |
| `js/kana-ja.js` | 히라가나와 가타카나 6단원 (레슨 24) |
| `js/content-ja.js`, `content-ja2.js` | 일본어 코스 (단원 20, 레슨 80, 단어 560, 문장 400) |
| `js/reading-ja.js`, `js/drama-ja.js` | 일본어 독해 글 10편, 미니 드라마 「비 오는 날의 식당」 8화 |
| `js/talk-ja.js`, `js/talk.js` | 일본어 회화 장면 30개, 회화 화면 |
| `js/lang.js`, `js/course.js` | 언어마다 다른 채점·읽는 법·소리, 고른 언어의 코스 쓰기 |
| `js/engine.js` | 문제 만들기, 채점, 복습 간격, 기록 합치기 |
| `js/store.js`, `js/sync.js` | 기기 저장, 드라이브 동기화 |
| `js/voice.js`, `js/art.js` | 소리와 말하기, 그림 |
| `js/runner.js`, `js/app.js` | 문제 풀이 화면, 나머지 화면 |

앱 파일을 새로 만들거나 이름을 바꾸면 `sw.js`의 목록에 넣고 `V` 값을 올려 주세요. 시험: `node --test test/engine.test.js test/ja.test.js test/talk.test.js`

모든 문장, 글, 그림은 이 앱을 위해 새로 만들었습니다.
