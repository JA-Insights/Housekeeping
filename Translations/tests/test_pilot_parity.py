"""EN: Checks the translation pilot: each English source has a full Spanish file with the same commands, links, tables and
headings, and the tracking record names the exact source it was translated from (a changed source reads as stale).
Inputs: the repository files named in Translations/pilot-tracking.json. Output: unittest pass or fail.
Errors: a missing file, a missing record, a mismatch or a stale source fails a test.
ES: Comprueba el piloto de traduccion: cada fuente en ingles tiene un archivo completo en espanol con los mismos comandos,
enlaces, tablas y encabezados, y el registro nombra la fuente exacta traducida (si la fuente cambia, queda pendiente).
Entradas: los archivos del repositorio citados en Translations/pilot-tracking.json. Salida: prueba aprobada o fallida.
Errores: falta un archivo o un registro, hay una diferencia o la fuente cambio: la prueba falla.
Docs: Translations/README.md#bilingual-rollout; Catalog: docs/doc-ownership.yaml
Protects: a translation that drops a command, link or table row passes no longer as "translated".
"""
import hashlib
import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
TRACK = ROOT / "Translations" / "pilot-tracking.json"


def records():
    """EN: Returns the pilot records. ES: Devuelve los registros del piloto."""
    return json.loads(TRACK.read_text(encoding="utf-8"))["records"]


def inline_code(text):
    """EN: Inline code spans of a markdown text, in order. ES: Fragmentos de codigo en linea, en orden."""
    return re.findall(r"`([^`]+)`", text)


def heading_levels(text, drop_pair_link=False):
    """EN: Heading levels in document order, e.g. [1, 2, 2]; with drop_pair_link the "(Léame)" heading of the source,
    which only links the Spanish file, is left out. Dropping or adding any other heading changes the list.
    ES: Niveles de encabezado en orden; con drop_pair_link se omite el encabezado "(Léame)" de la fuente, que solo
    enlaza el archivo en español. Quitar o agregar otro encabezado cambia la lista.
    Docs: Translations/README.md#bilingual-rollout; Catalog: docs/doc-ownership.yaml
    """
    out = []
    for m in re.finditer(r"^(#{1,6}) (.*)$", text, re.M):
        if drop_pair_link and m.group(2).strip() == "Español (Léame)":
            continue
        out.append(len(m.group(1)))
    return out


def headings(text):
    """EN: Count of markdown headings by level. ES: Cantidad de encabezados por nivel."""
    out = {}
    for m in re.finditer(r"^(#{1,6}) ", text, re.M):
        out[len(m.group(1))] = out.get(len(m.group(1)), 0) + 1
    return out


def link_targets(text, folder):
    """EN: Link targets resolved to repository-root paths, so a file in another folder compares equal.
    ES: Destinos de enlaces resueltos a rutas desde la raiz, para comparar archivos de carpetas distintas."""
    import posixpath
    return sorted(posixpath.normpath(posixpath.join(folder, t)) for t in re.findall(r"\]\(([^)#]+)", text))


def comparable(targets, source_path):
    """EN: Drops links that only join the pair (the Spanish files, the source itself, the tracking file).
    ES: Quita los enlaces que solo unen el par (archivos en espanol, la fuente, el registro)."""
    return {t for t in targets if not t.startswith("docs/es/") and t != source_path
            and t != "Translations/pilot-tracking.json"}


def table_rows(text):
    """EN: Number of table rows. ES: Numero de filas de tabla."""
    return len(re.findall(r"^\|", text, re.M))


def stale(record):
    """EN: True when the source file no longer has the hash the translation was made from.
    ES: Verdadero si el archivo de origen ya no tiene el hash desde el que se tradujo."""
    src = (ROOT / record["source"]["path"]).read_bytes()
    return hashlib.sha256(src).hexdigest() != record["source"]["sha256"]


def content_problems(recs):
    """EN: Returns (document_id, "sha256") for each record whose source file no longer has the recorded sha256. The
    `revision` field is informational and never looked up, so a squash or rebase merge cannot break this check.
    Input: list of records. Output: list of tuples, empty when every source is unchanged.
    ES: Devuelve (document_id, "sha256") por cada registro cuyo archivo fuente ya no tiene el sha256 registrado. El campo
    `revision` es informativo y no se consulta, así que un squash o rebase no rompe esta comprobación.
    Entrada: lista de registros. Salida: lista de tuplas, vacía si ninguna fuente cambió.
    Docs: Translations/README.md#bilingual-rollout; Catalog: docs/doc-ownership.yaml
    """
    return [(r["document_id"], "sha256") for r in recs if stale(r)]


def glossary_pairs():
    """EN: Reads the English/Spanish term pairs from the ranked table in Translations/Employee-brief.md.
    Input: none (reads the file). Output: list of (english, spanish) str tuples, header row left out.
    ES: Lee los pares de términos inglés/español de la tabla de Translations/Employee-brief.md. Entrada: ninguna.
    Salida: lista de tuplas (inglés, español) sin la fila de encabezado.
    Docs: Translations/README.md#bilingual-rollout; Catalog: docs/doc-ownership.yaml
    """
    brief = (ROOT / "Translations" / "Employee-brief.md").read_text(encoding="utf-8")
    pairs = re.findall(r"^\| ([a-z ]+) \| ([^|]+?) \|", brief, re.M)
    return [(en, es) for en, es in pairs if en != "English"]


def glossary_missing(en_text, es_text, pairs):
    """EN: Returns the (english, spanish) pairs whose English term appears as a word start in `en_text` but whose
    Spanish form is absent from `es_text`. Case-insensitive. Output: list of tuples, empty when the glossary is used.
    ES: Devuelve los pares cuyo término en inglés aparece en `en_text` pero cuya forma en español falta en `es_text`.
    No distingue mayúsculas. Salida: lista de tuplas, vacía si se usa el glosario.
    Docs: Translations/README.md#bilingual-rollout; Catalog: docs/doc-ownership.yaml
    """
    en_low, es_low = en_text.lower(), es_text.lower()
    # \b makes the English term match at a word start; an earlier copy held a backspace byte here and matched nothing
    return [(en, es) for en, es in pairs if re.search(r"\b" + re.escape(en), en_low) and es.lower() not in es_low]


class Pilot(unittest.TestCase):
    def test_two_records_with_template_fields(self):
        recs = records()
        self.assertEqual(len(recs), 2)
        for r in recs:
            for k in ("document_id", "source", "translation", "owner_role", "reviewers", "audience", "parity_evidence"):
                self.assertIn(k, r)
            self.assertEqual(r["source"]["locale"], "en")
            self.assertEqual(r["translation"]["locale"], "es")

    def test_pairs_have_same_commands_links_tables(self):
        # Sets, not lists: the sources already hold a Spanish summary or paired paragraphs, so a code span or link may
        # appear twice in the source and once in the full Spanish file; what must match is what a reader can run or click.
        problems = []
        for r in records():
            en = (ROOT / r["source"]["path"]).read_text(encoding="utf-8")
            es = (ROOT / r["translation"]["path"]).read_text(encoding="utf-8")
            if set(inline_code(en)) != set(inline_code(es)):
                problems.append((r["document_id"], "code spans"))
            if comparable(link_targets(en, Path(r["source"]["path"]).parent.as_posix()), r["source"]["path"]) != comparable(link_targets(es, "docs/es"), r["source"]["path"]):
                problems.append((r["document_id"], "links"))
            if table_rows(en) != table_rows(es):
                problems.append((r["document_id"], "table rows"))
            if headings(es).get(1) != 1:
                problems.append((r["document_id"], "one title"))
            if heading_levels(en, drop_pair_link=True) != heading_levels(es):
                problems.append((r["document_id"], "heading levels in order"))
        self.assertEqual(problems, [])

    def test_source_revision_is_current_not_stale(self):
        self.assertEqual([r["document_id"] for r in records() if stale(r)], [])

    def test_heading_parity_detects_a_dropped_or_added_h2(self):
        # The levels in order must match; dropping or adding one H2 changes the list. / Quitar o agregar un H2 se detecta.
        base = "# T\n\n## A\n\n## B\n"
        self.assertEqual(heading_levels(base), [1, 2, 2])
        self.assertNotEqual(heading_levels(base), heading_levels("# T\n\n## A\n"))
        self.assertNotEqual(heading_levels(base), heading_levels(base + "\n## C\n"))

    def test_the_pair_link_heading_is_the_only_one_allowed_to_differ(self):
        src = "# T\n\n## Español (Léame)\n\n## A\n"
        self.assertEqual(heading_levels(src, drop_pair_link=True), [1, 2])
        self.assertEqual(heading_levels(src), [1, 2, 2])

    def test_the_recorded_hash_is_the_current_file_hash(self):
        # The identity of a source is its sha256, compared with the file as it is now; no commit is looked up, so the
        # test survives a squash or rebase merge. / La identidad es el sha256 del archivo actual; no se busca ningún commit.
        self.assertEqual(content_problems(records()), [])

    def test_content_check_needs_no_commit_lookup(self):
        # EN: a record whose revision names a commit that no longer exists (a squash or rebase merge drops the branch's
        # commits) must still pass, because the identity of the source is its sha256 and nothing else; a changed hash
        # is still reported. ES: una revisión que ya no existe (tras squash o rebase) no debe hacer fallar el registro;
        # la identidad es el sha256. Protects: the pilot tests breaking after a squash merge.
        recs = []
        for r in records():
            c = dict(r)
            c["source"] = dict(r["source"], revision="0000000")
            recs.append(c)
        self.assertEqual(content_problems(recs), [])
        bad = dict(recs[0])
        bad["source"] = dict(bad["source"], sha256="0" * 64)
        self.assertEqual(content_problems([bad]), [(bad["document_id"], "sha256")])

    def test_notes_do_not_promise_a_commit_lookup(self):
        notes = json.loads(TRACK.read_text(encoding="utf-8"))["notes"]
        for lang in ("en", "es"):
            self.assertNotIn("git show", notes[lang])

    def test_no_test_in_this_file_runs_git_show(self):
        # a third method: the file itself must not look a commit up / el archivo no debe consultar commits
        self.assertNotIn("git" + '", "-C"', Path(__file__).read_text(encoding="utf-8").split("class Pilot")[1]
                         .split("def test_no_test_in_this_file_runs_git_show")[0])

    def test_a_changed_source_reads_as_stale(self):
        r = dict(records()[0])
        r["source"] = dict(r["source"], sha256="0" * 64)
        self.assertTrue(stale(r))

    def test_glossary_terms_used(self):
        # The ranked terminology table in Employee-brief.md: when an English term is in the source, its Spanish form is in the translation.
        # (This test was rewritten once without being seen failing and held a pasted control character; the tests below
        # guard it. / Esta prueba se reescribio sin verse fallar; las pruebas siguientes la protegen.)
        pairs = glossary_pairs()
        self.assertGreaterEqual(len(pairs), 8)
        missing = []
        for r in records():
            en_text = (ROOT / r["source"]["path"]).read_text(encoding="utf-8")
            es_text = (ROOT / r["translation"]["path"]).read_text(encoding="utf-8")
            missing += [(r["document_id"], en, es) for en, es in glossary_missing(en_text, es_text, pairs)]
        self.assertEqual(missing, [])

    def test_source_file_holds_no_stray_control_character(self):
        # EN: the glossary test once held a literal backspace byte where the regex escape \b was meant, so it matched
        # nothing and passed whatever the translation said. This reads the test file itself.
        # ES: la prueba del glosario tuvo un byte de retroceso donde iba el escape \b; este test lee el archivo.
        # Protects: a test that cannot fail because of a pasted control character.
        text = Path(__file__).read_text(encoding="utf-8")
        self.assertIsNone(re.search(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", text))

    def test_glossary_check_fails_when_a_spanish_term_is_removed(self):
        # EN: for every record and every glossary term the English source uses, removing that term from the Spanish
        # text must be reported by the glossary check (seen failing against the broken version of the check).
        # ES: quitar un término del texto en español debe notificarse. Protects: the glossary test passing on any text.
        pairs = glossary_pairs()
        self.assertGreaterEqual(len(pairs), 8)
        silent = []
        for r in records():
            en_text = (ROOT / r["source"]["path"]).read_text(encoding="utf-8")
            es_text = (ROOT / r["translation"]["path"]).read_text(encoding="utf-8")
            for en, es in pairs:
                if not re.search(r"\b" + re.escape(en), en_text, re.I):
                    continue
                gone = re.sub(re.escape(es), "", es_text, flags=re.I)
                if (en, es) not in glossary_missing(en_text, gone, [(en, es)]):
                    silent.append((r["document_id"], en))
        self.assertEqual(silent, [])

    def test_glossary_check_passes_on_the_real_pair(self):
        for r in records():
            en_text = (ROOT / r["source"]["path"]).read_text(encoding="utf-8")
            es_text = (ROOT / r["translation"]["path"]).read_text(encoding="utf-8")
            self.assertEqual(glossary_missing(en_text, es_text, glossary_pairs()), [])

    def test_root_readme_links_the_spanish_file_under_leame(self):
        root = (ROOT / "README.md").read_text(encoding="utf-8")
        self.assertIn("Léame", root)
        self.assertIn("docs/es/README.md", root)

    def test_no_private_strings_or_ticket_ids(self):
        for r in records():
            es = (ROOT / r["translation"]["path"]).read_text(encoding="utf-8")
            self.assertIsNone(re.search(r"\b[A-Z]{2,6}-\d{3,4}\b", es))


if __name__ == "__main__":
    unittest.main()
