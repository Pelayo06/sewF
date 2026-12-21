class Carrusel {
    busqueda;
    actual;
    maximo;

    constructor(busqueda) {
        this.busqueda = busqueda;
        this.actual = 0;
        this.maximo = 4;
        this.getFotografias();
    }

    getFotografias() {
        var flickrAPI = "https://api.flickr.com/services/feeds/photos_public.gne?jsoncallback=?";
        $.getJSON(flickrAPI,
            {
                tags: this.busqueda,
                tagmode: "any",
                format: "json"
            })
            .done((datos) => {
                const fotografias=this.procesarJSONFotografias(datos);
                this.mostrarFotografias(fotografias);
            });
    }

    procesarJSONFotografias(datos) {
        let fotografias = [];
        $.each(datos.items, function(i, item) {
            const fotografia = {
                titulo: item.title,
                url: item.media.m.replace("_m.", "_z.")
            };
            fotografias.push(fotografia);
            if (fotografias.length === 5) {
                return false;
            }
        });
        return fotografias;
    }

    mostrarFotografias(fotografias) {
        if (fotografias.length === 0) {
            return;
        }
        const articulo = $("<article>");
        const titulo = $("<h2>").text("Instantáneas de LaVuelta");
        const imagen = $("<img>").attr({
            src: fotografias[this.actual].url,
            alt: fotografias[this.actual].titulo
        });
        articulo.append(titulo);
        articulo.append(imagen);
        $("main > h2").append(articulo);
        setInterval(
            this.cambiarFotografia.bind(this, fotografias, imagen),
            3000
        );
    }

    cambiarFotografia(fotografias, imagen) {
        this.actual++;
        if (this.actual > this.maximo) {
            this.actual = 0;
        }
        imagen.attr({
            src: fotografias[this.actual].url,
            alt: fotografias[this.actual].titulo
        });
    }
}

const carrusel = new Carrusel("vuelta,ciclismo,lavuelta");