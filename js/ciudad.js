class Ciudad {
    nombre;
    pais;
    gentilicio;
    poblacion;
    coordenadas;

    constructor(nombre, pais, gentilicio) {
        this.nombre = nombre;
        this.pais = pais;
        this.gentilicio = gentilicio;
    }

    rellenarAtributos(poblacion, coordenadas) {
        this.poblacion = poblacion;
        this.coordenadas = coordenadas;
    }

     getCiudad() {
        return this.nombre;
    }

    getPais() {
        return this.pais;
    }

    getInformacionSecundaria() {
        return "<ul>" +
            "<li>Gentilicio: " + this.gentilicio + "</li>" +
            "<li>Población: " + this.poblacion + " habitantes</li>" +
            "</ul>";
    }

    escribeCoordenadas() {
        const seccion = document.querySelector("section:first-of-type");
        const parrafo = document.createElement("p");
        parrafo.textContent = "Coordenadas: latitud " +
            this.coordenadas.latitud +
            ", longitud " + this.coordenadas.longitud;
        seccion.appendChild(parrafo);
    }

    getMeteorologia() {
        const apiKey = "39e37b010f82afaf5495c032ebfa8ffd";
        const url = "https://api.openweathermap.org/data/2.5/weather";
        $.ajax({
            url: url,
            method: "GET",
            dataType: "xml",
            data: {
                lat: this.coordenadas.latitud,
                lon: this.coordenadas.longitud,
                appid: apiKey,
                mode: "xml",
                units: "metric"
            }
        })
        .done((datos) => {
            this.procesarXML(datos);
        });
    }

    procesarXML(datos) {
        const temperatura = $(datos).find("temperature").attr("value");
        const sensacion = $(datos).find("feels_like").attr("value");
        const humedad = $(datos).find("humidity").attr("value");
        const presion = $(datos).find("pressure").attr("value");
        const velocidad = $(datos).find("wind speed").attr("value");
        const direccion = $(datos).find("wind direction").attr("name");
        const amanecer = $(datos).find("sun").attr("rise");
        const atardecer = $(datos).find("sun").attr("set");
        const icono = $(datos).find("weather").attr("icon");
        const fecha = new Date();
        const dia = String(fecha.getDate()).padStart(2, "0");
        const mes = String(fecha.getMonth() + 1).padStart(2, "0");
        const año = fecha.getFullYear();
        const horaAmanecer = new Date(amanecer).toLocaleTimeString("es-ES", {
            hour: "2-digit",
            minute: "2-digit"
        });
        const horaAtardecer = new Date(atardecer).toLocaleTimeString("es-ES", {
            hour: "2-digit",
            minute: "2-digit"
        });
        const seccion = document.createElement("section");
        const encabezado = document.createElement("h3");
        encabezado.textContent = "El tiempo meteorológico hoy (" +dia + "/" + mes + "/" + año + ")";
        const imagen = document.createElement("img");
        imagen.src = "https://openweathermap.org/img/wn/" + icono + "@2x.png";
        imagen.alt = "Icono del tiempo meteorológico";
        const lista = document.createElement("ul");
        lista.innerHTML =
            "<li>Temperatura actual: " + temperatura + " ºC</li>" +
            "<li>Sensación térmica: " + sensacion + " ºC</li>" +
            "<li>Humedad: " + humedad + " %</li>" +
            "<li>Presión atmosférica: " + presion + " hPa</li>" +
            "<li>Velocidad del viento: " + velocidad + " m/s</li>" +
            "<li>Dirección del viento: " + direccion + "</li>" +
            "<li>Hora de salida del sol: " + horaAmanecer + "</li>" +
            "<li>Hora de puesta del sol: " + horaAtardecer + "</li>";
        seccion.appendChild(encabezado);
        seccion.appendChild(imagen);
        seccion.appendChild(lista);
        document.querySelector("main").appendChild(seccion);
    }
}

const ciudad = new Ciudad("Puçol", "España", "puçolenc/a");
ciudad.rellenarAtributos(21659, { latitud: 39.616,longitud: -0.300});
const seccion = document.createElement("section");
const encabezado = document.createElement("h3");
encabezado.textContent = ciudad.getCiudad() + ", " + ciudad.getPais();
seccion.appendChild(encabezado);
seccion.insertAdjacentHTML("beforeend", ciudad.getInformacionSecundaria());
const encabezadoMeteorologia = document.querySelector("h2");
encabezadoMeteorologia.insertAdjacentElement("afterend", seccion);
ciudad.escribeCoordenadas();
ciudad.getMeteorologia();

