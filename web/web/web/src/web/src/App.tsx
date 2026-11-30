import { useState } from "react";
import {
  Bot, Code2, Play, Square, Save, Download,
  RotateCcw, Activity, ShieldCheck, Terminal,
  FileCode2, AlertCircle
} from "lucide-react";

type Log = {
  type: "info" | "success" | "error" | "warning";
  message: string;
};

const starterCode = `// Naol Bot Studio
// Local demo strategy only.

function strategy(input) {
  const score = input.demoScore ?? 0;

  if (score >= 3) {
    return {
      action: "PAUSE",
      message: "Demo threshold reached"
    };
  }

  return {
    action: "CONTINUE_DEMO",
    message: "Local simulation only"
  };
}

console.log(strategy({ demoScore: 1 }));
`;

export default function App() {
  const [code, setCode] = useState(starterCode);
  const [fileName, setFileName] = useState("naol-bot.js");
  const [logs, setLogs] = useState<Log[]>([
    {
      type: "info",
      message: "Naol Bot Studio is ready."
    }
  ]);
  const [running, setRunning] = useState(false);
  const [score, setScore] = useState(1);
  const [output, setOutput] = useState("Simulator is ready.");

  const lines = code.split("\n").length;

  function log(type: Log["type"], message: string) {
    setLogs(old => [
      ...old,
      { type, message }
    ].slice(-100));
  }

  function saveCode() {
    const blob = new Blob([code], {
      type: "text/javascript"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = fileName.endsWith(".js")
      ? fileName
      : `${fileName}.js`;

    link.click();
    URL.revokeObjectURL(url);

    log("success", `Saved ${link.download}`);
  }

  function importCode(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (file.size > 500000) {
      log("error", "File size must be below 500 KB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setCode(String(reader.result ?? ""));
      setFileName(file.name);
      log("success", `Imported ${file.name}`);
    };

    reader.onerror = () => {
      log("error", "Could not read the file.");
    };

    reader.readAsText(file);
    event.target.value = "";
  }

  function runCode() {
    setRunning(true);
    log("info", "Starting local code test...");

    try {
      const safeConsole = {
        log: (...args: unknown[]) => {
          log("info", args.map(String).join(" "));
        },
        warn: (...args: unknown[]) => {
          log("warning", args.map(String).join(" "));
        },
        error: (...args: unknown[]) => {
          log("error", args.map(String).join(" "));
        }
      };

      const execute = new Function(
        "console",
        `"use strict";\n${code}`
      );

      execute(safeConsole);

      log("success", "Code execution finished.");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : String(error);

      log("error", message);
    } finally {
      setRunning(false);
    }
  }

  function runSimulation() {
    const action = score >= 3
      ? "PAUSE"
      : "CONTINUE_DEMO";

    const result = {
      demoScore: score,
      action,
      mode: "LOCAL SIMULATOR"
    };

    setOutput(JSON.stringify(result, null, 2));
    log("success", `Simulation result: ${action}`);
  }

  function stopTest() {
    setRunning(false);
    log("warning", "Test stopped.");
  }

  function resetCode() {
    setCode(starterCode);
    setFileName("naol-bot.js");
    setOutput("Simulator reset.");
    log("info", "Editor reset.");
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="logo">N</div>
          <div>
            <b>NAOL</b>
            <small>BOT STUDIO</small>
          </div>
        </div>

        <p className="side-title">WORKSPACE</p>

        <button className="nav active">
          <Code2 size={18} />
          Code Studio
        </button>

        <button className="nav">
          <Bot size={18} />
          Bot Simulator
        </button>

        <div className="sidebar-bottom">
          <ShieldCheck size={17} />
          Local testing mode
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <span>Workspace / Code Studio</span>
          <span className="ready">
            <i /> All systems ready
          </span>
        </header>

        <section className="heading">
          <div>
            <p className="eyebrow">
              LOCAL BOT DEVELOPMENT
            </p>

            <h1>Bot Code Studio</h1>

            <p className="subtitle">
              Write, inspect and test your code locally.
            </p>
          </div>

          <div className="actions">
            <label className="button secondary">
              Import code
              <input
                type="file"
                accept=".js,.txt"
                hidden
                onChange={importCode}
              />
            </label>

            <button
              className="button secondary"
              onClick={saveCode}
            >
              <Save size={16} />
              Save
            </button>

            <button
              className="button primary"
              onClick={runCode}
              disabled={running}
            >
              <Play size={16} />
              Run test
            </button>
          </div>
        </section>

        <section className="stats">
          <div className="stat">
            <FileCode2 />
            <div>
              <small>Current file</small>
              <b>{fileName}</b>
            </div>
          </div>

          <div className="stat">
            <Code2 />
            <div>
              <small>Lines of code</small>
              <b>{lines}</b>
            </div>
          </div>

          <div className="stat">
            <Activity />
            <div>
              <small>Execution mode</small>
              <b>Local sandbox</b>
            </div>
          </div>
        </section>

        <section className="workspace">
          <div className="editor-card">
            <div className="editor-toolbar">
              <span>
                <Code2 size={16} />
                Editor
              </span>

              <div className="toolbar-actions">
                <span className="language">JavaScript</span>

                <button
                  className="small-button"
                  onClick={resetCode}
                  title="Reset editor"
                >
                  <RotateCcw size={15} />
                </button>
              </div>
            </div>

            <div className="editor">
              <div className="numbers">
                {Array.from(
                  { length: lines },
                  (_, index) => (
                    <span key={index}>
                      {index + 1}
                    </span>
                  )
                )}
              </div>

              <textarea
                spellCheck={false}
                value={code}
                onChange={event =>
                  setCode(event.target.value)
                }
                aria-label="Bot code editor"
              />
            </div>

            <div className="editor-footer">
              <span><i /> Ready</span>
              <span>{lines} lines · UTF-8</span>
            </div>
          </div>

          <aside className="right">
            <div className="card">
              <h3><Bot size={17} /> Bot controls</h3>

              <button
                className="quick"
                onClick={runCode}
              >
                <Play size={16} />
                Run code
                <span>→</span>
              </button>

              <button
                className="quick"
                onClick={stopTest}
              >
                <Square size={16} />
                Stop test
                <span>→</span>
              </button>

              <button
                className="quick"
                onClick={saveCode}
              >
                <Download size={16} />
                Download code
                <span>→</span>
              </button>
            </div>

            <div className="card">
              <h3><Activity size={17} /> Simulator</h3>

              <label className="range-label">
                Demo score: <b>{score}</b>
              </label>

              <input
                type="range"
                min="0"
                max="5"
                value={score}
                onChange={event =>
                  setScore(Number(event.target.value))
                }
              />

              <button
                className="button primary full"
                onClick={runSimulation}
              >
                <Play size={15} />
                Run simulation
              </button>

              <pre className="output">{output}</pre>

              <p className="hint">
                Demo simulator only. No external game
                or account is controlled.
              </p>
            </div>

            <div className="card status">
              <h3><ShieldCheck size={17} /> Test status</h3>
              <p>
                <i /> {running ? "Running" : "Idle"}
              </p>
              <small>Browser local session</small>
            </div>
          </aside>
        </section>

        <section className="console">
          <header>
            <h3><Terminal size={17} /> Output console</h3>

            <button
              className="small-button"
              onClick={() => setLogs([])}
            >
              Clear
            </button>
          </header>

          <div className="console-body">
            {logs.map((item, index) => (
              <div
                className={`log ${item.type}`}
                key={index}
              >
                <AlertCircle size={14} />
                <span>{item.message}</span>
              </div>
            ))}
          </div>
        </section>

        <footer>
          <span>© 2026 Naol Bot Studio</span>
          <span>Version 1.0 · Local mode</span>
        </footer>
      </main>
    </div>
  );
}
