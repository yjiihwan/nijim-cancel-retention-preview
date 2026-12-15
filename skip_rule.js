// v1.7 쉬어가기(2번 제안) 기회 판정 — 실서비스에서는 서버가 한다(README_SPEC 5-5).
// 손님 화면에는 이 규칙·주기·다음 가능일을 보여 주지 않는다(형 12-15 확정). 이 파일 값은 조작판·센터 화면용.
'use strict';
// 연속 구독이 끊긴 것으로 치는 일 / 끊김이 아닌 일(기록은 하되 새로 채워지는 날에 영향 없음)
const SKIP_BREAK_TYPES = ['refund', 'partial_refund', 'ended', 'resubscribed'];
const SKIP_NOBREAK_TYPES = ['center_pause', 'center_extend', 'retention_skip', 'cancel_withdrawn'];
const EVENT_NAME = { refund: '환불', partial_refund: '부분환불', ended: '구독 해지(종료)', resubscribed: '다시 가입', center_pause: '센터 휴회', center_extend: '센터 기간 추가', retention_skip: '쉬어가기로 쉼', cancel_withdrawn: '해지 예약 철회' };
// 2월 29일 기준일은 평년에 2월 28일로
function addYears(ymd, n) {
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(Date.UTC(y + n, m - 1, d));
  if (dt.getUTCDate() !== d) dt.setUTCDate(0);
  return dt.toISOString().slice(0, 10);
}
// hist = { start: 지금 구독 시작일, events: [{ type, date }] } · usedAt = 이 상품에서 쉬어가기 제안이 마지막으로 뜬 날(없으면 null) · today = 'YYYY-MM-DD'
// 기준일 = 지금 구독 시작일과 끊김 기록 날짜 중 가장 늦은 날. 기준일 + 1년, + 2년 … 이 되는 날마다 기회가 1번으로 다시 채워진다(쌓이지 않음).
function skipChance(hist, usedAt, today) {
  const breaks = hist.events.filter((e) => SKIP_BREAK_TYPES.includes(e.type) && e.date <= today);
  const anchor = [hist.start, ...breaks.map((e) => e.date)].sort().at(-1);
  let refreshed = null, k = 1;
  while (addYears(anchor, k) <= today) { refreshed = addYears(anchor, k); k++; }
  const ok = !usedAt || (refreshed !== null && usedAt < refreshed);
  return { ok, anchor, refreshed, next: ok ? null : addYears(anchor, k), breaks, left: ok ? 1 : 0 };
}
