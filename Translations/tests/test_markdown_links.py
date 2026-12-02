"""EN: Checks that every relative link (inline, <angle>, reference-style, HTML href/src) in every markdown file of the repository points at a file or folder that exists, with the capitalization written.
Inputs: the tracked *.md files (git ls-files, or a walk when git is absent). Output: unittest pass or fail, with each
broken link listed as "file:line -> target". External links (http, https, mailto) and in-page anchors are not followed.
Errors: a link whose target is missing fails the test; a link inside a fenced code block is not a link and is skipped.
ES: Comprueba que cada enlace relativo (en línea, <entre ángulos>, de referencia, href/src de HTML) de cada archivo markdown apunta a un archivo o carpeta que existe, con las mayúsculas escritas.
Entradas: los *.md versionados (git ls-files, o un recorrido si no hay git). Salida: prueba aprobada o fallida, con cada
enlace roto como "archivo:linea -> destino". No se siguen enlaces externos (http, https, mailto) ni anclas internas.
Errores: un enlace cuyo destino falta hace fallar la prueba; un enlace dentro de un bloque de codigo no es un enlace.
Docs: Translations/README.md#bilingual-rollout; Catalog: docs/doc-ownership.yaml
Protects: a renamed folder (the lesson-plans rename) leaves no dead link in this public repository.
"""
import os
import re
import subprocess
import unittest
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[2]
# Inline links, plain or in angle brackets: [x](path "title") and [x](<path with spaces> "title").
INLINE = re.compile(r"\]\((?:<([^>]+)>|([^)\s]+))(?:\s+\"[^\"]*\")?\)")
# Reference definitions: [label]: path "title" or [label]: <path>; footnotes ([^1]: text) are not links.
REFDEF = re.compile(r"^\s{0,3}\[(?!\^)[^\]]+\]:\s*(?:<([^>]+)>|(\S+))")
# Raw HTML attributes: href="..." and src='...'.
HTMLATTR = re.compile(r"""\b(?:href|src)\s*=\s*(?:"([^"]*)"|'([^']*)')""", re.I)
EXTERNAL = re.compile(r"^([a-z][a-z0-9+.-]*:|//|#)", re.I)


def markdown_files():
    """EN: Tracked markdown files as repository-relative paths. ES: Archivos markdown versionados, rutas relativas.
    Docs: Translations/README.md#bilingual-rollout; Catalog: docs/doc-ownership.yaml
    """
    try:
        out = subprocess.run(["git", "-C", str(ROOT), "ls-files", "*.md"], capture_output=True, text=True, check=True)
        names = [n for n in out.stdout.splitlines() if n]
        if names:
            return names
    except (OSError, subprocess.CalledProcessError):
        pass
    return [p.relative_to(ROOT).as_posix() for p in ROOT.rglob("*.md") if ".git" not in p.parts]


def exists_exact(base, path, root=ROOT):
    """EN: True when `path` (relative to the folder `base`, or to `root` when it starts with "/") exists with exactly
    the capitalization written, one path part at a time, because GitHub answers 404 where Windows and macOS open it.
    Input: base (Path), path (str with "/" separators, "." and ".." allowed). Output: bool.
    ES: Verdadero si `path` (relativo a `base`, o a `root` si empieza con "/") existe con las mayúsculas exactas,
    una parte a la vez, porque GitHub responde 404 donde Windows y macOS abren el archivo. Salida: bool.
    Docs: Translations/README.md#bilingual-rollout; Catalog: docs/doc-ownership.yaml
    """
    cur = root if path.startswith("/") else base
    for part in path.split("/"):
        if part in ("", "."):
            continue
        if part == "..":
            cur = cur.parent
            continue
        try:
            names = os.listdir(cur)  # real names on disk, in their own case / nombres reales, con sus mayúsculas
        except OSError:
            return False  # cur is a file or does not exist
        if part not in names:
            return False
        cur = cur / part
    return True


def link_targets(line):
    """EN: Every link target on one markdown line: inline (plain or <angle>), reference definitions and HTML
    href/src. Input: line (str). Output: list of str, in the order found.
    ES: Cada destino de enlace de una línea markdown: en línea (simple o <entre ángulos>), definiciones de referencia
    y href/src de HTML. Entrada: línea. Salida: lista de str.
    Docs: Translations/README.md#bilingual-rollout; Catalog: docs/doc-ownership.yaml
    """
    found = [a or b for a, b in INLINE.findall(line)]
    ref = REFDEF.match(line)
    if ref:
        found.append(ref.group(1) or ref.group(2))
    found += [a or b for a, b in HTMLATTR.findall(line)]
    return found


def broken_links(rel, text, root=ROOT):
    """EN: Returns "file:line -> target" for each relative link in `text` (the file `rel`) whose target does not exist
    with exactly the capitalization written. Reads inline, angle-bracket, reference-style and HTML href/src links.
    Percent-escapes such as %20 are decoded; a #fragment and a ?query are ignored; fenced code blocks are skipped.
    ES: Devuelve "archivo:linea -> destino" por cada enlace relativo de `text` (el archivo `rel`) cuyo destino no existe
    con las mayúsculas exactas. Lee enlaces en línea, entre ángulos, de referencia y href/src de HTML. Se decodifican
    escapes como %20; se ignoran #fragmento y ?consulta; se omiten los bloques de código.
    Docs: Translations/README.md#bilingual-rollout; Catalog: docs/doc-ownership.yaml
    """
    bad, fenced = [], False
    base = (root / rel).parent
    for n, line in enumerate(text.splitlines(), 1):
        if line.lstrip().startswith("```"):
            fenced = not fenced
            continue
        if fenced:
            continue
        for target in link_targets(line):
            if EXTERNAL.match(target):
                continue
            path = unquote(target.split("#", 1)[0].split("?", 1)[0])
            if path and not exists_exact(base, path, root):
                bad.append(f"{rel}:{n} -> {target}")
    return bad


class LinksResolve(unittest.TestCase):
    def test_every_relative_link_in_the_repository_resolves(self):
        bad = []
        for rel in markdown_files():
            bad += broken_links(rel, (ROOT / rel).read_text(encoding="utf-8"))
        self.assertEqual(bad, [])

    def test_the_checker_reports_a_missing_target(self):
        # a link to a folder that was renamed away must be reported / un enlace a una carpeta renombrada se reporta
        found = broken_links("README.md", "See [x](Lesson%20Plans%20%28old%20name%29/README.md).")
        self.assertEqual(len(found), 1)

    def test_the_checker_ignores_external_anchor_and_code_links(self):
        text = "[a](https://example.org/x) [b](#top) [c](mailto:a@b.c)\n```\n[d](nope.md)\n```\n"
        self.assertEqual(broken_links("README.md", text), [])

    # The families below are the link forms the first checker did not read (inline links with a plain target were the
    # only one). Not covered: links built by a script at run time, and a link split over two lines.
    # / Las formas de enlace que el primer comprobador no leía. No cubre enlaces armados por script ni partidos en dos líneas.
    def test_the_checker_reads_reference_style_links(self):
        # Protects: a dead target hidden in a "[label]: path" definition.
        text = "See [the guide][g].\n\n[g]: no-such-guide.md\n[h]: https://example.org/x\n[i]: README.md \"title\"\n"
        self.assertEqual(broken_links("README.md", text), ["README.md:3 -> no-such-guide.md"])

    def test_the_checker_reads_angle_bracket_links(self):
        # Protects: a dead target written as [x](<a path with spaces.md>), which the plain pattern cannot match.
        self.assertEqual(len(broken_links("README.md", "[x](<no such file.md>)")), 1)
        self.assertEqual(broken_links("README.md", "[x](<README.md> \"t\")"), [])

    def test_the_checker_reads_html_href_and_src(self):
        # Protects: dead targets in the raw HTML some READMEs use.
        text = '<a href="missing-page.md">x</a> <img src=\'missing.png\' alt="y"> <a href="https://example.org">ok</a>'
        self.assertEqual(len(broken_links("README.md", text)), 2)

    def test_the_checker_compares_case_exactly(self):
        # Protects: a wrong-case link that Windows and macOS open but GitHub answers with 404.
        self.assertEqual(len(broken_links("README.md", "[x](readme.md)")), 1)
        self.assertEqual(len(broken_links("README.md", "[x](translations/README.md)")), 1)
        self.assertEqual(len(broken_links("README.md", "[x](Translations/readme.md)")), 1)
        self.assertEqual(broken_links("README.md", "[x](Translations/README.md)"), [])
        self.assertEqual(broken_links("README.md", "[x](Translations/../Translations/README.md)"), [])

    def test_the_checker_accepts_an_escaped_existing_target(self):
        self.assertEqual(broken_links("README.md", "[ok](Lesson%20Plans/README.md#module-contract)"), [])


if __name__ == "__main__":
    unittest.main()
