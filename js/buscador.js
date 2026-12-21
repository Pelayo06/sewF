class Buscador {
    imagen;
    entrada;

    constructor() {
        this.imagen = document.querySelector("search label img");
        this.entrada = document.querySelector('search input[type="search"]');

        this.imagen.addEventListener("click", this.buscar.bind(this));

        this.entrada.addEventListener("keypress", (evento) => {
            if (evento.key === "Enter") {
                this.buscar();
            }
        });
    }

    buscar() {
        let resultados = [];
        this.limpiar_busqueda();
        const texto = this.entrada.value;
        if (texto.length > 0) {
            const expresion = new RegExp(texto, "gi");
            const arbol = document.createTreeWalker(
                document.querySelector("body"),
                NodeFilter.SHOW_TEXT
            );
            let nodo = arbol.nextNode();
            while (nodo) {
                if (expresion.test(nodo.textContent)) {
                    resultados.push(nodo);
                }
                expresion.lastIndex = 0;
                nodo = arbol.nextNode();
            }
            resultados.forEach(nodo => {
                const partes = nodo.textContent.split(new RegExp(`(${texto})`, "gi"));
                nodo.replaceWith(...partes.map((parte, indice) => {
                    if (indice % 2 ===0) {
                        return document.createTextNode(parte);
                    }
                    const marca = document.createElement("mark");
                    marca.textContent = parte;
                    return marca;
                }));
            });
        }
    }

    limpiar_busqueda() {
        const marcas = document.querySelectorAll("mark");
        marcas.forEach(marca => {
            marca.replaceWith(
                document.createTextNode(marca.textContent)
            );
        });
        document.body.normalize();
    }
}

const buscador = new Buscador();