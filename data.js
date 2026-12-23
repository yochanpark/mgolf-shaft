// 제원: 제조사 공식 표(dngolfshaft.com/shaft/feruga01.php), 2026-12-23 확인. 무게·CPM 은 ±2
// 가격: 엠골프피팅 상세페이지 규정 판매가
const LINES = {
  TSS: { price: 290000, color: '#e6007e', note: '세밀한 킥포인트·스펙 선택' },
  PBS: { price: 260000, color: '#d9a520', note: '경량·부드러운 Low~Mid 탄도' },
  NPS: { price: 260000, color: '#6fbf1f', note: '중량·낮은 토크·탄탄한 방향성' },
};
// [라인, 모델, 무게g, CPM, 토크, 킥포인트]
const SHAFTS = [
  ['TSS', '4L', 44, 185, 6.5, 'Low'], ['TSS', '4A', 46, 200, 6.0, 'Low'], ['TSS', '4R', 48, 210, 5.5, 'Low'],
  ['TSS', '4S', 50, 220, 5.5, 'Low-Mid'], ['TSS', '5R1', 55, 225, 5.0, 'Low-Mid'], ['TSS', '5S', 56, 230, 4.3, 'Low-Mid'],
  ['TSS', '5SS', 58, 245, 3.7, 'Mid'], ['TSS', '5X', 60, 255, 3.7, 'Mid'], ['TSS', '6S', 66, 255, 3.5, 'Mid-High'],
  ['TSS', '6X', 69, 265, 3.5, 'High'], ['TSS', '7S', 73, 265, 3.2, 'High'], ['TSS', '7X', 76, 275, 3.2, 'High'],
  ['PBS', '4L', 45, 185, 6.5, 'Low'], ['PBS', '4A', 47, 200, 6.0, 'Low'], ['PBS', '4R', 49, 210, 5.5, 'Low'],
  ['PBS', '4S', 51, 220, 5.5, 'Low-Mid'], ['PBS', '5R1', 57, 225, 5.0, 'Low-Mid'], ['PBS', '5S', 59, 230, 4.3, 'Low-Mid'],
  ['PBS', '5X', 61, 240, 4.2, 'Mid'],
  ['NPS', '5S', 61, 245, 3.7, 'Mid'], ['NPS', '5X', 62, 255, 3.7, 'Mid'], ['NPS', '6S', 67, 255, 3.5, 'Mid-High'],
  ['NPS', '6X', 69, 265, 3.5, 'High'], ['NPS', '7S', 73, 265, 3.2, 'High'], ['NPS', '7X', 76, 275, 3.2, 'High'],
].map(([line, model, weight, cpm, torque, kick]) => ({ line, model, weight, cpm, torque, kick }));

if (typeof module !== 'undefined') module.exports = { LINES, SHAFTS };
