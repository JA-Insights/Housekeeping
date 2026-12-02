# macOS quickstart / Inicio rápido

Open a terminal in the Housekeeping checkout. Check Python 3.10 or newer and run the rehearsal and tests. Start development by changing a test fixture in a disposable branch and seeing the expected gate fail.

Abre una terminal en el clon de Housekeeping. Comprueba Python 3.10 o posterior y ejecuta el ensayo y las pruebas. Para empezar a desarrollar, modifica una muestra de prueba en una rama desechable y observa el fallo esperado.

~~~text
python3 --version
python3 -m unittest discover -s Promotion/tests
python3 Promotion/promotion.py Promotion/examples/plan.json --workspace Promotion/examples/workspace
~~~

Success means the tests end in `OK` and the rehearsal prints JSON with `"status": "ready"`. The candidate directory remains in place. Expected time is under five minutes after prerequisites, pending a clean-machine receipt for this OS. See the [macOS FAQ](FAQ.md).

El resultado esperado es `OK` en las pruebas y un JSON con `"status": "ready"` en el ensayo. El candidato permanece en su carpeta. El tiempo objetivo es menos de cinco minutos tras instalar los requisitos, pendiente de una prueba en máquina limpia. Consulta las [preguntas frecuentes de macOS](FAQ.md).
