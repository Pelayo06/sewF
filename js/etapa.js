
class Etapa {
    xml;

    constructor() {
        const selector = document.querySelector("#archivoXML");
        selector.addEventListener("change", this.cargarArchivo.bind(this));
    }

    cargarArchivo(evento) {
        const archivo = evento.target.files[0];
        if (archivo) {
            const lector = new FileReader();
            lector.onload = (evento) => {
                this.xml = $.parseXML(evento.target.result);
                this.procesarXML();
            };
            lector.readAsText(archivo);
        }
    }

    procesarXML() {
        this.actualizarTitulo();
        this.generarInformacionGeneral();
        this.generarClasificaciones();
        this.generarMultimedia();
        this.generarAltimetria();
        const cargadorKML = new CargadorKML();
        cargadorKML.leerArchivoKML();
        this.limpiarSelector();
    }

    actualizarTitulo() {
        const numero = this.xml.getElementsByTagName("numero")[0].textContent;
        const salida = this.xml.getElementsByTagName("lugar_inicio")[0].textContent;
        const llegada = this.xml.getElementsByTagName("lugar_final")[0].textContent;
        const fecha = this.xml.getElementsByTagName("fecha")[0].textContent;
        document.querySelector("main > h2").textContent =
            "Etapa " + numero + ": " + salida + " a " + llegada + " (" + fecha + ")";
    }

    
    generarInformacionGeneral() {
        const seccion = document.createElement("section");
        const encabezado = document.createElement("h3");
        encabezado.textContent = "Datos";
        seccion.appendChild(encabezado);
        const lista = document.createElement("ul");
        const longitud = this.xml.getElementsByTagName("longitud_km")[0].textContent;
        const desnivel = this.xml.getElementsByTagName("desnivel")[0].textContent;
        const tiempo = this.xml.getElementsByTagName("tiempo")[0].textContent;
        const coordenadaSalida = this.xml.getElementsByTagName("coordenada_salida")[0]
            .getElementsByTagName("coordenada")[0];
        const longitudSalida = coordenadaSalida.getElementsByTagName("longitud")[0].textContent;
        const latitudSalida = coordenadaSalida.getElementsByTagName("latitud")[0].textContent;
        const coordenadaMeta = this.xml.getElementsByTagName("coordenada_meta")[0]
            .getElementsByTagName("coordenada")[0];
        const longitudMeta = coordenadaMeta.getElementsByTagName("longitud")[0].textContent;
        const latitudMeta = coordenadaMeta.getElementsByTagName("latitud")[0].textContent;
        lista.innerHTML =
            "<li>Longitud: " + longitud + " km</li>" +
            "<li>Desnivel: " + desnivel + " m</li>" +
            "<li>Coordenadas de salida: longitud " + longitudSalida +
            ", latitud " + latitudSalida + "</li>" +
            "<li>Coordenadas de meta: longitud " + longitudMeta +
            ", latitud " + latitudMeta + "</li>" +
            "<li>Tiempo: " + tiempo + "</li>";
        seccion.appendChild(lista);
        const encabezadoReferencias = document.createElement("h4");
        encabezadoReferencias.textContent = "Referencias";
        seccion.appendChild(encabezadoReferencias);
        const listaReferencias = document.createElement("ul");
        const referencias = this.xml.getElementsByTagName("referencia");
        for (let i = 0; i < referencias.length; i++) {
            const elemento = document.createElement("li");
            const enlace = document.createElement("a");
            enlace.href = referencias[i].textContent;
            enlace.textContent = referencias[i].textContent;
            enlace.target = "_blank";
            elemento.appendChild(enlace);
            listaReferencias.appendChild(elemento);
        }
        seccion.appendChild(listaReferencias);
        document.querySelector("main").appendChild(seccion);
    }


    generarClasificaciones() {
        const seccion = document.createElement("section");
        const encabezado = document.createElement("h3");
        encabezado.textContent = "Clasificaciones";
        seccion.appendChild(encabezado);
        const nombresClasificaciones = [
            "primeros_etapa",
            "primeros_general",
            "primeros_equipo"
        ];
        const titulos = [
            "Clasificación de la etapa",
            "Clasificación general",
            "Clasificación general por equipos"
        ];
        for (let i = 0; i < nombresClasificaciones.length; i++) {
            const encabezadoLista = document.createElement("h4");
            encabezadoLista.textContent = titulos[i];
            seccion.appendChild(encabezadoLista);
            const lista = document.createElement("ol");
            const clasificacion = this.xml.getElementsByTagName(nombresClasificaciones[i])[0];
            const participantes = clasificacion.children;
            for (let j = 0; j < participantes.length; j++) {
                const elemento = document.createElement("li");
                const nombre = participantes[j].getElementsByTagName("nombre")[0].textContent;
                const diferencia = participantes[j].getElementsByTagName("diferencia")[0];
                elemento.textContent = nombre;
                if (diferencia) {
                    elemento.textContent += " (diferencia: " + diferencia.textContent + ")";
                }
                lista.appendChild(elemento);
            }
            seccion.appendChild(lista);
        }
        document.querySelector("main").appendChild(seccion);
    }


    generarMultimedia() {
        const seccion = document.createElement("section");
        const encabezado = document.createElement("h3");
        encabezado.textContent = "Multimedia";
        seccion.appendChild(encabezado);
        const fotos = this.xml.getElementsByTagName("foto");
        for (let i = 0; i < fotos.length; i++) {
            const imagen = document.createElement("img");
            imagen.src = fotos[i].textContent.trim();
            imagen.alt = "Fotografía de la etapa";
            imagen.width = 640;
            seccion.appendChild(imagen);
        }
        const videos = this.xml.getElementsByTagName("video");
        for (let i = 0; i < videos.length; i++) {
            const video = document.createElement("video");
            video.src = videos[i].textContent.trim();
            video.controls = true;
            video.width = 640;
            video.height = 480;
            seccion.appendChild(video);
        }
        const sonidos = this.xml.getElementsByTagName("sonido");
        for (let i = 0; i < sonidos.length; i++) {
            const audio = document.createElement("audio");
            audio.src = sonidos[i].textContent.trim();
            audio.controls = true;
            seccion.appendChild(audio);
        }

        document.querySelector("main").appendChild(seccion);
    }


    generarAltimetria() {
        const seccion = document.createElement("section");
        const encabezado = document.createElement("h3");
        encabezado.textContent = "Altimetría";
        seccion.appendChild(encabezado);
        const imagen = document.createElement("img");
        imagen.src = "xml/altimetria.svg";
        imagen.alt = "Perfil de altimetría de la etapa";
        seccion.appendChild(imagen);
        document.querySelector("main").appendChild(seccion);
    }


    limpiarSelector() {
        document.querySelector("label[for='archivoXML']").remove();
        document.querySelector("#archivoXML").remove();
    }



}

class CargadorKML {
    ruta_kml;
    xml;
    puntos_kml;
    salida;

    constructor() {
        this.ruta_kml = "xml/etapa.kml";
        this.xml = null;
        this.puntos_kml = [];
        this.salida = null;
    }

    leerArchivoKML() {
        fetch(this.ruta_kml)
            .then(respuesta => {
                if (!respuesta.ok) {
                    throw new Error("No se ha podido leer el archivo KML");
                }
                return respuesta.text();
            })
            .then(datos => {
                this.xml = datos;
                this.procesarArchivoKML();
                this.insertarCapaKML();
            })
            .catch(error => {
                console.error("Error al cargar el KML:", error);
            });
    }

    procesarArchivoKML() {
        const parser = new DOMParser();
        const documento = parser.parseFromString(this.xml, "application/xml");
        const errorXML = documento.querySelector("parsererror");
        if (errorXML) {
            console.error("El archivo KML no tiene un formato XML válido");
            return;
        }
        this.puntos_kml = [];
        this.salida = null;
        const lineas = documento.getElementsByTagNameNS("*", "LineString");
        if (lineas.length > 0) {
            const coordenadas = lineas[0].getElementsByTagNameNS("*", "coordinates");
            if (coordenadas.length > 0) {
                const valores = coordenadas[0].textContent.trim().split(/\s+/);
                valores.forEach(valor => {
                    const partes = valor.split(",");
                    if (partes.length >= 2) {
                        const longitud = parseFloat(partes[0]);
                        const latitud = parseFloat(partes[1]);
                        if (!isNaN(longitud) && !isNaN(latitud)) {
                            this.puntos_kml.push([latitud, longitud]);
                        }
                    }
                });
            }
        }
        const marcas = documento.getElementsByTagNameNS("*", "Placemark");
        for (let i = 0; i < marcas.length; i++) {
            const nombre = marcas[i].getElementsByTagNameNS("*", "name")[0];
            if (nombre && nombre.textContent.trim() === "Salida: Pucol") {
                const coordenadas = marcas[i].getElementsByTagNameNS("*", "coordinates");
                if (coordenadas.length > 0) {
                    const partes = coordenadas[0].textContent.trim().split(",");
                    const longitud = parseFloat(partes[0]);
                    const latitud = parseFloat(partes[1]);
                    this.salida = [latitud, longitud];
                }
                break;
            }
        }
    }

    insertarCapaKML() {
        if (this.puntos_kml.length < 2 || this.salida === null) {
            console.error("No hay suficientes puntos para representar la etapa");
            return;
        }
        const seccion = document.createElement("section");
        const titulo = document.createElement("h3");
        titulo.textContent = "Mapa dinámico";
        const contenedor = document.createElement("div");
        contenedor.id = "mapa";
        seccion.appendChild(titulo);
        seccion.appendChild(contenedor);
        document.querySelector("main").appendChild(seccion);
        const mapa = L.map("mapa");
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }).addTo(mapa);
        const recorrido = L.polyline(this.puntos_kml, {
            color: "red",
            weight: 4
        }).addTo(mapa);
        L.marker(this.salida)
            .addTo(mapa)
            .bindPopup("Salida de la etapa");
        mapa.fitBounds(recorrido.getBounds());
    }
}

const etapa = new Etapa();
