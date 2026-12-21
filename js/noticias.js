
class Noticias {
    busqueda;
    url;

    constructor(busqueda) {
        this.busqueda = busqueda;
        this.url = "https://api.thenewsapi.com/v1/news/all";
    }

    buscar() {
        const apiKey = "pLWgNT2jiQIih1Ri9Wb4WFrC98YviWO31iBgcOZL";
        const urlCompleta = this.url +
            "?api_token=" + apiKey +
            "&search=" + encodeURIComponent(this.busqueda);
        return fetch(urlCompleta)
            .then(respuesta => respuesta.json());
    }

    procesarInformacion(datos) {
        const noticias = datos.data;
        const seccion = document.createElement("section");
        seccion.classList.add("noticias");
        const encabezado = document.createElement("h2");
        encabezado.textContent = "Noticias";
        seccion.appendChild(encabezado);
        for (let i = 0; i < noticias.length; i++) {
            const articulo = document.createElement("article");
            const titular = document.createElement("h3");
            titular.textContent = noticias[i].title;
            const introduccion = document.createElement("p");
            let texto = noticias[i].description;
            if (!texto) {
                texto = noticias[i].snippet;
            }
            if (texto.endsWith("...")) {
                texto = texto.substring(0, texto.lastIndexOf(" ")) + "...";
            }
            introduccion.textContent = texto;
            const enlace = document.createElement("a");
            enlace.href = noticias[i].url;
            enlace.textContent = "Leer noticia";
            enlace.target = "_blank";
            articulo.appendChild(titular);
            articulo.appendChild(introduccion);
            articulo.appendChild(enlace);
            seccion.appendChild(articulo);
        }
        document.querySelector("main").appendChild(seccion);
    }
}

const noticias = new Noticias('"Vuelta Ciclista a España 2026" + "Red Bull Bora Hansgrohe"');

noticias.buscar()
    .then(datos => {
        noticias.procesarInformacion(datos);
    })
    .catch(error => {
        console.log("Error al obtener las noticias:", error);
    });
