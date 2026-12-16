'use strict'
const $ = (s) => document.querySelector(s),
  root = $('#app'),
  drawer = $('#drawer')
const icons = {
  folder: 'M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M3 10h18',
  person: 'M3 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M14 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M17 10l2 2 4-5',
  sliders: 'M4 7h6m4 0h6M4 17h10m4 0h2M10 4v6m6 4v6',
  plus: 'M12 5v14M5 12h14',
  x: 'M6 6l12 12M6 18L18 6',
  right: 'M9 5l7 7-7 7',
  left: 'M15 5l-7 7 7 7',
  calendar:
    'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M8 3v4m8-4v4M3 10h18m-13 5h2m4 0h2',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2',
  check: 'M5 12l4 4 10-10',
  done: 'M21 12a9 9 0 1 1-9-9q3 0 5 1M8 11l4 4 9-10',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5',
  agenda: 'M4 4h16v6H4zM4 14h16v6H4z',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0M16 16l5 5',
  flag: 'M5 21V4q4-3 8 0t7 0v10q-3 3-7 0t-8 0',
  alert: 'M12 3L2 20h20zM12 9v5m0 3v.1',
  doc: 'M5 3h10l4 4v14H5zM14 3v5h5M9 12h6M9 16h5',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  exit: 'M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5',
  history: 'M3 11a9 9 0 1 1 2 7M2 5v6h6m4-4v6l3 1',
  team: 'M3 20v-2a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v2M13 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0M16 4q6 3 0 6m1 3q5 1 4 7',
  grid: 'M3 4h18v16H3zM9 4v16m6-16v16M3 9h18',
  more: 'M4 12h1m6 0h1m6 0h1',
}
const ico = (k) =>
  `<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`
const brand =
  '<div class="brand"><img src="/static/bidready.png" alt="BidReady" width="2172" height="724"></div>'
const language = `<button type="button" data-a="language" class="language" translate="no">
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.3" ry="9.5"/><path d="M3 9h18M3 15h18"/></svg>
  <span>EN</span></button>`
const e = (v) =>
  String(v ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
const raw = (value) => `<span translate="no">${e(value)}</span>`
// Only the bundled example has a localized display title. All edits retain source values.
const demoFile = 'Harbor • Simulated Data'
const displayTitle = (title, file) =>
  file === demoFile && Object.hasOwn(locale.demo, title) ? e(title) : raw(title)
const btn = (a, label, k = '', cls = '', v = '', tip = '') =>
  `<button type="button" class="${cls}" data-a="${a}" data-v="${e(v)}" ${tip ? 'aria-label="' + e(tip) + '" title="' + e(tip) + '"' : ''}>${k ? ico(k) : ''}${label}</button>`
const opt = (list, v) =>
  list
    .map((x) => {
      let [id, label] = Array.isArray(x) ? x : [x, x]
      return `<option ${!Array.isArray(x) ? 'translate="no"' : ''} value="${e(id)}" ${id === v ? 'selected' : ''}>${e(label)}</option>`
    })
    .join('')
const field = (label, html) => `<label>${label}${html}</label>`
const inp = (name, val = '', type = 'text', attrs = '') =>
  `<input name="${name}" value="${e(val)}" type="${type}" ${attrs}>`
const select = (name, list, v, attrs = '') =>
  `<select name="${name}" ${attrs}>${opt(
    ['status', 'priority', 'review', 'result', 'type'].includes(name)
      ? list.map((item) => (Array.isArray(item) ? item : [item, item]))
      : list,
    v,
  )}</select>`
const tag = (s, c = '') => `<span class="tag ${c}" title="${e(s)}">${e(s)}</span>`
const sub = (text) => `<button class="primary">${text}</button>`
const empty = (t, actions = '') =>
  `<div class="empty card">${ico('folder')}<h3>${t}</h3>${actions}</div>`
const warning =
  '仅使用公开或模拟标书。完整分析将把提取文本和模拟经历发送至配置的模型服务。本地保存提取的全文、引文及复核笔记。'
let me,
  profiles,
  sample,
  zone,
  P,
  own,
  page,
  view = 'day',
  filter = {},
  monday,
  reqFilter = {},
  timer,
  routeId = 0
const status = ['To do', 'In progress', 'Done'],
  priorities = ['High', 'Normal', 'Low'],
  results = ['Matched', 'Needs Verification', 'Gap Identified']
const roles = { owner: '负责人', viewer: '只读', member: '成员' }
const endpoint = () => '/projects/' + P.id
const notice = (s, err = false) => {
  const n = $('#notice')
  ;(drawer.open ? drawer : document.body).append(n)
  locale.text(n, s)
  n.className = err ? 'show error' : 'show'
  clearTimeout(timer)
  timer = setTimeout(() => (n.className = ''), 4500)
}
async function api(path, d, blob = false) {
  let r = await fetch(
    '/api' + path,
    d === undefined
      ? {}
      : {
          method: 'POST',
          headers: {
            'X-BidReady': '1',
            ...(d instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
          },
          body: d instanceof FormData ? d : JSON.stringify(d),
        },
  )
  if (!r.ok) {
    if (r.status === 401 && me) {
      me = null
      closePanel()
      login()
    }
    throw Error((await r.json()).error)
  }
  return blob ? r.blob() : r.json()
}
function closePanel() {
  document.body.append($('#notice'))
  drawer.close()
}
function panel(title, html, wide = false) {
  closePanel()
  drawer.className = wide ? 'wide' : ''
  locale.html(
    drawer,
    `<div class="row between panelhead"><h2 class="grow">${title}</h2>${language}${btn('close', '', 'x', 'ghost', '', '关闭')}</div><div class="panelbody">${html}</div>`,
  )
  drawer.showModal()
  drawer.scrollTop = 0
}
drawer.addEventListener('cancel', closePanel)
function login() {
  locale.html(
    root,
    `<main class="login"><section><div class="row between">${brand}${language}</div><div class="intro"><p>ABC SECURITIES　/　投标准备工作台</p><h1>让每一次投标<br>都有条不紊。</h1></div><div class="skyline">${[42, 65, 97, 126, 75, 55, 105, 160, 210, 145, 86, 105, 120, 72, 51, 34].map((h) => '<i style="height:' + h + 'px"></i>').join('')}</div></section>
 <form id="login"><h1>登录工作台</h1><p>使用 BidReady 本地账号继续</p>${field('账号', inp('name', 'admin', 'text', 'autocomplete="username" required'))}${field('密码', inp('password', '', 'password', 'autocomplete="current-password" required'))}${sub('登录')}<small>首次启动的账号信息保存在本机 data/bidready.accounts</small></form></main>`,
  )
}
function shell(content) {
  const nav = (id, label, k) =>
    btn('nav', label, k, 'ghost ' + (page === id || (id === 'projects' && P) ? 'active' : ''), id)
  locale.html(
    root,
    `<header><div class="wrap row">${brand}<nav class="row">${nav('projects', '项目 / 历史', 'folder')}${nav('profiles', '内部资质', 'person')}${me.admin ? nav('settings', '模型设置', 'sliders') : ''}</nav><div class="row user"><span class="company">ABC Securities</span>${language}${avatar(me.name)} <span class="username">${e(me.name)}</span> ${btn('logout', '', 'exit', 'ghost', '', '退出登录')}</div></div></header><main class="wrap">${content}</main>`,
  )
}
function avatar(name) {
  return `<b class="avatar av${profiles.TEAM.findIndex((x) => x.name === name) + 1}">${e(name?.replace(/^@/, '')[0]?.toUpperCase() || '?')}</b>`
}
const nameBtn = (name) =>
  profiles.TEAM.some((x) => x.name === name)
    ? btn('profile', avatar(name) + e(name), '', 'ghost person', name)
    : `<span class="row person">${avatar(name)}${name ? raw(name) : '待分配'}</span>`
const go = (path) => {
  closePanel()
  if (location.hash === '#' + path) route()
  else location.hash = path
}
async function boot() {
  try {
    ;({ user: me, profiles, sample, zone } = await api('/me'))
    await route()
  } catch (err) {
    if (!me) login()
    else notice(err.message, true)
  }
}
async function route() {
  if (!me) return
  const n = ++routeId
  closePanel()
  const [where, id, tab] = location.hash.slice(1).split('/')
  page = where || 'projects'
  if (page !== 'p') P = null
  try {
    if (page === 'p') {
      let next = await api('/projects/' + encodeURIComponent(id))
      if (n !== routeId) return
      if (P?.id !== id) {
        filter = {}
        reqFilter = {}
        view = 'day'
        monday = week(next.today)
      }
      P = next
      own = P.role === 'owner'
      page = tab || 'schedule'
      project()
    } else if (page === 'profiles') directory()
    else if (page === 'settings') await settings()
    else {
      shell(
        `<div class="row between"><h1>项目 / 历史</h1>${btn('new', '新建项目', 'plus', 'primary')}</div><div class="row search">${ico('search')}${inp('q', '', 'search', 'placeholder="搜索项目或文件" aria-label="搜索项目"')}</div><div id="projects">正在读取项目…</div>`,
      )
      await listProjects('')
    }
  } catch (err) {
    shell(empty(e(err.message), btn('nav', '返回项目', '', '', 'projects')))
  }
}
async function listProjects(q) {
  const demoTitle = Object.keys(locale.demo)[0]
  const query = q && locale.demo[demoTitle].toLowerCase().includes(q.toLowerCase()) ? '' : q
  const candidates = await api('/projects?q=' + encodeURIComponent(query))
  const list =
    query === q
      ? candidates
      : candidates.filter((x) =>
          (
            x.title +
            ' ' +
            x.filename +
            ' ' +
            (x.filename === demoFile ? locale.demo[x.title] || '' : '')
          )
            .toLowerCase()
            .includes(q.toLowerCase()),
        )
  if (!$('#projects') || $('[name=q]').value !== q) return
  locale.html(
    $('#projects'),
    list.length
      ? list
          .map((x) =>
            btn(
              'nav',
              `<div class="project-icon">${ico('folder')}</div><div class="grow"><div class="row"><strong>${displayTitle(x.title, x.filename)}</strong>${tag(x.analyzed ? '已分析' : '计划草稿', x.analyzed ? 'green' : '')}${tag(roles[x.role])}</div><small>${raw(x.filename)}　·　${e(x.created.slice(0, 10))}</small></div><div>计划目标<br><b>${e(x.target || '待设置')}</b></div><div>任务进度　${x.done}/${x.total}<progress max="${x.total || 1}" value="${x.done}"></progress></div>${ico('right')}`,
              '',
              'card project',
              'p/' + x.id,
            ),
          )
          .join('')
      : empty(
          q ? '没有匹配的项目' : '新建项目，开始准备投标',
          btn('new', '上传标书或使用样例', 'plus', 'primary'),
        ),
  )
}
const source = (parts) =>
  Object.entries(parts)
    .map(
      ([k, v]) =>
        `<div class="quote" translate="no"><small>${e(k)}</small><div>${e(v)}</div></div>`,
    )
    .join('')
function newProject() {
  panel(
    '新建项目',
    `<form id="new"><div class="hint">${warning}</div>${field('项目名称（可选）', inp('title', '', 'text', 'placeholder="默认使用文件名或分析标题"'))}
 ${field('业务时区', inp('zone', zone, 'text', 'required'))}
 <div class="row"><label class="row"><input name="sample" type="radio" value="1" checked>原版样例</label><label class="row"><input name="sample" type="radio" value="0">上传标书</label></div>
 <div id="file" hidden>${field('可搜索 PDF / DOCX · 上限 20 MB', '<input type="file" accept=".pdf,.docx" name="file">')}</div>
 <details open><summary>全文预览</summary><div class="scroll" id="preview">${source(sample)}</div></details>
 <small>排期草稿无需密钥。完整分析会优先补写同一文档的已有草稿。</small>
 <div class="row"><button name="plan">Plan from document</button><button class="primary" name="run">Run Analysis</button></div></form>`,
    true,
  )
}
function when(d) {
  if (!d) return P.plan.conflicts?.length ? '截止冲突 · 待核实' : '未识别'
  const zone = d.quote?.match(
    /北京时间|香港时间|中国标准时间|Beijing time|Hong Kong time|(?:UTC|GMT)(?:\s*[+-]\d{1,2}(?::?\d{2})?)?|\b(?:HKT|CST|EST|PST|EDT|PDT|CET|CEST|JST|SGT)\b/i,
  )
  return [d.date, d.time, zone?.[0] || d.zone].filter(Boolean).join(' ')
}
const deadlineInfo = () =>
  [P.plan.deadline, ...(P.plan.conflicts || [])]
    .filter(Boolean)
    .map(
      (d) =>
        `<div class="quote" translate="no"><b>${e(when(d))}</b>　${e(d.source)}<div>${e(d.quote)}</div></div>`,
    )
    .join('') || '<p>未识别官方截止，请设置内部计划目标。</p>'
const tabs = [
  ['schedule', '任务日程'],
  ['plan', '人员与排期'],
  ['analysis', '资格分析'],
  ['source', '来源与复核'],
  ['reports', '报告'],
]
const tabBtn = (id, label, k = '', c = '') => btn('nav', label, k, c, 'p/' + P.id + '/' + id)
function project() {
  const body = { schedule, plan: planning, analysis: requirements, source: reviewPage, reports }
  shell(`<div class="row crumb">${btn('nav', '项目 / 历史', '', 'link', 'projects')}${ico('right')} 项目工作台 ${tag(P.rows.length ? '已分析' : '计划草稿', 'green')} ${P.filename.includes('Simulated Data') ? tag('Simulated Data') : ''} ${tag(roles[P.role])}<span class="grow"></span>${btn('audit', '操作记录', 'history', 'link')}${btn('members', '成员 · ' + P.members.length, 'team', 'link')}</div>
 <div class="row between title"><h1>${displayTitle(P.title, P.filename)}</h1><div class="row">${own ? tabBtn('plan', '排期预览', 'calendar') + btn('task', '新建任务', 'plus', 'primary') : ''}</div></div>
 <div class="row dates">${ico('flag')} 官方截止 ${btn('deadline', e(when(P.plan.deadline)), '', 'link dark')} <i></i> ${ico('calendar')} 计划目标 ${tabBtn('plan', e(P.target || '待设置'), '', 'link dark')} <small>${e(P.zone)}</small></div>
 <div class="tabs row">${tabs.map(([id, label]) => tabBtn(id, label, '', page === id ? 'on' : '')).join('')}</div>
 <div id="body">${(body[page] || schedule)()}</div>`)
  if (page === 'schedule') renderTasks()
  if (own && $('#progress') && Object.keys(P.parts).length) resumeAnalysis()
}
const day = (s, n = 0) => new Date(Date.parse(s) + n * 86400000).toISOString().slice(0, 10)
const week = (s) => day(s, -((new Date(s).getUTCDay() + 6) % 7))
const weekday = (s) => '星期' + '日一二三四五六'[new Date(s).getUTCDay()]
const mine = (t) => t.owner && (t.owner === me.profile || t.owner === '@' + me.name)
const overdue = (t) => t.status !== 'Done' && t.due_date && t.due_date < P.today
function quick(t, k) {
  const d = t.due_date
  return (
    {
      open: t.status !== 'Done',
      today: d === P.today && t.status !== 'Done',
      late: !!overdue(t),
      done: t.status === 'Done',
      week: !!d && week(d) === week(P.today),
      mine: !!mine(t),
      free: !t.owner,
      none: !d,
    }[k] ?? true
  )
}
const choices = [
  ['', '全部 All'],
  ['open', 'Open'],
  ['done', 'Done'],
  ['today', '今天'],
  ['week', '本周'],
  ['mine', '我的任务'],
  ['late', '逾期'],
  ['free', '待分配'],
  ['none', '未排期'],
]
const owners = () => [
  ...new Set([
    ...profiles.TEAM.map((x) => x.name),
    'Compliance',
    ...P.members.map((m) => '@' + m.user),
    ...P.tasks.map((t) => t.owner).filter(Boolean),
  ]),
]
const filterSelect = (k, l, arr) => select(k, [['', l], ...arr], filter[k], `aria-label="${l}"`)
function schedule() {
  const stats = [
    ['open', '待办任务', 'list', 'blue'],
    ['today', '今日到期', 'calendar', 'amber'],
    ['late', '逾期未完成', 'clock', 'red'],
    ['done', '已完成', 'done', 'green'],
  ]
  const count = (k) => P.tasks.filter((t) => quick(t, k)).length
  return `<div class="stats card">${stats.map(([k, l, i, c]) => btn('quick', `<span class="square ${c}">${ico(i)}</span><div>${l}<strong>${count(k)}</strong></div>`, '', filter.quick === k ? 'selected' : '', k)).join('')}<div class="rate"><div style="--pct:${Math.round((count('done') * 100) / (P.tasks.length || 1))}%"><b>${Math.round((count('done') * 100) / (P.tasks.length || 1))}%</b></div><div>完成进度<small>${count('done')} / ${P.tasks.length} 项任务</small></div></div></div>
 <div class="row between toolbar"><div class="row switch">${[
   ['day', '日程', 'agenda'],
   ['week', '周历', 'grid'],
   ['list', '列表', 'list'],
 ]
   .map(([k, l, i]) => btn('view', l, i, k === view ? 'active' : '', k))
   .join('')}</div>
 <div class="row"><div class="row search">${ico('search')}${inp('search', filter.search, 'search', 'aria-label="搜索任务" placeholder="搜索任务…"')}</div>${btn('filters', '筛选', 'sliders', filter.advanced ? 'active' : '')}</div></div>
 <div class="row chips">${choices.map(([k, l]) => btn('quick', l + (k === 'free' || k === 'none' ? ' ' + count(k) : ''), '', (filter.quick || '') === k ? 'active' : '', k)).join('')}</div>
 ${filter.quick === 'mine' && P.role !== 'viewer' ? `<div class="row toolbar">${P.tasks.some((t) => mine(t) && t.status !== 'Done') ? btn('personal-agent', '导出个人 Agent 工作包', 'download') + '<small>仅包含本人未完成任务及关联证据；请确认授权后再交给外部 Agent。</small>' : '<small>暂无本人未完成任务；请确认账号已关联员工档案，或任务已分配给 @账号。</small>'}</div>` : ''}
 <form id="filters" class="row" ${filter.advanced ? '' : 'hidden'}>${filterSelect('owner', '全部负责人', owners())}${filterSelect('priority', '全部优先级', priorities)}${filterSelect('status', '全部状态', status)}${field('从', inp('from', filter.from, 'date'))}${field('至', inp('to', filter.to, 'date'))}${btn('reset', '重置')}</form>
 <div id="tasks"></div>`
}
const reference = (t) =>
  t.requirement_id?.startsWith('@') ? '◇ ' + t.requirement_id.slice(1) : t.requirement_id || '手工'
const stateTag = (t) => tag(t.status, ['', 'blue', 'green'][status.indexOf(t.status)])
const priority = (t) =>
  `<span class="priority p${priorities.indexOf(t.priority)}">${ico('flag')}${e(t.priority)}</span>`
const tick = (t) =>
  btn(
    'tick',
    t.status === 'Done' ? ico('check') : '',
    '',
    'tick ' + (t.status === 'Done' ? 'checked' : ''),
    t.id,
    t.status === 'Done' ? '重新打开' : '标记完成',
  )
function agenda(list) {
  const groups = new Map()
  for (const t of list) {
    let k = overdue(t) ? 'late' : t.due_date || 'none'
    if (!groups.has(k)) groups.set(k, new Map())
    let byOwner = groups.get(k)
    if (!byOwner.has(t.owner)) byOwner.set(t.owner, [])
    byOwner.get(t.owner).push(t)
  }
  return [...groups]
    .map(([k, map]) => {
      let tasks = [...map.values()].flat(),
        late = k === 'late',
        undated = k === 'none',
        today = k === P.today
      let heading = late
        ? ico('alert') + '逾期未完成'
        : undated
          ? '未排期'
          : `${+k.slice(5, 7)}月${+k.slice(8)}日 <small>${weekday(k)} · ${k.slice(0, 4)}</small> ${today ? tag('今天', 'green') : ''}`
      return `<section class="card group ${late ? 'late' : ''}"><div class="row grouphead">${own && !late ? btn('date', heading, '', 'link dark', undated ? '' : k) : heading}<span class="grow"></span><small>${tasks.length} 项任务　·　已完成 ${tasks.filter((t) => t.status === 'Done').length}</small>${own ? btn('date', '', 'plus', 'ghost', late ? P.today : undated ? '' : k, '添加任务') : ''}</div>
 ${[...map].map(([name, items]) => `<div class="ownerline"><div>${nameBtn(name)}</div><div>${items.map((t) => `<div class="taskrow">${own || (P.role === 'member' && mine(t)) ? tick(t) : ''}${btn('task', `<span class="taskname ${t.status === 'Done' ? 'strike' : ''}">${displayTitle(t.title, P.filename)}</span>${late ? tag(t.due_date, 'red') : ''}<small>${e(reference(t))}</small>${priority(t)}${stateTag(t)}${ico('right')}`, '', 'tasklink', t.id)}</div>`).join('')}</div></div>`).join('')}</section>`
    })
    .join('')
}
function calendar(list) {
  return `<div class="row weekhead">${btn('move', '', 'left', '', -7, '上一周')}<b>${monday} 至 ${day(monday, 6)}</b>${btn('move', '', 'right', '', 7, '下一周')}${btn('move', '本周', '', '', 0, '回到本周')}</div><div class="week card">${Array.from(
    { length: 7 },
    (_, i) => {
      let d = day(monday, i)
      return `<div class="${d === P.today ? 'today' : ''}">${btn(own ? 'date' : 'noop', weekday(d) + ' ' + d.slice(5), '', 'ghost', d)}
 ${P.plan.deadline?.date === d ? tag('◆ 官方截止', 'red') : ''}${P.target === d ? tag('◆ 内部目标', 'green') : ''}
 ${list
   .filter((t) => t.due_date === d)
   .map((t) =>
     btn(
       'task',
       `${displayTitle(t.title, P.filename)}<small>${t.owner ? raw(t.owner) : '待分配'} · <span>${e(t.priority)}</span></small>${stateTag(t)}`,
       '',
       'weekitem',
       t.id,
     ),
   )
   .join('')}</div>`
    },
  ).join('')}</div>${agenda(list.filter((t) => !t.due_date))}`
}
const table = (head, rows) =>
  `<div class="table card"><table><thead><tr>${head.map((h) => '<th>' + h + '</th>').join('')}</tr></thead><tbody>${rows.map((cells) => '<tr>' + cells.map((x) => '<td>' + x + '</td>').join('') + '</tr>').join('')}</tbody></table></div>`
function taskList(list) {
  const sort = filter.sort || 'due_date'
  list.sort(
    (a, b) =>
      (sort === 'priority'
        ? priorities.indexOf(a.priority) - priorities.indexOf(b.priority)
        : String(a[sort] || '￿').localeCompare(b[sort] || '￿')) * (filter.desc ? -1 : 1),
  )
  return (
    `<div class="row toolbar">${select(
      'sort',
      [
        ['due_date', '日期'],
        ['owner', '负责人'],
        ['priority', '优先级'],
        ['title', '标题'],
        ['status', '状态'],
      ],
      sort,
      'aria-label="排序依据"',
    )}${btn('desc', filter.desc ? '降序 ↓' : '升序 ↑')}<span class="grow"></span>${own ? btn('bulk', '批量改派 / 改期') : ''}</div>` +
    table(
      [
        own ? '<input type="checkbox" id="all" aria-label="全选">' : '',
        '任务',
        '负责人',
        '截止日期',
        '优先级',
        '状态',
        '来源',
      ],
      list.map((t) => [
        own ? inp('chosen', t.id, 'checkbox', 'aria-label="选择任务"') : '',
        btn('task', displayTitle(t.title, P.filename), '', 'link', t.id),
        nameBtn(t.owner),
        tag(t.due_date || '未排期', overdue(t) ? 'red' : ''),
        priority(t),
        stateTag(t),
        e(reference(t)),
      ]),
    )
  )
}
function renderTasks() {
  let list = P.tasks.filter(
    (t) =>
      quick(t, filter.quick) &&
      ['owner', 'priority', 'status'].every((k) => !filter[k] || filter[k] === t[k]) &&
      (!filter.from || t.due_date >= filter.from) &&
      (!filter.to || (t.due_date && t.due_date <= filter.to)) &&
      [t.title, t.owner, t.requirement_id, P.filename === demoFile ? locale.demo[t.title] : '']
        .join(' ')
        .toLowerCase()
        .includes((filter.search || '').toLowerCase()),
  )
  list.sort(
    (a, b) =>
      Number(!!overdue(b)) - Number(!!overdue(a)) ||
      (a.due_date || '￿').localeCompare(b.due_date || '￿'),
  )
  locale.html(
    $('#tasks'),
    view === 'week'
      ? calendar(list)
      : !list.length
        ? empty(
            '暂无符合条件的任务',
            btn('reset', '清除筛选') +
              (own ? tabBtn('plan', '预览排期') + btn('task', '新建任务', 'plus', 'primary') : ''),
          )
        : view === 'day'
          ? agenda(list)
          : taskList(list),
  )
}
const ownerInput = (v) =>
  inp('owner', v, 'text', 'list="owners" placeholder="待分配，可输入团队名或 @账号"') +
  '<datalist id="owners">' +
  opt(owners()) +
  '</datalist>'
function taskPanel(t, date = '', ids = []) {
  let bulk = ids.length > 0,
    can = own || (P.role === 'member' && t && mine(t))
  const ref = t?.requirement_id
  panel(
    bulk ? '批量调整 · ' + ids.length + ' 项' : t ? '任务详情' : '新建任务',
    `
 ${ref ? (ref.startsWith('@') ? tabBtn('plan', '阶段 · ' + e(ref)) : btn('review', '查看关联要求 ' + e(ref), 'doc', '', ref)) : ''}
 <form id="editor" data-ids="${e(JSON.stringify(t ? [t.id] : ids))}">
 <fieldset ${own ? '' : 'disabled'}>
 ${bulk ? '<label class="row"><input type="checkbox" name="setOwner">改派负责人</label>' : field('任务标题', inp('title', t?.title, 'text', 'required'))}
 ${field('负责人', ownerInput(t?.owner))}<small>输入姓名关联档案，@账号 直接分配给项目成员，留空为待分配。</small>
 ${bulk ? '<label class="row"><input type="checkbox" name="setDue">调整日期</label>' : ''}
 ${field('截止日期 · ' + e(P.zone), inp('due_date', t?.due_date || date, 'date'))}
 ${bulk ? '' : field('优先级', select('priority', priorities, t?.priority || 'Normal'))}</fieldset>
 ${bulk ? '' : field('任务状态', select('status', status, t?.status, can ? '' : 'disabled'))}
 ${can ? sub('保存任务') : '<p>仅可查看此任务</p>'}</form>`,
  )
}
function planning() {
  let p = P.plan,
    cols = [
      ['推荐牵头人', { name: p.lead, rationale: p.rationale, pending: p.review_needed }],
      ['备选人', p.backup],
      ['待确认候选', p.pending_lead],
    ]
  return `<section class="card pad"><div class="row between"><h2>人员推荐　${tag(p.products?.join(' / ') || '产品待确认')}</h2>${own ? btn('staff', '更新人员推荐', 'history') : ''}</div>
 <div class="grid">${cols.map(([l, o]) => `<div><p>${l} ${o?.pending ? tag('需核实', 'amber') : ''}</p>${nameBtn(o?.name)}<p>${e(o?.rationale)}</p></div>`).join('')}</div>
 <div class="row streams">${[
   ['execution', '承销执行'],
   ['diligence', '尽职调查'],
   ['support', '研究支持'],
   ['review', '独立复核'],
 ]
   .map(([k, l]) => `<div>${l}　${nameBtn(p.assignments?.[k])}</div>`)
   .join('')}</div>
 <small>需核实牵头人资质和可用性。应用排期前不会提交任何分配。</small></section>
 <section class="card pad"><h2>排期预览</h2>${deadlineInfo()}
 ${own ? `<form id="target" class="row">${field('内部计划目标', inp('target', P.target, 'date'))}${sub('保存目标')}</form>` : ''}
 <p>仅按周一至周五倒排，请核实节假日、人员可用性及签核安排。调整内部目标不会改动官方截止或已有任务日期。</p>
 ${
   P.preview.length
     ? `${P.preview[0].due_date < P.today ? '<p class="hint">工期不足，部分建议日期已过，请优先核实。</p>' : ''}
 ${table(
   ['变更', '阶段 / 要求', '任务', '负责人', '截止日期', '优先级'],
   P.preview.map((t) => [
     tag(
       { add: '拟新增', fill: '将补齐', keep: '已存在' }[t.change],
       { add: 'green', fill: 'amber' }[t.change],
     ),
     e(t.requirement_id),
     displayTitle(t.title, P.filename),
     nameBtn(t.owner),
     e(t.due_date || '未排期'),
     priority(t),
   ]),
 )}
 ${own ? btn('apply', '应用排期', 'check', 'primary') : ''}`
     : '请先保存内部计划目标。'
 }</section>`
}
const decision = (r) => r.review || r.ai
const outcome = (s) => tag(s, ['green', 'amber', 'red'][results.indexOf(s)])
const runBlock = () =>
  `<div class="card pad"><h2>Plan from document · 计划草稿</h2><p>${warning}</p>${own && Object.keys(P.parts).length ? btn('analyze', 'Run Analysis', 'doc', 'primary') : '暂无完整分析'}<p id="progress"></p></div>`
function requirements() {
  if (!P.rows.length) return runBlock()
  const coverage = P.rows.filter(
    (r) => r.category === 'Extraction coverage' && decision(r) !== results[0],
  )
  const rows = P.rows.filter(
    (r) =>
      (!reqFilter.result || decision(r) === reqFilter.result) &&
      (!reqFilter.type || r.requirement_type === reqFilter.type),
  )
  return `<div class="card pad"><div class="row between">${['全部要求', ...results].map((s, i) => `<div>${i ? outcome(s) : s}　<strong>${i ? P.rows.filter((r) => decision(r) === s).length : P.rows.length}</strong></div>`).join('')}</div>
 <h3>Mandatory · 强制要求</h3>${e(P.summary)}${coverage.length ? '<p class="hint">提取覆盖异常，请对照原文核实 ' + e(coverage.map((x) => x.source_location).join(', ')) + '</p>' : ''}</div>
 <div class="row toolbar">${select('result', [['', '全部结论'], ...results], reqFilter.result, 'aria-label="结论"')}${select('type', [['', '全部类型'], 'Mandatory', 'Scoring', 'Other'], reqFilter.type, 'aria-label="类型"')}<span class="grow"></span>${own ? btn('follow', '添加复核跟进任务', 'plus', 'primary') : ''}</div>
 ${
   rows.length
     ? table(
         ['要求 / 来源', '类型与类别', '生效结论', '内部证据', '建议行动'],
         rows.map((r) => [
           btn(
             'review',
             e(r.requirement_id + ' · ' + r.requirement_description),
             '',
             'link',
             r.requirement_id,
           ) +
             '<small>' +
             e(r.source_location) +
             '</small>',
           e(r.requirement_type + ' · ' + r.category),
           outcome(decision(r)),
           raw(r.evidence),
           raw(r.suggestion),
         ]),
       )
     : empty('没有符合条件的要求')
 }`
}
function reviewPage() {
  return (
    `<div class="card pad"><h2>来源文件 · ${raw(P.filename)}</h2>${deadlineInfo()}<details><summary>标书全文</summary>${source(P.parts) || '旧版历史仅保留条款引文。'}</details></div>` +
    (P.rows.length
      ? P.rows
          .map(
            (r) =>
              `<div class="card pad"><div class="row between">${btn('review', e(r.requirement_id + ' · ' + r.source_location), 'doc', 'link', r.requirement_id)}${tag(r.review || '未复核')}</div><p>${raw(r.source_text || r.requirement_description)}</p>${raw(r.notes)}</div>`,
          )
          .join('')
      : runBlock())
  )
}
async function review(id) {
  const r = P.rows.find((r) => r.requirement_id === id)
  if (!r) throw Error('找不到关联要求')
  panel(
    '来源与复核 · ' + e(id),
    `<h3>${raw(r.requirement_description)}</h3><p>${e([r.requirement_type, r.category, r.applicable_role, r.comparison_operator + ' ' + r.required_value].join(' · '))}</p>
 <div class="quote" translate="no"><small>${e(r.source_location)}</small>${e(r.source_text || '无可核实引文')}</div>
 <p>原始 AI 结果　${outcome(r.ai)}</p>${raw(r.evidence)}<p>原始建议 · ${raw(r.action)}</p><p>当前建议 · ${raw(r.suggestion)}</p>
 <form id="review"><fieldset ${own ? '' : 'disabled'}>${inp('id', id, 'hidden')}${field('人工决定', select('review', [['', '未复核'], ...results], r.review))}${field('理由或证据（改变 AI 结论时必填）', '<textarea rows="4" name="notes">' + e(r.notes) + '</textarea>')}${own ? sub('保存复核') : ''}</fieldset></form><h3>复核记录</h3><div id="records"></div>`,
  )
  const logs = await api(endpoint() + '/audit')
  if ($('#records')) locale.html($('#records'), logHTML(logs.filter((x) => x.subject === id)))
}
function reports() {
  return !P.rows.length
    ? runBlock()
    : `<div class="card pad"><h2>Tender Qualification Review Report</h2><p>包含全部 ${P.rows.length} 项要求，采用当前生效结论。筛选条件不影响报告。</p><div class="row">${['PDF', 'CSV', 'Markdown'].map((x, i) => btn('report', '下载 ' + x, 'download', i ? '' : 'primary', ['pdf', 'csv', 'md'][i])).join('')}</div><p>Simulated Data · 仅供决策支持，请对照原标书核实完整性。</p></div>`
}
const facts = (obj) =>
  `<dl>${Object.entries(obj)
    .map(
      ([k, v]) =>
        `<dt>${e(k)}</dt><dd>${e(v == null ? '待核验' : typeof v === 'boolean' ? (v ? '是' : '否') : typeof v === 'number' ? v.toLocaleString('en-US') : v)}</dd>`,
    )
    .join('')}</dl>`
function directory() {
  shell(
    `<h1>内部资质　${tag('Simulated Data', 'amber')}</h1><section class="card pad"><h2>公司档案</h2>${btn('company', 'ABC Securities　·　AAA　' + ico('right'), 'folder', 'link')}</section><section class="card pad"><h2>团队档案</h2>${profiles.TEAM.map((x) => `<div class="row memberline">${nameBtn(x.name)}<div class="grow">${e(x.rank)}<small>${e(x.focus)}</small></div>${x.projects} 个项目 ${btn('profile', '查看档案', 'right', 'link', x.name)}</div>`).join('')}</section>`,
  )
}
function company() {
  const p = profiles
  panel(
    'ABC Securities',
    tag('Simulated Data', 'amber') +
      facts(p.COMPANY) +
      '<h3>Yancheng · CSRC 监管分类</h3>' +
      facts(p.CSRC_RESULTS) +
      '<h3>合规覆盖</h3>' +
      facts(
        Object.fromEntries(
          Object.entries(p.CASE_CLEARANCE).map(([k, v]) => [p.COMPLIANCE_FIELDS[k] || k, v]),
        ),
      ),
    true,
  )
}
function profile(name) {
  let x = profiles.TEAM.find((x) => x.name === name)
  panel(
    e(name) + ' · 团队档案',
    tag('Simulated Data', 'amber') +
      facts({
        职级: x.rank,
        工作年限: x.years,
        债券业务年限: x.bond_years,
        业务方向: x.focus,
        技能: x.experience.join(' · '),
        项目总数: x.projects,
        专项债券执行资质: x.special,
      }) +
      '<h3>证书与证据</h3>' +
      table(
        ['证书', '证据状态', '说明', '有效期至'],
        x.credentials.map((c) => [
          e(profiles.CERTIFICATE_NAMES[c.name]),
          tag(c.verified ? '已核证' : '待核证', c.verified ? 'green' : 'amber'),
          e(c.evidence),
          e(c.valid_through || '未确认'),
        ]),
      ) +
      '<h3>债券产品经历</h3>' +
      table(
        ['产品', '项目数', '牵头数', '角色', '职责'],
        x.bond_experience.map((w) => [
          e(w.product),
          w.count,
          w.led,
          e(w.role),
          e(w.responsibilities),
        ]),
      ),
    true,
  )
}
async function settings() {
  const s = await api('/settings')
  if (page !== 'settings') return
  const keyStatus = { none: '未配置密钥', saved: '密钥已保存', environment: '使用环境密钥' }
  shell(`<div class="preferences">
  <h1>模型设置</h1>
  <div class="settings-grid">
    <section class="card model-card">
      <div class="row between setting-title">
        <h2>${ico('sliders')}模型服务</h2>
        ${tag(keyStatus[s.key_source] || keyStatus.none, s.configured ? 'green' : 'amber')}
      </div>
      <form id="models" method="post" autocomplete="off">
        <div class="endpoint">
          <span>服务地址</span><strong translate="no">${e(s.host)}</strong>
          <small>由服务端 LLM_BASE_URL 指定</small>
        </div>
        <div class="key-control">
          <div class="row between">
            <label for="model-key">API Key</label>
            ${s.key_source === 'saved' ? btn('clear-key', '移除密钥', '', 'link remove-key') : ''}
          </div>
          <div class="key-row">
            ${inp('api_key', '', 'password', 'id="model-key" maxlength="4096" autocapitalize="off" spellcheck="false" autocomplete="new-password" placeholder="' + (s.configured ? '输入新密钥以替换，留空则保持不变' : '粘贴模型服务的 API Key') + '"')}
            ${btn('fetch', '查询模型列表', 'search')}
          </div>
          <small>密钥在本机服务端加密保存，供所有项目使用。查询不会保存密钥。</small>
          <div id="available" role="status" aria-live="polite"></div>
        </div>
        <div class="model-pair">
          ${field('Chat model', inp('chat', s.chat, 'text', 'required list="modelsList" spellcheck="false"'))}
          ${field('Embedding model', inp('embedding', s.embedding, 'text', 'required list="modelsList" spellcheck="false"'))}
        </div>
        <datalist id="modelsList"></datalist>
        <div class="model-footer row between"><small>Extraction v4</small>${sub('保存设置')}</div>
      </form>
    </section>
    <section class="card account-card">
      <div class="setting-title"><h2>${ico('team')}账号与档案关联</h2></div>
      <div class="account-body">
        <small>关联后，成员可更新分配给该档案的任务进度。</small>
        <div class="binding binding-heading"><span>账号</span><span>关联档案</span></div>
        ${s.users
          .map(
            (u) => `<form class="binding" method="post">
          ${inp('user', u.name, 'hidden')}
          <div class="row account-name">${avatar(u.name)}<b>${e(u.name)}</b></div>
          <label><span class="visually-hidden">${e(u.name)}</span>${select('profile', [['', '未关联'], ...profiles.TEAM.map((x) => x.name)], u.profile, 'aria-label="' + e(u.name) + ' profile"')}</label>
          <button>保存关联</button>
        </form>`,
          )
          .join('')}
      </div>
    </section>
  </div>
  <aside class="settings-note">${ico('doc')}<div><b>数据使用说明</b><p>${warning}</p></div></aside>
  </div>`)
}
async function queryModels() {
  const field = $('#model-key')
  const box = $('#available')
  const key = field.value.trim()
  locale.text(box, '正在查询可用模型…')
  try {
    const models = await api('/models', key ? { api_key: key } : undefined)
    if (!box.isConnected || key !== field.value.trim()) return
    $('#modelsList').innerHTML = opt(models)
    if (!models.length) return locale.text(box, '服务未返回模型，请手动输入模型 ID。')
    locale.html(
      box,
      `<details><summary>查看可用模型 <span>(${models.length})</span></summary><div class="model-list" translate="no">${models.map((m) => `<div>${e(m)}</div>`).join('')}</div></details><small>可在下方输入框中选择模型或手动填写 ID。</small>`,
    )
  } catch (err) {
    if (box.isConnected) locale.html(box, `<span class="query-error">${e(err.message)}</span>`)
  }
}
function members() {
  panel(
    '项目成员',
    P.members
      .map((m) => `<p>${e(m.user)} · ${roles[m.role]} · ${e(m.profile || '未关联档案')}</p>`)
      .join('') +
      (own
        ? `<form id="members">${field(
            '账号',
            select(
              'user',
              P.users.filter((x) => x.name !== me.name).map((x) => x.name),
            ),
          )}${field(
            '权限',
            select('role', [
              ['member', '成员'],
              ['viewer', '只读'],
              ['', '移出项目'],
            ]),
          )}${sub('更新成员')}</form><details><summary>永久删除项目</summary><form id="remove">将删除分析、复核、任务和操作记录。请输入项目全名确认。<p translate="no">${e(P.title)}</p>${inp('confirm', '', 'text', 'required')}<button class="red">确认永久删除</button></form></details>`
        : ''),
  )
}
function logHTML(logs) {
  return (
    logs
      .map(
        (x) =>
          `<div class="quote" translate="no"><small>${e(x.actor)} · ${e(new Date(x.at).toLocaleString())}</small><b>${e(P.tasks.find((t) => t.id === x.subject)?.title || x.subject)}</b>${Object.entries(
            x.changes,
          )
            .map(([k, [a, b]]) => `<p>${e(k)}　${e(a || '—')} → ${e(b || '—')}</p>`)
            .join('')}</div>`,
      )
      .join('') || '暂无操作记录'
  )
}
async function change(op, data = {}, message = '已保存') {
  let r = await api(endpoint(), { op, version: P.version, ...data })
  closePanel()
  if (op === 'delete') go('projects')
  else await route()
  notice(['apply', 'follow'].includes(op) ? '新增或补齐 ' + r.count + ' 项任务' : message)
}
async function resumeAnalysis() {
  const box = $('#progress')
  try {
    const job = await api(endpoint() + '/analysis')
    if (!box.isConnected || box.textContent) return
    if (job.state === 'running') await analyze(job)
    else if (job.state === 'error') locale.text(box, job.message)
    else if (job.state === 'done') await route()
  } catch (err) {
    if (box.isConnected) locale.text(box, err.message)
  }
}
async function analyze(current = null) {
  const path = endpoint() + '/analysis'
  const box = $('#progress')
  try {
    let job = current || (await api(path, { version: P.version }))
    while (job.state === 'running') {
      locale.text(box, job.message)
      await new Promise((resolve) => setTimeout(resolve, 600))
      if (!box.isConnected) return
      job = await api(path)
    }
    if (!box.isConnected) return
    if (job.state !== 'done') throw Error(job.message)
    await route()
    notice(job.message)
  } catch (err) {
    locale.html(box, e(err.message) + ' ' + btn('analyze', '重试'))
    throw err
  }
}
async function action(a, v) {
  const t = P?.tasks.find((x) => x.id === v)
  switch (a) {
    case 'language':
      return locale.toggle()
    case 'nav':
      return go(v)
    case 'logout':
      await api('/logout', {})
      location.replace('/')
      location.reload()
      return
    case 'new':
      return newProject()
    case 'close':
      return closePanel()
    case 'company':
      return company()
    case 'profile':
      return profile(v)
    case 'members':
      return members()
    case 'deadline':
      return panel('官方截止与原文', deadlineInfo())
    case 'audit':
      return panel('操作记录', logHTML(await api(endpoint() + '/audit')))
    case 'task':
      return taskPanel(t)
    case 'date':
      return taskPanel(null, v)
    case 'tick':
      return change('task', { ids: [v], patch: { status: t.status === 'Done' ? 'To do' : 'Done' } })
    case 'review':
      return review(v)
    case 'apply':
    case 'follow':
    case 'staff':
      return change(a)
    case 'analyze':
      return analyze()
    case 'bulk': {
      let ids = [...document.querySelectorAll('[name=chosen]:checked')].map((x) => x.value)
      if (!ids.length) throw Error('请先选择任务')
      return taskPanel(null, '', ids)
    }
    case 'filters':
      filter.advanced = !filter.advanced
      break
    case 'desc':
      filter.desc = !filter.desc
      break
    case 'reset':
      filter = {}
      break
    case 'quick':
      filter.quick = filter.quick === v ? '' : v
      if (['week', 'today'].includes(v)) monday = week(P.today)
      else if (view === 'week' && v) view = 'day'
      break
    case 'view':
      if (
        v === 'week' &&
        view !== 'week' &&
        !P.tasks.some((t) => t.due_date && week(t.due_date) === monday)
      ) {
        const dates = P.tasks
          .map((t) => t.due_date)
          .filter(Boolean)
          .sort()
        const first =
          dates.find((d) => d >= P.today) || dates.at(-1) || P.target || P.plan.deadline?.date
        if (first) monday = week(first)
      }
      view = v
      break
    case 'move':
      monday = +v ? day(monday, +v) : week(P.today)
      break
    case 'fetch':
      return queryModels()
    case 'clear-key':
      return panel(
        '移除密钥',
        `<p>移除后将使用服务端环境密钥。若未设置环境密钥，完整分析将不可用。</p><div class="row">${btn('close', '取消')}${btn('confirm-clear', '确认移除', '', 'red')}</div>`,
      )
    case 'confirm-clear':
      await api('/settings', { clear_key: true })
      closePanel()
      await settings()
      notice('已移除保存的密钥')
      return
    case 'personal-agent': {
      const lang = document.documentElement.lang === 'en' ? 'en' : 'zh'
      const file = await api(endpoint() + '/personal-agent?lang=' + lang, undefined, true)
      const url = URL.createObjectURL(file)
      const link = document.createElement('a')
      link.download = 'BidReady-Personal-Agent.md'
      link.href = url
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 30000)
      return
    }
    case 'report': {
      const url = URL.createObjectURL(await api(endpoint() + '/report/' + v, undefined, true))
      const link = document.createElement('a')
      link.download = 'BidReady.' + v
      link.href = url
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 30000)
      return
    }
    default:
      return
  }
  locale.html($('#body'), schedule())
  renderTasks()
}
async function submit(form, button) {
  const fd = new FormData(form),
    d = Object.fromEntries(fd)
  switch (form.getAttribute('id')) {
    case 'login':
      await api('/login', d)
      return boot()
    case 'new': {
      const run = button.name === 'run'
      if (d.sample === '0' && !d.file?.size) throw Error('请选择可读取的标书文件')
      if (d.sample === '1') fd.delete('file')
      if (run) fd.set('reuse', '1')
      const r = await api('/projects', fd)
      closePanel()
      history.pushState(null, '', '#p/' + r.id + '/' + (run ? 'analysis' : 'plan'))
      await route()
      if (run) await analyze()
      return
    }
    case 'editor': {
      let ids = JSON.parse(form.dataset.ids)
      let patch = { ...d }
      if (!('status' in d)) {
        patch = {}
        if (d.setOwner) patch.owner = d.owner
        if (d.setDue) patch.due_date = d.due_date
        if (!Object.keys(patch).length) throw Error('请选择要调整的字段')
      }
      return change('task', { ids, patch })
    }
    case 'members':
      return change('member', d)
    case 'remove':
      return change('delete', d)
    case 'target':
    case 'review':
      return change(form.getAttribute('id'), d)
    case 'filters':
      return
    case 'models':
      await api('/settings', d)
      form.reset()
      await settings()
      notice('设置已保存')
      return
    default:
      if (form.classList.contains('binding')) {
        await api('/settings', d)
        notice('关联已保存')
      }
  }
}
async function busy(el, fn) {
  if (!el || el.disabled) return
  el.disabled = true
  el.setAttribute('aria-busy', 'true')
  try {
    await fn()
  } catch (err) {
    notice(err.message, true)
  } finally {
    el.disabled = false
    el.removeAttribute('aria-busy')
  }
}
document.addEventListener('click', (ev) => {
  let el = ev.target.closest('[data-a]')
  if (el) busy(el, () => action(el.dataset.a, el.dataset.v))
})
document.addEventListener('submit', (ev) => {
  ev.preventDefault()
  busy(ev.submitter, () => submit(ev.target, ev.submitter))
})
document.addEventListener('input', (ev) => {
  const el = ev.target
  if (el.id === 'model-key') {
    $('#available').replaceChildren()
    $('#modelsList').replaceChildren()
  }
  if (el.name === 'q') listProjects(el.value).catch((err) => notice(err.message, true))
  if (el.name === 'search') {
    filter.search = el.value
    renderTasks()
  }
})
document.addEventListener('change', async (ev) => {
  const el = ev.target
  if (el.id === 'all')
    document.querySelectorAll('[name=chosen]').forEach((x) => (x.checked = el.checked))
  if (el.form?.id === 'filters' || el.name === 'sort') {
    filter[el.name] = el.value
    renderTasks()
  }
  if (['result', 'type'].includes(el.name)) {
    reqFilter[el.name] = el.value
    locale.html($('#body'), requirements())
  }
  if (['sample', 'file'].includes(el.name)) {
    const form = el.form,
      box = $('#preview')
    $('#file').hidden = form.sample.value === '1'
    if ($('#file').hidden) locale.html(box, source(sample))
    else if (form.file.files.length) {
      locale.text(box, '正在解析…')
      try {
        let r = await api('/preview', new FormData(form))
        if (form.sample.value === '0' && box.isConnected) locale.html(box, source(r.parts))
      } catch (err) {
        locale.text(box, err.message)
      }
    } else locale.text(box, '请选择标书')
  }
})
window.addEventListener('hashchange', route)
boot()
