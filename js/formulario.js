class Formulario {
    puntuacion;
    dureza;
    descripcion;
    usuario;

    constructor() {
        this.puntuacion = 0;
        const boton = document.querySelector('button[type="submit"]');
        boton.addEventListener("click", (event) => {
            event.preventDefault();
            this.analizar(event);
        });
    }

    analizar(event) {
        const formulario = event.target.closest("form");
        this.formulario = formulario;
        this.puntuacion = 0;
        this.dureza = formulario.querySelector("#dificultad").value;
        this.descripcion = formulario.querySelector("#descripcion").value;
        this.usuario = formulario.querySelector("#participante").value;
        if (formulario.querySelector("#numeroEtapa").value == "8") {
            this.puntuacion++;
        }
        if (formulario.querySelector("#fechaEtapa").value == "2026-08-29") {
            this.puntuacion++;
        }
        if (formulario.querySelector("#salida").value == "pucol") {
            this.puntuacion++;
        }
        if (formulario.querySelector("#llegada").value == "xeraco") {
            this.puntuacion++;
        }
        const tipoEtapa = formulario.querySelector('input[name="tipoEtapa"]:checked');
        if (tipoEtapa && tipoEtapa.value == "llana") {
            this.puntuacion++;
        }
        const hitosSeleccionados = formulario.querySelectorAll('input[name="hitos"]:checked');
        const hitosCorrectos = ["puerto-montana", "sprint-intermedio"];
        let hitosCorrectosSeleccionados = 0;
        let hitosIncorrectosSeleccionados = 0;
        hitosSeleccionados.forEach(hito => {
            if (hitosCorrectos.includes(hito.value)) {
                hitosCorrectosSeleccionados++;
            } else {
                hitosIncorrectosSeleccionados++;
            }
        });
        if (hitosCorrectosSeleccionados == hitosCorrectos.length && hitosIncorrectosSeleccionados == 0) {
            this.puntuacion++;
        }
        if (formulario.querySelector("#longitud").value == "171") {
            this.puntuacion++;
        }
        if (formulario.querySelector("#desnivel").value == "1281") {
            this.puntuacion++;
        }
        this.calificar();
}

    calificar() {
         const parrafo = document.createElement("p");
        parrafo.textContent = this.usuario +" has obtenido " + this.puntuacion +
        " puntos, la dureza que has asignado a la etapa es " +
        this.dureza +" y tu descripción " + this.descripcion;
    this.formulario.insertAdjacentElement("afterend", parrafo);
    }
}
const formulario = new Formulario();
