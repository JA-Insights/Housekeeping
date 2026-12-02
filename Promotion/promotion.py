"""EN: Review a folder promotion without changing the workspace. ES: Revisa una promoción sin cambiar el espacio."""
import argparse
import json
from pathlib import Path
import re
import stat


EVIDENCE = ("decision", "backup", "history", "dependencies", "audience", "onboarding", "rollback")
WORKSPACE_FOLDERS = frozenset(("projects", "tools", "standards", "operations"))
PORTABLE_COMPONENT = re.compile(r"[^<>:\"/\\|?*\x00-\x1f]+")
RESERVED_DEVICE = re.compile(r"(?:CON|PRN|AUX|NUL|COM[1-9¹²³]|LPT[1-9¹²³])(?:\..*)?", re.I)
PROJECT_ID = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")


def components(value):
    """EN: Split a path string into portable components, or return an empty tuple for invalid input.
    ES: Divide una ruta de texto en partes portables o devuelve una tupla vacía si no es válida.
    Docs: Promotion/README.md#run-the-rehearsal; Catalog: docs/doc-ownership.yaml
    """
    if not isinstance(value, str):
        return ()
    parts = tuple(value.split("/"))
    if any(
        not PORTABLE_COMPONENT.fullmatch(p)
        or p[-1] in " ."
        or p[0] == " "
        or RESERVED_DEVICE.fullmatch(p)
        for p in parts
    ):
        return ()
    return parts


def plain_directory(path):
    """EN: Return true if a Path is a readable directory entry without redirection.
    ES: Devuelve verdadero si la ruta es una entrada de directorio legible sin redirección.
    Docs: Promotion/README.md#run-the-rehearsal; Catalog: docs/doc-ownership.yaml
    """
    try:
        entry = path.lstat()
    except OSError:
        return False
    return stat.S_ISDIR(entry.st_mode) and not (
        getattr(entry, "st_file_attributes", 0) & stat.FILE_ATTRIBUTE_REPARSE_POINT
    )


def review(plan, root):
    """EN: Compare a decoded JSON plan with a workspace Path and return a list of finding codes.
    ES: Compara un plan JSON con una ruta de trabajo y devuelve una lista de códigos de hallazgo.
    Docs: Promotion/README.md#run-the-rehearsal; Catalog: docs/doc-ownership.yaml
    """
    if not isinstance(plan, dict) or type(plan.get("schema_version")) is not int or plan["schema_version"] != 1:
        return ["unsupported-plan"]
    findings = []
    project = plan.get("project_id")
    owner = plan.get("owner_role")
    if not isinstance(project, str) or not PROJECT_ID.fullmatch(project):
        findings.append("invalid-project-id")
    if not isinstance(owner, str) or not owner.strip():
        findings.append("missing-owner")
    proof = plan.get("evidence")
    if not isinstance(proof, dict):
        proof = {}
    for key in EVIDENCE:
        if not isinstance(proof.get(key), str) or not proof[key].strip():
            findings.append(f"missing-evidence:{key}")

    source = components(plan.get("source"))
    target = components(plan.get("destination"))
    if len(source) != 2 or source[0] != "projects" or source[-1].startswith("."):
        findings.append("invalid-source")
    elif not plain_directory(root / "projects") or not plain_directory(root.joinpath(*source)):
        findings.append("source-unavailable")

    product = len(target) == 1 and target[0].casefold() not in WORKSPACE_FOLDERS
    tool = len(target) == 2 and target[0] == "tools"
    if not (product or tool) or target[-1].startswith("."):
        findings.append("invalid-destination")
    else:
        parent = root.joinpath(*target[:-1])
        if not plain_directory(parent):
            findings.append("destination-parent-unavailable")
        else:
            try:
                # EN: Match name collisions consistently on case-sensitive and insensitive file systems.
                # ES: Detecta colisiones de nombres con o sin distinción de mayúsculas.
                if any(child.name.casefold() == target[-1].casefold() for child in parent.iterdir()):
                    findings.append("destination-occupied")
            except OSError:
                findings.append("destination-parent-unavailable")
    return findings


def main():
    """EN: Read a JSON plan from CLI arguments, print a receipt, and return 0 for ready or 1 for blocked.
    ES: Lee un plan JSON desde la consola, imprime un comprobante y devuelve 0 si pasa o 1 si falla.
    Docs: Promotion/README.md#run-the-rehearsal; Catalog: docs/doc-ownership.yaml
    """
    parser = argparse.ArgumentParser(description="Review a promotion plan / Revisa un plan de promoción")
    parser.add_argument("plan", type=Path)
    parser.add_argument("--workspace", type=Path, required=True)
    options = parser.parse_args()
    try:
        plan = json.loads(options.plan.read_text(encoding="utf-8-sig"))
        root = options.workspace.absolute()
        findings = review(plan, root) if plain_directory(root) else ["workspace-unavailable"]
    except (OSError, ValueError):
        findings = ["plan-unreadable"]
    result = {"schema_version": 1, "status": "blocked" if findings else "ready", "findings": findings}
    print(json.dumps(result, indent=2))
    return int(bool(findings))


if __name__ == "__main__":
    raise SystemExit(main())
