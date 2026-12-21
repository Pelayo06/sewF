class Ciclista {
    dorsal;
    nacionalidad;
    nombre;
    apellidos;
    fechaNacimiento;

    constructor(dorsal, nacionalidad, nombre, apellidos, fechaNacimiento) {
        this.dorsal = dorsal;
        this.nacionalidad = nacionalidad;
        this.nombre = nombre;
        this.apellidos = apellidos;
        this.fechaNacimiento = fechaNacimiento;
    }

    getNombreCompleto() {
        return this.nombre + " - " + this.apellidos;
    }

    getDorsal() {
        return this.dorsal;
    }

    getInformacionAdicional() {
         return this.fechaNacimiento +", "+this.nacionalidad;
    }
}

class Equipo {
    nombre;
    codigoUCI;
    pais;
    director;
    categoria;
    paginaWeb;
    alineacion = [];

    constructor(nombre, codigoUCI, pais) {
        this.nombre = nombre;
        this.codigoUCI = codigoUCI;
        this.pais = pais;
    }

    rellenarAtributos(director, categoria, paginaWeb) {
        this.director = director;
        this.categoria = categoria;
        this.paginaWeb = paginaWeb;
    }

    datosBasicos() {
        return this.nombre + " (" + this.codigoUCI + ")";
    }

    getPais() {
        return this.pais;
    }

    getInformacionSecundaria() {
        return "<ul>" +
            "<li>Director: " + this.director + "</li>" +
            "<li>Categoría: " + this.categoria + "</li>" +
            "</ul>";
    }

    getPaginaWeb() {
        const seccion = document.querySelector("section:first-of-type");
        const parrafo = document.createElement("p");
        const enlace = document.createElement("a");
        enlace.href = this.paginaWeb;
        enlace.textContent = "Página web oficial del equipo";
        parrafo.appendChild(enlace);
        seccion.appendChild(parrafo);
    }

    async leerEquipo() {
        const respuesta = await fetch("js/lavuelta.json");
        const datos = await respuesta.json();

        const equipoJSON = datos.equipos.find(
            equipo => equipo.codigo_uci === this.codigoUCI
        );

        this.alinearCiclistas(equipoJSON);
    }

    alinearCiclistas(equipoJSON) {
        equipoJSON.corredores.forEach(corredor => {
            const ciclista = new Ciclista(corredor.dorsal,corredor.nacionalidad,corredor.nombre,corredor.apellidos,corredor.fecha_nacimiento);
            this.alineacion.push(ciclista);
        });
    }

    mostrarAlineacion() {
        const seccion = document.querySelector("main section:nth-of-type(2)");

        this.alineacion.forEach(ciclista => {
            const articulo = document.createElement("article");
            const nombre = document.createElement("h4");
            nombre.textContent = ciclista.getNombreCompleto();
            articulo.appendChild(nombre);
            const imagen = document.createElement("img");
            imagen.src = "multimedia/ciclista.png";
            imagen.alt = "Icono genérico de un ciclista";
            imagen.width = 128;
            imagen.height = 128;
            articulo.appendChild(imagen);
            const dorsal = document.createElement("p");
            dorsal.textContent = ciclista.getDorsal();
            articulo.appendChild(dorsal);
            const informacion = document.createElement("p");
            informacion.textContent =ciclista.getInformacionAdicional();
            articulo.appendChild(informacion);
            seccion.appendChild(articulo);
        });
    }
}

const equipo = new Equipo("RED BULL - BORA - HANSGROHE","RBH","Alemania");
equipo.rellenarAtributos("Ralph Denk","UCI WorldTeam","https://www.lavuelta.es/es/equipo/RBH/red-bull-bora-hansgrohe");
const seccion = document.createElement("section");
const encabezado = document.createElement("h3");
encabezado.textContent = equipo.datosBasicos() + ", " + equipo.getPais();
seccion.appendChild(encabezado);
seccion.insertAdjacentHTML("beforeend", equipo.getInformacionSecundaria());
const encabezadoEquipo = document.querySelector("h2");
encabezadoEquipo.insertAdjacentElement("afterend", seccion);
equipo.getPaginaWeb();
equipo.leerEquipo().then(() => {equipo.mostrarAlineacion();});