// 추천 기준 초안. 숫자는 모두 피터 검토 전 값이다. 고칠 때는 RULES 만 바꾼다.
const RULES = {
  speed: {
    s1: { label: '150m 이하', sub: '33m/s 이하', cpm: 190, weight: 46 },
    s2: { label: '150~180m', sub: '33~38m/s', cpm: 210, weight: 52 },
    s3: { label: '180~205m', sub: '38~42m/s', cpm: 230, weight: 57 },
    s4: { label: '205~230m', sub: '42~47m/s', cpm: 250, weight: 63 },
    s5: { label: '230m 이상', sub: '47m/s 이상', cpm: 265, weight: 70 },
  },
  tempo: {
    soft: { label: '부드럽고 느긋하게', cpm: -5 },
    mid: { label: '보통', cpm: 0 },
    hard: { label: '빠르고 강하게', cpm: 8 },
  },
  // 구질을 샤프트로 고친다는 근거를 찾지 못해 추천에는 쓰지 않고 상담 문자에만 넣는다
  shape: {
    slice: { label: '오른쪽으로 휜다', sub: '슬라이스 (오른손 기준)', cpm: 0 },
    straight: { label: '대체로 똑바로', cpm: 0 },
    hook: { label: '왼쪽으로 휜다', sub: '훅 (오른손 기준)', cpm: 0 },
  },
  height: {
    low: { label: '너무 낮다', kick: 1 },
    ok: { label: '적당하다', kick: null },
    high: { label: '너무 높다', kick: 3 },
  },
  current: {
    w40: { label: '40g대', weight: 46 },
    w50: { label: '50g대', weight: 55 },
    w60: { label: '60g대', weight: 65 },
    w70: { label: '70g대', weight: 74 },
    unknown: { label: '잘 모르겠다', weight: null },
  },
  feel: {
    light: { label: '가볍다', weight: 6 },
    ok: { label: '적당하다', weight: 0 },
    heavy: { label: '무겁다', weight: -6 },
  },
};
const KICK = { Low: 1, 'Low-Mid': 1.5, Mid: 2, 'Mid-High': 2.5, High: 3 };

function target(a) {
  const base = RULES.speed[a.speed];
  const now = RULES.current[a.current].weight;
  return {
    cpm: base.cpm + RULES.tempo[a.tempo].cpm + RULES.shape[a.shape].cpm,
    // 지금 무게를 알면 느낌을 더한 값과 비거리 기준 무게의 가운데를 쓴다
    weight: now === null ? base.weight : (base.weight + now + RULES.feel[a.feel].weight) / 2,
    kick: RULES.height[a.height].kick,
  };
}

function recommend(a, shafts) {
  const t = target(a);
  const scored = shafts.map((s) => ({
    ...s,
    score: Math.abs(s.cpm - t.cpm) / 10
      + (Math.abs(s.weight - t.weight) / 5) * 0.8
      + (t.kick === null ? 0 : Math.abs(KICK[s.kick] - t.kick) * 0.5),
  })).sort((x, y) => x.score - y.score);
  // 라인만 다르고 제원이 사실상 같은 것(무게 차 3g 이내)은 한 장으로 묶는다
  const cards = [];
  for (const s of scored) {
    const same = cards.find((c) => c[0].model === s.model && c[0].cpm === s.cpm
      && c[0].torque === s.torque && Math.abs(c[0].weight - s.weight) <= 3);
    if (same) same.push(s);
    else cards.push([s]);
  }
  return { target: t, cards: cards.slice(0, 3) };
}

if (typeof module !== 'undefined') module.exports = { RULES, target, recommend };
