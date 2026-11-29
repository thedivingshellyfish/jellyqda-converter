#!/usr/bin/env python3
"""tests/roundtrip/qualcoder_roundtrip.py – pass a .qdpx through QualCoder.

    QT_QPA_PLATFORM=offscreen python qualcoder_roundtrip.py <qualcoder/src> <in.qdpx> <out-dir>

Optional, needs a QualCoder checkout (https://github.com/ccbogel/QualCoder)
and its Python dependencies (PyQt6, …). Drives QualCoder's real REFI-QDA
code without a screen:

  1. create a new QualCoder project (MainWindow.new_project, called on a
     stand-in window so the AI parts of QualCoder are not needed)
  2. import <in.qdpx> into it (RefiImport, as "Project > REFI-QDA import")
  3. export it again (RefiExport) – once with the line-ending option
     "no change" and once with "add line endings for MAXQDA"

File dialogs and message boxes are replaced by fixed answers. Writes
<out-dir>/qualcoder.qdpx and <out-dir>/qualcoder_maxqda_endings.qdpx, which
run.sh then sends through the converter like the other variants.
"""
import gettext
import os
import shutil
import sys
import tempfile
from pathlib import Path
from types import SimpleNamespace

qc_src, in_qdpx, out_dir = (Path(a).resolve() for a in sys.argv[1:4])
out_dir.mkdir(parents=True, exist_ok=True)

# QualCoder keeps settings and its export staging folder under ~/.qualcoder –
# use a throw-away home so the user's real settings are never touched.
home = Path(tempfile.mkdtemp(prefix="qc-home-"))
os.environ["HOME"] = str(home)
os.environ.setdefault("QT_QPA_PLATFORM", "offscreen")
sys.path.insert(0, str(qc_src))

from PyQt6 import QtWidgets  # noqa: E402

gettext.NullTranslations().install()          # provides _() like gui() does
import qualcoder.error_dlg as error_dlg       # noqa: E402


def fail_on_error(msg, tb=None, *rest):
    # QualCoder's exception hook would open a modal error dialog and wait.
    print("[QualCoder] unhandled error:\n" + str(msg) + "\n" + str(tb or ""), file=sys.stderr)
    os._exit(2)


error_dlg.show_error_dlg = fail_on_error   # before qualcoder.__main__ binds it
sys.excepthook = lambda t, v, tb: fail_on_error(v, ''.join(__import__('traceback').format_exception(t, v, tb)))
from qualcoder.app import App                 # noqa: E402
import qualcoder.__main__ as qc_main          # noqa: E402
import qualcoder.refi as refi                 # noqa: E402

work = Path(tempfile.mkdtemp(prefix="qc-work-"))
answers = {"save": str(work / "roundtrip"), "open": str(in_qdpx), "dir": str(work)}
line_endings = {"maxqda": False}

QtWidgets.QFileDialog.getSaveFileName = staticmethod(lambda *a, **k: (answers["save"], "*.qda"))
QtWidgets.QFileDialog.getOpenFileName = staticmethod(lambda *a, **k: (answers["open"], "*.qdpx"))
QtWidgets.QFileDialog.getExistingDirectory = staticmethod(lambda *a, **k: answers["dir"])
QtWidgets.QMessageBox.exec = lambda self: print("[QualCoder]", self.windowTitle(), "–", self.text().splitlines()[0] if self.text() else "") or 0


def endings_exec(self):
    (self.ui.radioButton_maxqda if line_endings["maxqda"] else self.ui.radioButton_no_change).setChecked(True)
    return 1


refi.RefiLineEndings.exec = endings_exec

qt_app = QtWidgets.QApplication([])
qual_app = App()
qual_app.ai_runtime_state = getattr(qual_app, "ai_runtime_state", None)
qual_app.ai_runtime_error = getattr(qual_app, "ai_runtime_error", None)

# The real MainWindow also starts the AI chat (langchain, torch, …). Only
# new_project() is needed from it, so call that method on a stand-in
# window that has just the attributes new_project() touches.
nothing = lambda *a, **k: None  # noqa: E731
ui = SimpleNamespace(textEdit=QtWidgets.QTextEdit(), tabWidget=SimpleNamespace(setCurrentWidget=nothing),
                     tab_action_log=None, tab_reports=None, tab_coding=None, tab_manage=None)
win = SimpleNamespace(app=qual_app, ui=ui, project={}, journal_display=None,
                      confirm_leave_unsaved=lambda: True, close_project=nothing, open_project=nothing,
                      setWindowTitle=nothing, clear_tab_widgets=nothing)

# 1 + 2: new project, REFI-QDA import
qc_main.MainWindow.new_project(win)
if not win.app.project_name:
    sys.exit("QualCoder: project not created")
refi.RefiImport(win.app, win.ui.textEdit, "qdpx")
log = win.ui.textEdit.toPlainText().strip().splitlines()
print("\n".join("[QualCoder log] " + line for line in log if line.strip()))
shutil.rmtree(str(in_qdpx)[:-4] + "_temporary", ignore_errors=True)   # left behind by RefiImport
cur = win.app.conn.cursor()
for table in ("source", "code_name", "code_cat", "code_text", "annotation", "cases", "attribute"):
    print(f"[QualCoder] {table}: {cur.execute(f'select count(*) from {table}').fetchone()[0]} rows")

# 3: export twice
for name, maxqda in (("qualcoder", False), ("qualcoder_maxqda_endings", True)):
    line_endings["maxqda"] = maxqda
    for old in work.glob("*.qdpx"):
        old.unlink()
    refi.RefiExport(win.app, win.ui.textEdit, "project")
    exported = sorted(work.glob("*.qdpx"))
    if not exported:
        sys.exit("QualCoder: export failed")
    shutil.copyfile(exported[0], out_dir / f"{name}.qdpx")
    print(f"variants/{name}.qdpx")
