import { curriculum, extraTests, bank, publicQuestion, digest, secureEqual, createCookie, readCookie, grade, analyse, uid } from './core.mjs';
import { store, cloudReady } from './store.mjs';
const messages = { AI_NOT_CONFIGURED: '服务端尚未配置 DeepSeek，答案已保存在本机草稿，未评分。', AI_BALANCE: 'DeepSeek 账户余额不足，未生成评分。', AI_OUTPUT_INVALID: 'AI 返回的采分结果未通过校验，未计入成绩，请重试。', AI_OUTPUT_INCOMPLETE: 'AI 反馈未完整返回，未计入成绩，请重试。', DATABASE_NOT_CONFIGURED: '服务端数据库尚未配置，不能保存成绩，暂不启动评分。', DATABASE_UNAVAILABLE: '数据库暂时不可用，请稍后重试。', RATE_LIMIT: '本小时请求较多，请稍后继续。' };
const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', ...headers } });
function testSet(kind, day) {
  if (kind === 'diagnostic') return extraTests.diagnostic;
  if (kind === 'weekly') {
    if (![7,14,21,28].includes(day)) throw new Error('BAD_REQUEST');
    // Reuse only unconsumed daily tests; handler filters already viewed/submitted below.
    return extraTests.weekly.filter(q => q.id.startsWith(`w${String(day / 7).padStart(2,'0')}-`));
  }
  return curriculum[day - 1]?.tests || [];
}
export async function handle(request) {
  const url = new URL(request.url); const action = url.searchParams.get('action') || 'status';
  const origin = request.headers.get('origin');
  if (request.method !== 'GET' && origin && origin !== url.origin) return json({ error: '请求来源不匹配。' }, 403);
  try {
    if (action === 'status' && request.method === 'GET') return json({ version: '4.0.0', ai: !!process.env.CHINESE_V4_DEEPSEEK_API_KEY, database: cloudReady() ? 'supabase' : process.env.VERCEL ? 'unconfigured' : 'sqlite-local', authenticated: !!readCookie(request.headers.get('cookie') || ''), scheduleStart: '2026-12-11', scheduleEnd: '2027-01-09', examWindow: '2027-01-13—15（用户提供）' });
    if (process.env.VERCEL && !process.env.CHINESE_V4_SESSION_SECRET) return json({ error: '学习会话密钥尚未配置。' }, 503);
    if (!['GET', 'POST'].includes(request.method)) return json({ error: '不支持的方法' }, 405);
    let body = {};
    if (request.method === 'POST') {
      if (!request.headers.get('content-type')?.includes('application/json')) return json({ error: '需要JSON请求' }, 415);
      const raw = await request.text(); if (raw.length > 20000) return json({ error: '内容过长' }, 413);
      try { body = JSON.parse(raw); } catch { return json({ error: '请求格式有误' }, 400); }
    }
    if (action === 'login' && request.method === 'POST') {
      const ip = request.headers.get('x-forwarded-for')?.split(',')[0] || 'local';
      await store('limit', digest(`login:${ip}`), { scope: 'login', max: 30 });
      if (!process.env.CHINESE_V4_STUDY_ACCESS_CODE || !secureEqual(body.code || '', process.env.CHINESE_V4_STUDY_ACCESS_CODE)) return json({ error: '学习口令不正确。' }, 401);
      if (typeof body.profile !== 'string' || !/^[\p{L}\p{N}_-]{1,24}$/u.test(body.profile)) return json({ error: '请输入1—24字昵称，仅含文字、数字、短横线或下划线。' }, 400);
      return json({ ok: true }, 200, { 'Set-Cookie': `chinese_v4=${createCookie(body.profile)}; Path=/api/chinese-v4; HttpOnly; SameSite=Strict; Max-Age=2592000${url.protocol === 'https:' ? '; Secure' : ''}` });
    }
    if (action === 'logout' && request.method === 'POST') return json({ ok: true }, 200, { 'Set-Cookie': 'chinese_v4=; Path=/api/chinese-v4; HttpOnly; SameSite=Strict; Max-Age=0' });
    const learner = readCookie(request.headers.get('cookie') || '');
    if (!learner) return json({ error: '请先输入学习口令和固定昵称。' }, 401);
    if (action === 'catalog' && request.method === 'GET') return json(curriculum.map(d => ({ day: d.day, date: d.date, genre: d.genre, title: d.title, weekly: d.weekly, schedule: d.schedule, skills: [...new Set(d.questions.map(q => q.skill))] })));
    if (action === 'lesson' && request.method === 'GET') {
      const day = Number(url.searchParams.get('day')); const d = curriculum[day - 1];
      if (!d) return json({ error: '课程不存在' }, 404);
      return json({ day, title: d.title, genre: d.genre, questions: d.questions.map(publicQuestion), schedule: d.schedule });
    }
    if (action === 'history' && request.method === 'GET') {
      const rows = await store('list', learner, { kind: 'attempt' });
      return json({ rows: rows.sort((a, b) => a.createdAt.localeCompare(b.createdAt)), skills: analyse(rows) });
    }
    if (action === 'help' && request.method === 'POST') {
      const q = bank.get(body.questionId);
      if (!q || q.mode !== 'teach' || !['tip', 'answer', 'followup'].includes(body.kind)) return json({ error: '独立测试不提供提示或答案接口。' }, 403);
      await store('save', learner, { kind: 'assistance', id: q.id, value: { at: new Date().toISOString() } });
      return json({ content: q[body.kind] });
    }
    if (action === 'start-test' && request.method === 'POST') {
      if (!['daily','weekly','diagnostic'].includes(body.kind) || !Number.isInteger(body.day) || body.day < 1 || body.day > 30) return json({ error: '测试参数有误。' }, 400);
      await store('limit', learner, { scope: 'test', max: 12 });
      const sessionId = `${body.kind}:${body.day}`;
      let session = await store('get', learner, { kind: 'session', id: sessionId });
      if (!session) {
        const used = new Set((await store('list', learner, { kind: 'session' })).flatMap(s => s.ids));
        const candidates = testSet(body.kind, body.day).filter(q => !used.has(q.id));
        const needed = body.kind === 'weekly' ? 8 : body.kind === 'diagnostic' ? 4 : 2;
        if (candidates.length < needed) return json({ error: '可用陌生题不足：本组题已在其他测试使用。请选其他日期；不能将做过的题冒充陌生测试。' }, 409);
        session = await store('save', learner, { kind: 'session', id: sessionId, value: { id: sessionId, ids: candidates.slice(0, needed).map(q => q.id), startedAt: new Date().toISOString(), kind: body.kind, day: body.day } });
      }
      const completed = await store('get', learner, { kind: 'test-result', id: sessionId });
      return json({ ...session, questions: session.ids.map(id => publicQuestion(bank.get(id))), completed: completed || null });
    }
    if (action === 'grade' && request.method === 'POST') {
      const q = bank.get(body.questionId);
      if (!q || q.mode !== 'teach' || typeof body.answer !== 'string' || !body.answer.trim() || body.answer.length > 4000 || ![1,2].includes(body.attempt) || !['typed','voice'].includes(body.inputMode)) return json({ error: '请输入答案；教学每题最多评分两次。' }, 400);
      const id = `${q.id}:${body.attempt}`;
      const existing = await store('get', learner, { kind: 'attempt', id });
      if (existing) return json(existing);
      if (body.attempt === 2 && !await store('get', learner, { kind: 'attempt', id: `${q.id}:1` })) return json({ error: '请先完成首次作答。' }, 409);
      const assisted = !!await store('get', learner, { kind: 'assistance', id: q.id });
      await store('limit', learner, { scope: 'score', max: 80 });
      const result = await grade(q, body.answer.trim());
      const row = { id, questionId: q.id, day: Number(q.id.slice(1,3)), skill: q.skill, genre: q.genre, mode: 'teach', answer: body.answer.trim(), attempt: body.attempt, assisted: assisted || body.attempt === 2, inputMode: body.inputMode, result, createdAt: new Date().toISOString() };
      return json(await store('save', learner, { kind: 'attempt', id, value: row }));
    }
    if (action === 'submit-test' && request.method === 'POST') {
      const session = await store('get', learner, { kind: 'session', id: String(body.sessionId) });
      if (!session) return json({ error: '测试尚未开始。' }, 404);
      const saved = await store('get', learner, { kind: 'test-result', id: session.id });
      if (saved) { await Promise.all(saved.rows.map(row => store('save', learner, { kind: 'attempt', id: row.id, value: row }))); return json(saved); }
      if (!Array.isArray(body.answers) || body.answers.length !== session.ids.length || new Set(body.answers.map(a => a.id)).size !== session.ids.length || !body.answers.every(a => session.ids.includes(a.id) && typeof a.answer === 'string' && a.answer.trim() && a.answer.length <= 4000)) return json({ error: '需完成全部测试题后统一交卷。' }, 400);
      // Immutable submission is saved before any scoring; a retry cannot change answers after partial feedback.
      const submission = await store('save', learner, { kind: 'submission', id: session.id, value: { answers: body.answers, submittedAt: new Date().toISOString() } });
      await store('limit', learner, { scope: 'score', max: 80 });
      const rows = await Promise.all(submission.answers.map(async a => {
        const q = bank.get(a.id); const id = `${session.id}:${a.id}:1`;
        const previous = await store('get', learner, { kind: 'pending-score', id });
        if (previous) return previous;
        const result = await grade(q, a.answer);
        const row = { id, questionId: q.id, day: session.day, skill: q.skill, genre: q.genre, mode: session.kind, answer: a.answer, attempt: 1, assisted: false, result, createdAt: submission.submittedAt };
        return store('save', learner, { kind: 'pending-score', id, value: row });
      }));
      const result = { sessionId: session.id, rows, score: rows.reduce((n,r) => n+r.result.score,0), max: rows.reduce((n,r)=>n+r.result.max,0), finishedAt: new Date().toISOString() };
      // All scores are available before history publication; history endpoint never exposes pending results.
      const savedResult = await store('save', learner, { kind: 'test-result', id: session.id, value: result });
      await Promise.all(rows.map(row => store('save', learner, { kind: 'attempt', id: row.id, value: row })));
      return json(savedResult);
    }
    return json({ error: '接口不存在或方法不正确。' }, 404);
  } catch (e) {
    console.error('[chinese-v4]', action, e.message); // Never logs user answers or credentials.
    return json({ error: messages[e.message] || (e.message.startsWith('AI_') ? 'AI 服务暂时不可用，未生成成绩，请稍后重试。' : '操作暂未完成，请稍后重试。') }, e.message === 'RATE_LIMIT' ? 429 : 503);
  }
}
