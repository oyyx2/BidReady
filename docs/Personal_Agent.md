# Personal Agent Handoff｜增量功能说明

基于队友的 BidReady-codex.zip 原版。只加一个只读的个人 Agent 工作包导出入口，不改变既有模型、向量匹配、资质规则、排期、账号/角色、历史、报告、画面风格和依赖。

## 操作

1. 使用原来的账号登录，打开已有项目，进入「任务日程」→「我的任务」。
2. 确保至少一个未完成任务分配给当前账号（@账号）或已关联的员工档案。未关联时可由负责人分配给 @账号，或按原方式由管理员在模型设置中关联档案。
3. 点击「导出个人 Agent 工作包」，得到 BidReady-Personal-Agent.md。该文件含可直接交给个人 AI 助手的指令，以及 JSON 格式的本人任务、优先级、内部目标日期、关联要求与证据、建议完成核查标准。
4. 检查授权及内容后再将文件交给个人 Agent，请其生成执行步骤、核查材料、沟通草稿和预期输出。实际操作须人工确认。文件不包含整个标书、其他员工的任务、原始私密复核备注或密钥等配置字段。

此入口无需模型密钥，不自动调用模型，不改变任何审核结论、任务、截止日期、数据库或历史。工作包只给项目负责人及成员；只读成员的原有报告下载权限不变。工作包使用当前服务端身份，而非由浏览器选择任意负责人。证据段可能包含招标条款中已有的相关人员信息，应检查后再分享。

## 更新原项目（不动本地数据）

保留现有 ZIP 及其解压目录，先备份下列 3 个原文件。将补丁 ZIP 的文件按同名路径覆盖/添加到 **BidReady-codex** 项目根目录，然后停止并重启原 Flask 服务。无须重新创建数据库、重新装依赖或改账号。

| 路径 | 修改 |
| --- | --- |
| app.py | 新增 1 个认证保护的 GET 下载接口和 1 个模块 import |
| static/app.js | 新增仅在我的任务中显示的导出入口及下载动作 |
| static/i18n.js | 新增该入口及反馈的英文翻译 |
| personal_agent.py | 新增独立、只读的工作包构造器 |
| tests/test_personal_agent.py | 新增测试（不修改既有验收脚本） |
| docs/Personal_Agent.md | 本说明 |

如需撤回功能，恢复上列原先存在的三个文件，删除新模块及其测试和说明，再重启。原数据库、既有账号和项目均不需要迁移。

## 验证

执行：`python -m unittest discover -s tests -p test_personal_agent.py -v`。

本开发环境纯逻辑测试 7 项通过（本人范围、未关联账号、证据范围、人工复核保留、手工任务、无修改、双语及 Markdown 引文隔离）；新增 4 项 Flask HTTP 集成测试因依赖未能安装而跳过。Python 编译、两份 JavaScript 的 Node 语法检查通过。未重新运行队友的完整浏览器验收，未使用真实密钥、未运行外部模型。请在原已能运行的环境中执行新增测试，并登录核对中/英文界面与下载。


## 完整包首次启动（本 ZIP）

完整版代码与原版一致，仅合并上文增量功能。为避免带入他人本地凭据，
不附带已有运行数据库、历史项目、会话、明文账号文件或模型解密文件；
模拟 ABC Securities 公司及五人档案、内置 Harbor Transit 样例和
demo 任务生成器均保留。第一次启动请运行原版 init 与 demo 命令。

Windows PowerShell（进入解压后的 BidReady-codex 文件夹）：

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe app.py init
.\.venv\Scripts\python.exe app.py demo
.\.venv\Scripts\python.exe app.py
```

macOS/Linux 按原 README.md 执行。浏览器打开 http://127.0.0.1:5188。
登录账号初始密码由程序生成到本机 data/bidready.accounts，请勿分享。
如要使用已存在的历史和本地设置，应使用增量补丁更新自己原来的目录，
而不要把包含凭据的运行数据库作为团队分发包。
