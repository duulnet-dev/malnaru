/* 고른 언어의 코스를 씁니다. 영어 자료는 처음부터 COURSE, READING, DRAMA에 들어 있습니다. */
if (LANG.id === 'talk') { window.COURSE = TALK.course; window.READING = []; window.DRAMA = { ep: [] }; }
else if (LANG.id === 'ja') { window.COURSE = JA.course; window.READING = JA.reading; window.DRAMA = JA.drama; }
document.documentElement.dataset.lang = LANG.id; document.title = '말나루 ' + LANG.title;
if (LANG.code === 'ja') { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+JP:wght@500;600;700&family=Klee+One:wght@600&display=swap'; document.head.append(l); }
