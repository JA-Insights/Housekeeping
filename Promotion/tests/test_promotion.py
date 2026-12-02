"""EN: Prove reservation and review gates. ES: Comprueba las reservas y los controles de revisión."""
import json
from pathlib import Path
import shutil
import subprocess
import sys
import unittest
from uuid import uuid4


SCRIPT = Path(__file__).resolve().parents[1] / "promotion.py"
EXAMPLE = Path(__file__).resolve().parents[1] / "examples" / "plan.json"


class PromotionTest(unittest.TestCase):
    """EN: Exercise the public CLI in disposable directories. ES: Prueba la interfaz pública en directorios desechables."""

    def setUp(self):
        """EN: Build a fresh candidate and plan. ES: Crea un candidato y un plan nuevos."""
        parent = Path.cwd().resolve()
        self.workspace = (parent / ("promotion-test-" + uuid4().hex)).resolve()
        self.assertEqual(self.workspace.parent, parent)
        self.workspace.mkdir()
        self.addCleanup(shutil.rmtree, self.workspace)
        self.source = self.workspace / "projects" / "sample-candidate"
        self.source.mkdir(parents=True)
        (self.workspace / "tools").mkdir()
        self.plan = json.loads(EXAMPLE.read_text(encoding="utf-8"))

    def run_plan(self):
        """EN: Return exit status and report. ES: Devuelve el código de salida y el informe."""
        path = self.workspace / "plan.json"
        path.write_text(json.dumps(self.plan), encoding="utf-8")
        result = subprocess.run(
            [sys.executable, str(SCRIPT), str(path), "--workspace", str(self.workspace)],
            capture_output=True, text=True, check=False,
        )
        self.assertTrue(result.stdout, result.stderr)
        return result.returncode, json.loads(result.stdout)

    def test_ready_plan_does_not_move_candidate(self):
        """EN: A valid rehearsal preserves the entire tree. ES: Un ensayo válido conserva el árbol."""
        before = sorted(p.relative_to(self.workspace) for p in self.workspace.rglob("*"))
        code, report = self.run_plan()
        after = sorted(p.relative_to(self.workspace) for p in self.workspace.rglob("*") if p.name != "plan.json")
        self.assertEqual((code, report["status"]), (0, "ready"))
        self.assertEqual(before, after)

    def test_case_collision_blocks_target(self):
        """EN: A differently cased target blocks on any OS. ES: Una diferencia de mayúsculas bloquea en cualquier sistema."""
        (self.workspace / "tools" / "Sample-Tool").mkdir()
        code, report = self.run_plan()
        self.assertEqual((code, report["status"]), (1, "blocked"))
        self.assertIn("destination-occupied", report["findings"])

    def test_missing_evidence_blocks_ready_status(self):
        """EN: Readiness requires review receipts. ES: La preparación requiere comprobantes."""
        del self.plan["evidence"]["rollback"]
        code, report = self.run_plan()
        self.assertEqual(code, 1)
        self.assertIn("missing-evidence:rollback", report["findings"])

    def test_traversal_is_rejected(self):
        """EN: A path outside the workspace is rejected. ES: Rechaza una ruta fuera del espacio."""
        self.plan["destination"] = "tools/../../outside"
        code, report = self.run_plan()
        self.assertEqual(code, 1)
        self.assertIn("invalid-destination", report["findings"])

    def test_root_product_is_allowed(self):
        """EN: A promoted product may own a root folder. ES: Un producto promovido puede ocupar la raíz."""
        self.plan["destination"] = "Sample Product"
        code, report = self.run_plan()
        self.assertEqual((code, report["status"]), (0, "ready"))

    def test_missing_source_blocks(self):
        """EN: Registration cannot substitute for a physical source. ES: El registro no sustituye una fuente existente."""
        self.plan["source"] = "projects/absent"
        code, report = self.run_plan()
        self.assertEqual(code, 1)
        self.assertIn("source-unavailable", report["findings"])


if __name__ == "__main__":
    unittest.main()
