const QUESTIONS = [
  ['speed', '드라이버가 보통 얼마나 나가나요?', '굴러간 거리를 뺀, 공이 떠서 간 거리입니다.<br>오른쪽은 헤드 스피드입니다.'],
  ['tempo', '스윙은 어떤 편인가요?'],
  ['shape', '공이 주로 어느 쪽으로 가나요?'],
  ['height', '공 높이는 어떤가요?'],
  ['current', '지금 쓰는 샤프트 무게는요?', '샤프트에 적힌 숫자가 5로 시작하면 보통 50g대입니다.'],
  ['feel', '그 무게가 어떻게 느껴지나요?'],
];
const KICK_KO = { Low: '낮음', 'Low-Mid': '중간보다 낮음', Mid: '중간', 'Mid-High': '중간보다 높음', High: '높음' };
const form = document.getElementById('form');
const result = document.getElementById('result');
const won = (n) => n.toLocaleString('ko-KR') + '원';

form.innerHTML = QUESTIONS.map(([key, title, help], i) => `
  <fieldset id="q-${key}" ${key === 'feel' ? 'hidden' : ''}>
    <legend>${key === 'feel' ? '' : `<b>${i + 1}</b>`}${title}</legend>${help ? `<p class="help">${help}</p>` : ''}
    <div class="opts">${Object.entries(RULES[key]).map(([v, o]) => `
      <label><input type="radio" name="${key}" value="${v}"><span>${o.label}${o.sub ? `<small>${o.sub}</small>` : ''}</span></label>`).join('')}
    </div>
    <p class="err" hidden>하나를 골라 주세요</p>
  </fieldset>`).join('') + '<button type="submit">추천 보기</button>';

const read = () => Object.fromEntries(new FormData(form));
const needsFeel = (a) => a.current && a.current !== 'unknown';

form.addEventListener('change', (e) => {
  document.getElementById('q-feel').hidden = !needsFeel(read());
  e.target.closest('fieldset').querySelector('.err').hidden = true;
  result.hidden = true; // 답을 바꾸면 옛 결과를 남기지 않는다
});

// 25종의 범위 위에 이 샤프트(점)와 내게 맞는 값(세로선)을 함께 보여 준다
function scale(label, key, unit, value, want) {
  const all = SHAFTS.map((s) => s[key]);
  const lo = Math.min(...all), hi = Math.max(...all);
  const at = (v) => Math.max(0, Math.min(100, ((v - lo) / (hi - lo)) * 100));
  return `<div class="scale"><p><span>${label}</span><b>${value}${unit}</b></p>
    <div class="track"><i class="want" style="left:${at(want)}%"></i><i class="dot" style="left:${at(value)}%"></i></div>
    <p class="ends"><span>${key === 'cpm' ? '부드러움' : '가벼움'}</span><span>내 기준 ${Math.round(want)}${unit}</span><span>${key === 'cpm' ? '단단함' : '무거움'}</span></p></div>`;
}

function reasons(a, t, s) {
  const near = (d, lim, up, down) => (Math.abs(d) <= lim ? null : d > 0 ? up : down);
  const c = near(s.cpm - t.cpm, 5, '조금 단단합니다', '조금 부드럽습니다');
  const w = near(s.weight - t.weight, 3, '조금 무겁습니다', '조금 가볍습니다');
  const r = [c ? `비거리와 스윙으로 본 기준보다 ${c}.` : '비거리와 스윙에 맞는 강도입니다.',
    w ? `기준 무게보다 ${w}.` : '무게도 기준에 가깝습니다.'];
  const k = { Low: 1, 'Low-Mid': 1, 'Mid-High': 3, High: 3 }[s.kick];
  if (t.kick === 1 && k === 1) r.push('킥포인트가 낮은 편이라 공을 띄우는 데 유리합니다.');
  if (t.kick === 3 && k === 3) r.push('킥포인트가 높은 편이라 공이 뜨는 것을 눌러 줍니다.');
  return r;
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const a = read();
  const missing = QUESTIONS.map((q) => q[0]).filter((k) => !a[k] && (k !== 'feel' || needsFeel(a)));
  missing.forEach((k) => { document.querySelector(`#q-${k} .err`).hidden = false; });
  if (missing.length) { document.getElementById(`q-${missing[0]}`).scrollIntoView({ behavior: 'smooth' }); return; }

  const { target: t, cards } = recommend(a, SHAFTS);
  const names = cards.map((c) => c.map((s) => `${s.line} ${s.model}`).join(' / '));
  const answers = QUESTIONS.filter(([k]) => k !== 'feel' || needsFeel(a))
    .map(([k]) => RULES[k][a[k]].label).join(', ');
  const sms = `[샤프트 상담]\n내 답: ${answers}\n추천: ${names.join(', ')}\n쓰는 헤드: `;

  result.innerHTML = `<h2>이 샤프트부터<br>쳐 보세요</h2>` + cards.map((c, i) => {
    const s = c[0];
    return `<article class="${i ? '' : 'first'}">
      <div class="bar">${c.map((x) => `<i style="background:${LINES[x.line].color}"></i>`).join('')}</div>
      <p class="rank">${i ? `다른 후보 ${i}` : '가장 가까운 샤프트'}</p>
      <h3>${s.model}</h3>
      <ul class="lines">${c.map((x) => `<li><b>${x.line} ${x.model}</b><span>${won(LINES[x.line].price)}</span><small>${LINES[x.line].note}</small></li>`).join('')}</ul>
      ${scale('강도 CPM', 'cpm', '', s.cpm, t.cpm)}${scale('무게', 'weight', 'g', s.weight, t.weight)}
      <p class="spec"><span>토크</span><b>${s.torque.toFixed(1)}</b></p>
      <p class="spec"><span>킥포인트</span><b>${KICK_KO[s.kick]}</b></p>
      <ul class="why">${reasons(a, t, s).map((x) => `<li>${x}</li>`).join('')}</ul>
    </article>`;
  }).join('') + `
    ${a.shape === 'straight' ? '' : '<p class="note">공이 휘는 것은 샤프트만으로 정하기 어려워 추천에 넣지 않았습니다. 상담 때 헤드와 스윙을 함께 봅니다.</p>'}
    <p class="note">입력한 답만으로 고른 후보입니다. 헤드와 길이에 따라 달라지므로 최종 선택은 시타나 상담 뒤에 정하세요.</p>
    <a class="cta" href="sms:01077713807?body=${encodeURIComponent(sms)}">이 결과로 문자 상담하기</a>
    <button type="button" class="cta sub" id="copy">상담 내용 복사</button>
    <a class="cta sub" href="tel:01077713807">전화하기 010-7771-3807</a>`;
  document.getElementById('copy').onclick = async (ev) => {
    try {
      await navigator.clipboard.writeText(sms);
      ev.target.textContent = '복사했습니다. 문자나 톡톡에 붙여 넣으세요';
    } catch {
      ev.target.textContent = '복사하지 못했습니다. 화면을 캡처해 보내 주세요';
    }
  };
  result.hidden = false;
  result.scrollIntoView({ behavior: 'smooth' });
  result.focus({ preventScroll: true });
});
