# BidReady

BidReady is an AI-assisted tender readiness and execution planning application for financial institutions. This course prototype demonstrates the workflow with a simulated bond-underwriting mandate. It runs locally as a single Python process: Flask and SQLite on the server, and native HTML, CSS, and JavaScript in the browser.

The firm profile, staff records, sample tender, and demo tasks are **simulated data**. They are not records from a real institution.

![Demo project schedule](docs/br-desk.png)

[Sign-in](docs/br-login.png) · [English workspace](docs/br-en.png) · [Narrow layout](docs/br-mobile.png) · [Model settings](docs/br-settings.png) · [Acceptance note](docs/验收记录.md) · [Personal Agent handoff](docs/Personal_Agent.md)

## Business problem

Preparing a financial-institution bid usually means reading a long tender, comparing clauses with internal qualifications, chasing evidence, and coordinating owners and dates across a team. Much of that work is repetitive, and qualification gaps often appear late.

BidReady is designed to:

- compare extracted tender requirements with a simulated firm profile and staff records
- show whether each requirement is matched, still needs verification, or is a gap, together with the source excerpt and the evidence used
- keep a human decision on top of the model result, with a reason when the conclusion changes
- turn open items into prioritized tasks, staff suggestions, and an internal weekday timeline
- give project owners, members, and read-only viewers a shared local workspace

These are the intended uses of the prototype. They are not measured results from a live deployment or from a real company’s bid process.

## Core features

- **Tender document analysis.** Load the built-in Harbor Transit sample or upload a searchable PDF or DOCX. The parser keeps located text (PDF pages, DOCX paragraphs, and table rows). Uploads are limited to 20 MB, and an expanded DOCX is limited to 100 MB. The original file is not stored; the extracted text is.
- **Qualification matching.** `Run Analysis` sends the extracted text and the simulated experience profiles to the configured model service. Extraction uses the chat model. Embedding vectors rank similar experience for review. Deterministic rules in `legacy/backend.py` then mark each requirement as Matched, Needs Verification, or Gap Identified. Similarity ranks candidates for a person to review; it does not prove eligibility.
- **Traceable evidence.** Each requirement keeps its source location, source excerpt, internal evidence, and suggested action.
- **Human review.** A reviewer can keep or change the model conclusion. Changing it requires a written reason. Choosing “not reviewed” restores the original model decision. Follow-up tasks use the effective conclusion. Tasks that were edited or completed by hand are left as they are.
- **Prioritized tasks and timeline.** `Plan from document` does not call a model. After an internal target date is saved, the draft schedule counts Monday–Friday only. Existing non-empty dates, owners, and completed tasks are not overwritten. Holidays, availability, and sign-off still need a person to check them.
- **Staff recommendations.** The staffing plan suggests a lead and supporting roles from the simulated team and the detected bond product. Recommendations can be refreshed from Staffing & plan. They remain suggestions.
- **Account and project access.** Local accounts are created on first initialization. A project owner grants member or read-only access per project. Members can update progress on tasks assigned to their `@account` or linked staff profile. Read-only members can view and download reports. Every account can create its own projects. The administrator maintains model settings and the one-to-one link between an account and a staff profile. Administrator status does not grant access to other people’s projects.
- **Report export.** PDF, CSV, and Markdown reports are generated from the stored analysis, including review notes. Report contents ignore the current on-screen filters.
- **Personal Agent work package.** From My tasks, an owner or member can download `BidReady-Personal-Agent.md` for unfinished tasks assigned to the signed-in account or linked profile. The file is a handoff: instructions for a personal assistant, plus JSON for those tasks, priorities, internal dates, linked requirements, and evidence. BidReady does not call a model, change the database, or carry out work outside the application. See [docs/Personal_Agent.md](docs/Personal_Agent.md).

The interface language can be switched with **EN / 中文** on the sign-in page, the workspace header, or an open drawer. The browser stores the choice locally. Switching language does not reload the page or submit unsaved edits. User-entered text, tender excerpts, model evidence, and exported reports stay in their original language. Built-in demo titles and tasks have Chinese and English display text; editors still show the saved source text.

## System architecture

The supported entry point is `app.py`. It serves the static workspace, authenticates browser sessions, and runs analysis jobs in a small in-process thread pool. Qualification rules, parsing, embeddings, staffing, weekday planning, and report rendering live in `legacy/backend.py`. The older Streamlit file `legacy/app.py` is kept for comparison and is not the web application.

```mermaid
flowchart TB
  UI["Browser workspace<br/>static HTML, CSS, and JavaScript"]
  APP["app.py<br/>sessions, projects, review, jobs, downloads"]
  STORE["storage.py<br/>SQLite transactions, tasks, audit, legacy import"]
  KEYS["model_keys.py<br/>Fernet-encrypted API key"]
  PACK["personal_agent.py<br/>read-only work-package export"]
  CORE["legacy/backend.py<br/>parse, extract, rules, embeddings, staffing, reports"]
  DB[("Local SQLite database")]
  SECRET["Local Fernet key and account file<br/>not part of the repository"]
  LLM["Configured model service<br/>/models, /chat/completions, /embeddings"]

  UI --> APP
  APP --> STORE
  APP --> KEYS
  APP --> PACK
  APP --> CORE
  STORE --> DB
  KEYS --> DB
  KEYS --> SECRET
  CORE --> LLM
```

Simulated company and staff profiles are constants in `legacy/backend.py`. They are not loaded from an external customer system. Analysis progress is kept in memory and is lost if the process stops.

## Technology stack

| Area | Choice in this repository |
| --- | --- |
| Language | Python 3.13 (the version recorded in the acceptance note) |
| Web server | Flask, bound to `127.0.0.1` |
| Database | SQLite through the standard library |
| Time zone | IANA zones through `zoneinfo`, with `tzdata` on Windows |
| Interface | Native HTML, CSS, and JavaScript, with no Node build |
| Documents | PyMuPDF for PDF text, python-docx for DOCX |
| Models | HTTP calls to the configured chat, embeddings, and model-list endpoints |
| Retrieval | Embedding vectors and cosine similarity, used only to rank experience for review |
| Configuration | `.env` via python-dotenv, plus administrator settings stored in SQLite |
| Key storage | Fernet (`cryptography`) for an API key saved from the settings screen |
| Tests | `unittest` for the Personal Agent export; Playwright for the browser acceptance script |

Runtime dependencies are pinned in [requirements.txt](requirements.txt). Browser tests add Playwright through [requirements-test.txt](requirements-test.txt). `tzdata` is included so Python on Windows can resolve `Asia/Shanghai`. macOS and Linux already provide that time-zone database.

## Installation and quick start

Use the `BidReady-codex` directory, the folder that contains `app.py`. Python 3.13 is the documented runtime. The commands below create a virtual environment, install dependencies, create the local database, load the simulated project, and start the server.

Open [http://127.0.0.1:5188](http://127.0.0.1:5188). The server listens on loopback only. The default port is `5188` (`PORT` in `.env`).

Initialization creates any missing tables. On a new database it also writes local accounts and random passwords to `data/bidready.accounts`, one account per line. That file is created with mode `0600` where the operating system honors it. Keep it on the machine that runs BidReady. Do not commit it or send it with the project.

`init` and a normal launch both create missing tables and accounts. `demo` adds the sample project only when the project list is empty. Skip `demo` if you want an empty workspace.

### Windows (PowerShell)

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe app.py init
.\.venv\Scripts\python.exe app.py demo
.\.venv\Scripts\python.exe app.py
```

Calling the virtual environment’s `python.exe` avoids a PowerShell execution-policy block on `Activate.ps1`. If `python` is not on `PATH`, install Python 3.13 and reopen the terminal.

### macOS and Linux

```sh
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r requirements.txt
python3 app.py init
python3 app.py demo
python3 app.py
```

On some systems the Python 3 command is `python` rather than `python3`. Use whichever command runs Python 3.13.

### Optional legacy import

A previous Streamlit history database can be copied in one direction. The import reads the source database in read-only mode and does not modify it. Already imported IDs are skipped, including IDs that were later deleted. Older records often have no full document text, so only the stored excerpts remain. Run the import as the person who already has the old file.

```sh
python3 app.py init
sqlite3 -readonly "$HOME/.bidready/history.sqlite3" ".backup 'data/legacy-copy.sqlite3'"
python3 app.py import data/legacy-copy.sqlite3 --owner admin
```

On Windows, use the virtual environment’s Python and a path you can read. The `sqlite3` backup step needs the SQLite command-line tool. `python app.py import` with no path reads `~/.bidready/history.sqlite3` in read-only mode. The copy placed under `data/` is local runtime data and is ignored by Git.

To back up this application, copy the SQLite database together with the account file and the Fernet key that sit beside it, and store that copy outside the repository.

## API configuration

Model calls are optional. The schedule, the built-in sample, manual tasks, and the Personal Agent download work without an API key. `Run Analysis` and **Query model list** require one.

You can configure the service in either of two ways. The settings screen does not change the base URL; that value comes from the environment.

### Environment file

Copy [.env.example](.env.example) to `.env` in this directory and restart the application. `storage.py` loads `.env` at startup. Do not commit `.env`.

| Variable | Role | Default when unset |
| --- | --- | --- |
| `LLM_BASE_URL` | Model service root. Requests go to `/models`, `/chat/completions`, and `/embeddings`. | `https://hkust.azure-api.net/hkust-genai/v1` |
| `LLM_API_KEY` | Key used when no key has been saved in the database for this base URL. Leave it empty to set the key in the UI instead. | empty |
| `LLM_MODEL` | Initial chat model ID, until an administrator saves another ID. | `gpt-4.1-mini` |
| `EMBEDDING_MODEL` | Initial embedding model ID, until an administrator saves another ID. | `text-embedding-3-small` |
| `BIDREADY_DB` | SQLite path. The account file and Fernet key use the same directory and file stem, with suffixes `.accounts` and `.fernet`. | `data/bidready.sqlite3` |
| `BIDREADY_ZONE` | Default IANA time zone for new projects. | `Asia/Shanghai` |
| `PORT` | Loopback port. | `5188` |

The HKUST Azure host is called with an `api-key` header. Any other base URL is called with `Authorization: Bearer`.

### Settings screen

An administrator can open [Model settings](http://127.0.0.1:5188/#settings) after signing in.

![Model settings](docs/br-settings.png)

- The service host is shown for confirmation. It follows `LLM_BASE_URL`.
- Paste an API key and use **Query model list** to ask the target service which model IDs it exposes. That query uses the typed key and does not, by itself, store the key.
- Choose or type the chat and embedding model IDs, then choose **Save settings**. Later analysis jobs use the saved IDs immediately.
- The key field never redisplays a stored key. Leaving it blank keeps the current key. Typing a new key replaces it.
- **Remove key** deletes the key saved for the current base URL. The server then falls back to `LLM_API_KEY`.
- A key saved in the interface applies to every project on this server, and it is stored separately for each `LLM_BASE_URL`.
- The saved key is encrypted with Fernet before it is written to SQLite. The encryption key file defaults to `data/bidready.fernet`, is created on first save, and is mode `0600` where the platform supports that mode. Keep the file with the database. Without it, a restored database cannot decrypt the saved key; enter the API key again. Do not commit the Fernet file.

Saved model IDs in the database take precedence over `LLM_MODEL` and `EMBEDDING_MODEL`.

The same screen links each local account to at most one simulated staff profile. That link is how task assignment and the Personal Agent export recognize “my” work when the owner field is a person name rather than `@account`.

## Demo walkthrough

1. Run `init`, then `demo`, then start `app.py` as shown above.
2. Open [http://127.0.0.1:5188](http://127.0.0.1:5188). Sign in with `admin` and the password on the first line of `data/bidready.accounts`. The other generated accounts are `owner`, `member`, and `viewer`. Those names make the acceptance tests easy to read. Project permissions are granted separately and are not implied by the account name.
3. Open **海港交通集团 2026 年公司债承销项目**. `demo` creates this project and nine simulated tasks only when the database has no projects. Task dates are calculated from the day you run `demo`. The command does not call a model.
4. Use the schedule to filter My tasks, unassigned work, unscheduled work, and overdue work. Overdue is evaluated in the project time zone and does not include completed tasks. Open a date or create a task. An owner can be a staff profile, a team label such as Compliance, or an `@account`. Clearing the owner and date leaves the task unassigned and unscheduled.
5. Open **Staffing & plan**. Save an internal target if you want a countdown. Preview the weekday plan, then apply it. Update staff suggestions from the same area. Nothing in this step requires a model.
6. Open **Analysis**. The demo project has no model result until you run one. **Run Analysis** needs a configured API key and sends extracted text plus simulated experience to the model service. If you only want to inspect the workspace, stop before this step. A finished analysis is kept; run another analysis by creating a separate project. Avoid editing the same project while a job is running. A version conflict stops the write and asks you to refresh.
7. From a requirement ID, read the source excerpt, internal evidence, and notes. Change a conclusion only with a reason.
8. Export a PDF, CSV, or Markdown report from the project. Reports include the stored review notes.
9. Assign at least one unfinished task to your `@account` or linked profile. Open **My tasks** and download the Personal Agent work package. Read it before sharing it. It is a draft handoff for a personal assistant, not an instruction for BidReady to execute the work.
10. As the project owner, open **Members** to grant member or read-only access. Deleting a project is at the bottom of that panel and requires the full project title. Deletion removes the analysis, plan, reviews, memberships, tasks, and audit rows.

**Projects / history** can also create a project from the Harbor Transit sample or from an uploaded searchable PDF or DOCX. Use public or simulated documents only. **Internal qualifications** shows the simulated ABC Securities profile and the five staff records.

## Data and security

| Data | What it is |
| --- | --- |
| ABC Securities profile, ratings, licenses, and the five staff biographies | Simulated constants compiled into `legacy/backend.py` |
| Harbor Transit sample and the nine demo tasks | Simulated tender text and tasks generated for the local demo |
| Anything you type or upload | Data you introduce on your own machine. This repository does not contain a real tender, customer list, or production credential |
| `data/bidready.sqlite3`, `data/bidready.accounts`, `data/bidready.fernet`, and `.env` | Local runtime files. Git ignores them |

During a full analysis, extracted tender text and the simulated experience text are sent to the model service configured by `LLM_BASE_URL`. Source excerpts, evidence, review notes, and reports then remain in the local database. Do not upload confidential tender documents or paste live client data into this prototype.

Passwords are stored as hashes. The sign-in cookie is HTTP-only, `SameSite=Strict`, and expires after 12 hours. The cookie is marked secure only when the request itself is HTTPS. This demo serves plain HTTP on loopback. API errors are redacted so that a configured key is not written back into a message.

The Personal Agent file is limited to the signed-in user’s unfinished tasks and the evidence linked to those tasks. It omits the full tender text, other people’s tasks, private review notes, and configuration secrets. Source excerpts can still name people or organizations that appeared in the tender. Check the file before sharing it.

## Testing and validation

Install the test dependencies into the same virtual environment:

```sh
python3 -m pip install -r requirements-test.txt
python3 -m playwright install chromium
```

On Windows, prefix those commands with `.\.venv\Scripts\python.exe -m` instead of `python3 -m`.

| Command | What it does |
| --- | --- |
| `python -m unittest discover -s tests -p test_personal_agent.py -v` | Checks Personal Agent scope, evidence, bilingual Markdown, and, when Flask is installed, the download route against a temporary database. No external model and no demo account file. |
| `python tests/acceptance.py` | Browser and HTTP acceptance test. It creates a temporary database and two loopback servers, drives Chromium, and uses a stand-in model. If `~/.bidready/history.sqlite3` exists, the script copies it into the temporary directory and writes only to that copy. If it does not exist, the script builds legacy records with the in-repo functions. The script expects the Fernet file mode to be `0600`. Windows does not report that Unix mode, so the assertion stops the script there. |
| `python tests/language.py` | Requires the app already running at `http://127.0.0.1:5188` with the demo project loaded. Checks language switching, unsaved input, filters, and bilingual search. Overwrites screenshots under `docs/`. |
| `python tests/visual.py` | Same running-demo requirement. Refreshes `docs/br-desk.png` and `docs/br-mobile.png`. |

A historical acceptance note is in [docs/验收记录.md](docs/验收记录.md). It records one macOS run of `python3 tests/acceptance.py` on 16 December 2026 and states that no live model provider was called. That note is a record of that run. It is not a claim that the tests have been re-executed on every later machine. Run the commands above in the environment you are using.

This repository does not treat a successful stand-in test as verification of a commercial model provider’s extraction quality, quota, or network access. It also does not include a single-sign-on, load, or production security test.

## Limitations and future development

This is a single-user-machine prototype:

- The server binds to `127.0.0.1`, uses one process, local sessions, and one SQLite file.
- Session lifetime is 12 hours. Analysis progress lives in memory. After a restart, an interrupted analysis has to be started again. The previous saved project is kept when a failed job does not commit.
- Weekday planning does not know public holidays, leave, or approval chains.
- Embedding retrieval only prioritizes which experience to read. Qualification decisions come from the extracted tests plus human review.
- There is no organization identity provider, account lifecycle, HTTPS termination, external secret manager, or controlled document store.
- Concurrent use is limited to one local process. More than one server instance would need a shared job queue, shared session state, and a database that supports that concurrency.
- The Personal Agent export downloads a file for a person to review and then give to their own assistant. It does not connect to an external agent, send messages, or update the bid.

An enterprise deployment would need those controls before any real tender or client data was introduced. Extraction quality would also need evaluation against the institution’s own documents and model service, which this prototype does not claim to have done.

## Project structure

```text
.
├── app.py                 # Flask routes, sessions, analysis jobs, downloads
├── storage.py             # SQLite schema, tasks, audit, one-way legacy import
├── model_keys.py          # Fernet storage for the API key
├── personal_agent.py      # Read-only Personal Agent work package
├── legacy/
│   ├── backend.py         # Parsing, extraction, rules, embeddings, plans, reports
│   └── app.py             # Earlier Streamlit entry, kept for comparison
├── static/                # Workspace HTML, CSS, JavaScript, and logo
├── tests/                 # Acceptance, language, visual, and Personal Agent tests
├── docs/                  # Screenshots, acceptance note, Personal Agent note
├── requirements.txt
├── requirements-test.txt
├── .env.example           # Sanitized configuration template
└── .gitignore
```

`BidReady-Codex-重建提示词.md` is the course reconstruction brief used while building this prototype. It is not required to run the application.
