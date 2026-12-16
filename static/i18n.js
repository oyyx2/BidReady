'use strict'

// Only interface copy is localized. Form values, stored content and quotes
// keep their original language and are never submitted through this dictionary.
const locale = (() => {
  const en = {
    模型服务: 'Model service',
    服务地址: 'Service host',
    '由服务端 LLM_BASE_URL 指定': 'Set by LLM_BASE_URL on the server',
    密钥已保存: 'API key saved',
    使用环境密钥: 'Environment key in use',
    移除密钥: 'Remove key',
    '输入新密钥以替换，留空则保持不变':
      'Enter a replacement or leave blank to keep the current key',
    '粘贴模型服务的 API Key': 'Paste your provider’s API key',
    '密钥在本机服务端加密保存，供所有项目使用。查询不会保存密钥。':
      'The local server encrypts the key for all projects. Listing models does not save it.',
    '关联后，成员可更新分配给该档案的任务进度。':
      'Once linked, members can update tasks assigned to their profile.',
    数据使用说明: 'Data use',
    '正在查询可用模型…': 'Loading models…',
    '服务未返回模型，请手动输入模型 ID。': 'No models returned. Enter model IDs manually.',
    查看可用模型: 'View available models',
    '可在下方输入框中选择模型或手动填写 ID。': 'Choose a model below or enter its ID.',
    '移除后将使用服务端环境密钥。若未设置环境密钥，完整分析将不可用。':
      'The server will fall back to its environment key. Without that key, full analysis will be unavailable.',
    取消: 'Cancel',
    确认移除: 'Confirm removal',
    已移除保存的密钥: 'Saved key removed',
    设置已保存: 'Settings saved',
    关联已保存: 'Profile link saved',
    '请管理员在模型设置中填写 API Key 或配置 LLM_API_KEY。':
      'Ask an administrator to enter an API key in Model settings or configure LLM_API_KEY.',
    'API Key 格式无效，请检查空格和换行。': 'Invalid API key. Check for spaces or line breaks.',
    '无法读取已保存的密钥，请在模型设置中重新配置。':
      'Cannot read the saved key. Enter it again in Model settings.',
    '请将 API Key 填入专用输入框。': 'Use the API key field for your key.',
    '正在载入 BidReady…': 'Loading BidReady…',
    'ABC SECURITIES　/　投标准备工作台': 'ABC SECURITIES   /   BID WORKSPACE',
    让每一次投标: 'Keep every bid',
    '都有条不紊。': 'on track.',
    登录工作台: 'Sign in to BidReady',
    '使用 BidReady 本地账号继续': 'Use your local account to continue.',
    账号: 'Username',
    密码: 'Password',
    登录: 'Sign in',
    '首次启动的账号信息保存在本机 data/bidready.accounts':
      'Find your initial credentials in data/bidready.accounts on this computer.',
    '项目 / 历史': 'Projects',
    内部资质: 'Qualifications',
    模型设置: 'Model settings',
    退出登录: 'Sign out',
    关闭: 'Close',
    负责人: 'Owner',
    只读: 'Viewer',
    成员: 'Member',
    新建项目: 'New project',
    搜索项目或文件: 'Search projects or files',
    搜索项目: 'Search projects',
    '正在读取项目…': 'Loading projects…',
    返回项目: 'Back to projects',
    已分析: 'Analyzed',
    计划草稿: 'Planning draft',
    计划目标: 'Target date',
    待设置: 'Not set',
    任务进度: 'Progress',
    没有匹配的项目: 'No matching projects',
    '新建项目，开始准备投标': 'Create a project to start preparing your bid',
    上传标书或使用样例: 'Upload a tender or use the sample',
    '项目名称（可选）': 'Project name (optional)',
    默认使用文件名或分析标题: 'Defaults to the filename or extracted title',
    业务时区: 'Project time zone',
    原版样例: 'Sample tender',
    上传标书: 'Upload tender',
    '可搜索 PDF / DOCX · 上限 20 MB': 'Searchable PDF or DOCX · 20 MB maximum',
    全文预览: 'Full text preview',
    '排期草稿无需密钥。完整分析会优先补写同一文档的已有草稿。':
      'Planning requires no API key. Analysis will update an existing draft for the same document if available.',
    '仅使用公开或模拟标书。完整分析将把提取文本和模拟经历发送至配置的模型服务。本地保存提取的全文、引文及复核笔记。':
      'Use only public or simulated tenders. Analysis sends extracted text and simulated experience to the configured model service. Extracted text, quotes and review notes are saved locally.',
    '截止冲突 · 待核实': 'Conflicting deadlines · Verify',
    未识别: 'Not detected',
    '未识别官方截止，请设置内部计划目标。':
      'No official deadline detected. Set an internal target date.',
    任务日程: 'Schedule',
    人员与排期: 'Staffing & plan',
    资格分析: 'Analysis',
    来源与复核: 'Review',
    报告: 'Reports',
    项目工作台: 'Workspace',
    操作记录: 'Activity',
    排期预览: 'Preview plan',
    新建任务: 'New task',
    官方截止: 'Official deadline',
    官方截止与原文: 'Official deadline and source',
    '全部 All': 'All',
    今天: 'Today',
    本周: 'This week',
    我的任务: 'My tasks',
    逾期: 'Overdue',
    未排期: 'Unscheduled',
    待分配: 'Unassigned',
    待办任务: 'Open tasks',
    今日到期: 'Due today',
    逾期未完成: 'Overdue',
    已完成: 'Completed',
    完成进度: 'Progress',
    日程: 'Agenda',
    周历: 'Week',
    列表: 'List',
    搜索任务: 'Search tasks',
    '搜索任务…': 'Search tasks…',
    '导出个人 Agent 工作包': 'Export Personal Agent work pack',
    '仅包含本人未完成任务及关联证据；请确认授权后再交给外部 Agent。':
      'Includes only your unfinished tasks and linked evidence. Confirm authorization before sharing with an external Agent.',
    '暂无本人未完成任务；请确认账号已关联员工档案，或任务已分配给 @账号。':
      'No unfinished personal tasks. Link your staff profile or assign tasks to @username.',
    '暂无本人未完成任务': 'No unfinished tasks assigned to you',
    '只读成员不能导出个人 Agent 工作包': 'Read-only members cannot export Personal Agent work packs',
    筛选: 'Filters',
    全部负责人: 'All owners',
    全部优先级: 'All priorities',
    全部状态: 'All statuses',
    从: 'From',
    至: 'To',
    重置: 'Reset',
    手工: 'Manual',
    重新打开: 'Reopen',
    标记完成: 'Mark complete',
    添加任务: 'Add task',
    上一周: 'Previous week',
    下一周: 'Next week',
    回到本周: 'Back to this week',
    '◆ 官方截止': '◆ Deadline',
    '◆ 内部目标': '◆ Target',
    日期: 'Date',
    优先级: 'Priority',
    标题: 'Title',
    状态: 'Status',
    排序依据: 'Sort by',
    '降序 ↓': 'Descending ↓',
    '升序 ↑': 'Ascending ↑',
    '批量改派 / 改期': 'Reassign / reschedule',
    全选: 'Select all',
    任务: 'Task',
    截止日期: 'Due date',
    来源: 'Source',
    选择任务: 'Select task',
    暂无符合条件的任务: 'No tasks match your filters',
    清除筛选: 'Clear filters',
    预览排期: 'Preview plan',
    '待分配，可输入团队名或 @账号': 'Unassigned, team name or @username',
    任务详情: 'Task details',
    改派负责人: 'Reassign tasks',
    任务标题: 'Task title',
    '输入姓名关联档案，@账号 直接分配给项目成员，留空为待分配。':
      'Enter a profile name or @username to assign a project member. Leave blank to keep the task unassigned.',
    调整日期: 'Change due date',
    任务状态: 'Task status',
    保存任务: 'Save task',
    仅可查看此任务: 'This task is read-only.',
    推荐牵头人: 'Suggested lead',
    备选人: 'Backup lead',
    待确认候选: 'Pending candidate',
    人员推荐: 'Staffing suggestions',
    产品待确认: 'Product to confirm',
    更新人员推荐: 'Refresh suggestions',
    需核实: 'Verify',
    承销执行: 'Execution',
    尽职调查: 'Due diligence',
    研究支持: 'Research support',
    独立复核: 'Independent review',
    '需核实牵头人资质和可用性。应用排期前不会提交任何分配。':
      'Verify the lead’s credentials and availability. Assignments take effect when you apply the schedule.',
    内部计划目标: 'Internal target date',
    保存目标: 'Save target',
    '仅按周一至周五倒排，请核实节假日、人员可用性及签核安排。调整内部目标不会改动官方截止或已有任务日期。':
      'The plan counts back Monday through Friday. Check holidays, staff availability and sign-off dates. Changing the target preserves the official deadline and existing task dates.',
    '工期不足，部分建议日期已过，请优先核实。':
      'Some proposed dates have already passed. Review these tasks first.',
    变更: 'Change',
    '阶段 / 要求': 'Stage / requirement',
    拟新增: 'New',
    将补齐: 'Fill missing fields',
    已存在: 'Existing',
    应用排期: 'Apply schedule',
    '请先保存内部计划目标。': 'Save an internal target date first.',
    'Plan from document · 计划草稿': 'Planning draft',
    暂无完整分析: 'No analysis yet',
    全部要求: 'All requirements',
    'Mandatory · 强制要求': 'Mandatory requirements',
    全部结论: 'All results',
    结论: 'Result',
    全部类型: 'All types',
    类型: 'Type',
    添加复核跟进任务: 'Add follow-up tasks',
    '要求 / 来源': 'Requirement / source',
    类型与类别: 'Type and category',
    生效结论: 'Current result',
    内部证据: 'Internal evidence',
    建议行动: 'Recommended action',
    没有符合条件的要求: 'No matching requirements',
    标书全文: 'Full tender text',
    '旧版历史仅保留条款引文。': 'Legacy records contain only quoted clauses.',
    未复核: 'Not reviewed',
    找不到关联要求: 'Linked requirement not found',
    无可核实引文: 'No verified quote',
    '原始 AI 结果': 'Original AI result',
    '原始建议 ·': 'Original recommendation ·',
    '当前建议 ·': 'Current recommendation ·',
    人工决定: 'Human decision',
    '理由或证据（改变 AI 结论时必填）': 'Reason or evidence (required to override the AI result)',
    保存复核: 'Save review',
    复核记录: 'Review history',
    'Simulated Data · 仅供决策支持，请对照原标书核实完整性。':
      'Simulated Data · Decision support only. Check completeness against the original tender.',
    待核验: 'Unverified',
    是: 'Yes',
    否: 'No',
    公司档案: 'Company profile',
    团队档案: 'Team profiles',
    查看档案: 'View profile',
    'Yancheng · CSRC 监管分类': 'Yancheng · CSRC classifications',
    合规覆盖: 'Compliance coverage',
    职级: 'Rank',
    工作年限: 'Years of experience',
    债券业务年限: 'Years in bond business',
    业务方向: 'Focus',
    技能: 'Skills',
    项目总数: 'Total projects',
    专项债券执行资质: 'Specialized bond execution qualification',
    证书与证据: 'Credentials and evidence',
    证书: 'Credential',
    证据状态: 'Verification',
    说明: 'Evidence',
    有效期至: 'Valid through',
    已核证: 'Verified',
    待核证: 'Pending verification',
    未确认: 'Unconfirmed',
    债券产品经历: 'Bond experience',
    产品: 'Product',
    项目数: 'Projects',
    牵头数: 'Led',
    角色: 'Role',
    职责: 'Responsibilities',
    密钥已配置: 'API key configured',
    未配置密钥: 'No API key',
    保存设置: 'Save settings',
    查询模型列表: 'List models',
    账号与档案关联: 'Link accounts to profiles',
    未关联: 'Unlinked',
    关联档案: 'Linked profile',
    保存关联: 'Save link',
    项目成员: 'Project members',
    未关联档案: 'No linked profile',
    权限: 'Role',
    移出项目: 'Remove from project',
    更新成员: 'Update member',
    永久删除项目: 'Permanently delete project',
    '将删除分析、复核、任务和操作记录。请输入项目全名确认。':
      'This deletes the analysis, reviews, tasks and activity history. Enter the full project name to confirm.',
    确认永久删除: 'Delete permanently',
    暂无操作记录: 'No activity yet',
    已保存: 'Saved',
    重试: 'Retry',
    请先选择任务: 'Select tasks first.',
    请选择可读取的标书文件: 'Choose a readable tender document.',
    请选择要调整的字段: 'Choose the fields to update.',
    '正在解析…': 'Reading document…',
    请选择标书: 'Choose a tender file.',
    '项目已被更新。请刷新并核对最新内容后再保存。':
      'This project changed. Refresh and review the latest version before saving.',
    输入无效: 'Invalid input.',
    '文件过大，请上传不超过 20 MB 的文件': 'Upload a file no larger than 20 MB.',
    '该档案已有账号关联，请先解除原关联。': 'This profile is already linked. Unlink it first.',
    '操作未完成，请检查输入和本地服务后重试。':
      'Check your input and the local service, then try again.',
    请求来源无效: 'Invalid request origin.',
    请登录: 'Please sign in.',
    账号或密码错误: 'Incorrect username or password.',
    仅管理员可操作: 'Administrator access required.',
    项目不存在或无权访问: 'Project unavailable or access denied.',
    仅项目负责人可操作: 'Only the project owner can do this.',
    请选择文件: 'Choose a file.',
    '请使用有效的 IANA 时区': 'Enter a valid IANA time zone.',
    '日期须在 2000 至 2100 年之间': 'Enter a year from 2000 to 2100.',
    日期无效: 'Invalid date.',
    没有调整权限: 'You do not have permission to make this change.',
    请输入任务标题: 'Enter a task title.',
    任务不存在: 'Task not found.',
    只能更新本人任务: 'You can only update your own tasks.',
    请先保存计划目标: 'Save the target date first.',
    '改变 AI 结论时必须填写理由或证据': 'Provide a reason or evidence to change the AI result.',
    请核对项目名称: 'Check the project name.',
    分析完成: 'Analysis complete.',
    '分析失败，请检查模型配置并重试。原有记录已保留。':
      'Analysis failed. Check model settings and retry. Existing records are unchanged.',
    '历史记录未保留全文，请用原文件新建项目。':
      'Full text unavailable. Create a project with the original file.',
    '已有分析，重新分析请新建独立项目以保留复核记录。':
      'Create a separate project to analyze again and preserve existing reviews.',
    '正在读取标书…': 'Reading tender…',
    暂无完整报告: 'No complete report yet.',
    'PDF 生成失败，请下载 CSV 或 Markdown。':
      'PDF generation failed. Download CSV or Markdown instead.',
    '阶段 ·': 'Stage ·',
    查看关联要求: 'View requirement',
    '来源文件 ·': 'Source file ·',
    '来源与复核 ·': 'Source review ·',
    '截止日期 ·': 'Due date ·',
    '· 团队档案': '· Team profile',
    '提取覆盖异常，请对照原文核实': 'Partial extraction. Check the original document at',
    '成员 ·': 'Members ·',
    下载: 'Download',
    批量调整: 'Bulk update',
    'Securities qualification (证券从业资格)': 'Securities qualification',
  }
  const demo = {
    '海港交通集团 2026 年公司债承销项目': 'Harbor Transit Group · 2026 Corporate Bond Underwriting',
    确认投标主体资质与授权范围: 'Confirm bidder eligibility and authorization',
    核对发行人近三年财务报表: 'Review the issuer’s financial statements for the past three years',
    整理项目尽职调查清单: 'Prepare the due diligence checklist',
    收集同类公司债发行案例: 'Gather comparable corporate bond issuances',
    复核承销团队资质及证明材料: 'Verify team credentials and supporting documents',
    提交合规声明与评级证明: 'Submit compliance declarations and rating evidence',
    更新承销方案与报价测算: 'Update the underwriting proposal and pricing estimates',
    安排内部签核会议: 'Schedule the internal approval meeting',
    整理投标文件目录: 'Prepare the tender document index',
  }
  // Values stay in the original API vocabulary even when their labels change.
  const zh = {
    Open: '未完成',
    Done: '已完成',
    'To do': '待办',
    'In progress': '进行中',
    High: '高',
    Normal: '普通',
    Low: '低',
    Matched: '已匹配',
    'Needs Verification': '待核验',
    'Gap Identified': '存在缺口',
    Mandatory: '强制要求',
    Scoring: '评分项',
    Other: '其他',
    'Chat model': '对话模型',
    'Embedding model': '向量模型',
    'Tender Qualification Review Report': '投标资格复核报告',
    Company: '公司',
    'Credit rating': '信用评级',
    Agency: '评级机构',
    'Rating scale': '评级标准',
    'Valid through': '有效期至',
    'Registered capital (CNY)': '注册资本（元）',
    'Bond underwriting': '债券承销',
    'Bond deals (3 years)': '近三年债券项目数',
    'Bond volume (3 years, CNY)': '近三年承销金额（元）',
    'Major sanctions (3 years)': '近三年重大监管处罚',
    'Business license valid': '营业执照有效',
    'Independent civil liability': '独立承担民事责任',
    'Sound accounting system': '健全的财务会计制度',
    'Business reputation record': '商业信誉记录',
    'Tax compliance record': '纳税合规记录',
    'Bond servicing and execution capability': '债券服务及执行能力',
    'CSRC bond underwriting permission': '证监会债券承销许可',
    'Relevant bond business or servicing penalties': '相关债券业务或服务处罚',
    'Major business violations': '重大经营违法记录',
    'Dishonesty listings': '失信名单记录',
    from: '起始日期',
    through: '截止日期',
    'CFA charter': 'CFA 特许资格',
    'CPA qualification': 'CPA 注册会计师资格',
    'ACCA membership': 'ACCA 会员资格',
  }
  const key = 'bidready.language'
  let lang = localStorage.getItem(key) === 'en' ? 'en' : 'zh-CN'
  const original = new WeakMap()
  const dates = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
  const rules = [
    [/^任务进度\s+(\d+\/\d+)$/, 'Progress  $1'],
    [
      /^(\d{4}-\d\d-\d\d(?: \d\d:\d\d)?) (北京时间|香港时间|中国标准时间)$/,
      (_, date, zone) =>
        date +
        ' ' +
        {
          北京时间: 'Beijing time',
          香港时间: 'Hong Kong time',
          中国标准时间: 'China Standard Time',
        }[zone],
    ],
    [/^待分配 · (High|Normal|Low)$/, 'Unassigned · $1'],
    [/^(\d+)月(\d+)日$/, (_, m, d) => dates.format(Date.UTC(2000, m - 1, d))],
    [
      /^星期([日一二三四五六])(.*)$/,
      (_, day, tail) =>
        ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']['日一二三四五六'.indexOf(day)] + tail,
    ],
    [
      /^(\d+) 项任务　·　已完成 (\d+)$/,
      (_, n, d) => n + ' ' + (n === '1' ? 'task' : 'tasks') + ' · ' + d + ' done',
    ],
    [
      /^(新增或补齐 )?([\d /]+) 项任务$/,
      (_, added, n) => (added ? 'Added or updated ' : '') + n + (n === '1' ? ' task' : ' tasks'),
    ],
    [/^(\d+) 个项目$/, (_, n) => n + (n === '1' ? ' project' : ' projects')],
    [/^批量调整 · (\d+) 项$/, 'Bulk update · $1'],
    [
      /^包含全部 (\d+) 项要求，采用当前生效结论。筛选条件不影响报告。$/,
      'Includes all $1 requirements with current decisions. Filters do not affect downloads.',
    ],
    [/^(\d{4}-\d\d-\d\d) 至 (\d{4}-\d\d-\d\d)$/, '$1 – $2'],
    [
      /^(待分配|未排期|成员 ·|阶段 ·|查看关联要求|截止日期 ·|来源与复核 ·|下载|提取覆盖异常，请对照原文核实) (.+)$/,
      (_, label, v) => en[label] + ' ' + v,
    ],
    [/^(\w+) · 团队档案$/, '$1 · Team profile'],
    [
      /^(\S+) · (成员|只读|负责人) · (.+)$/,
      (_, u, role, p) => u + ' · ' + en[role] + ' · ' + (p === '未关联档案' ? en[p] : p),
    ],
  ]
  function translate(value) {
    const s = value.trim()
    if (lang !== 'en') return Object.hasOwn(zh, s) ? value.replace(s, () => zh[s]) : value
    if (!/[\u3400-\u9fff]/.test(s)) return value
    let label = en[s] || demo[s]
    if (!label) {
      const rule = rules.find(([pattern]) => pattern.test(s))
      if (rule) label = s.replace(...rule)
    }
    return label ? value.replace(s, () => label) : value
  }
  // Keep bindings on the actual nodes. No rerender, reload, form reset or API mutation.
  function apply(container) {
    const walker = document.createTreeWalker(
      container,
      NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
      {
        acceptNode(node) {
          return node.nodeType === 1 && node.matches('[translate=no],textarea,svg,datalist')
            ? NodeFilter.FILTER_REJECT
            : NodeFilter.FILTER_ACCEPT
        },
      },
    )
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.nodeType === 3) {
        const src = original.get(node) ?? node.data
        const label = translate(src)
        if (node.data !== label) {
          original.set(node, src)
          node.data = label
        }
      } else {
        for (const a of ['placeholder', 'aria-label', 'title']) {
          const attr = node.getAttributeNode(a)
          if (!attr) continue
          const src = original.get(attr) ?? attr.value
          const label = translate(src)
          if (label !== attr.value) {
            original.set(attr, src)
            attr.value = label
          }
        }
      }
    }
    container.querySelectorAll('[data-a=language]').forEach((el) => {
      el.querySelector('span').textContent = lang === 'en' ? '中文' : 'EN'
      el.title = el.ariaLabel = lang === 'en' ? '切换到中文' : 'Switch to English'
    })
  }
  function refresh() {
    document.documentElement.lang = lang
    document.title = lang === 'en' ? 'BidReady · Bid workspace' : 'BidReady · 投标准备工作台'
    apply(document.body)
  }
  function toggle() {
    lang = lang === 'en' ? 'zh-CN' : 'en'
    localStorage.setItem(key, lang)
    refresh()
  }
  function html(node, markup) {
    node.innerHTML = markup
    apply(node)
  }
  function text(node, value) {
    node.textContent = value
    apply(node)
  }
  refresh()
  return { html, text, toggle, demo }
})()
