
"""

@version 1.0
@author: Pelayo. Universidad de Oviedo
"""

import xml.etree.ElementTree as ET


COLOR_ROJO = "ff0000ff"
COLOR_VERDE = "ff00ff00"
COLOR_AZUL = "ffff0000"
COLOR_AMARILLO = "ff00ffff"


class Kml(object):

    def __init__(self):
        self.raiz = ET.Element('kml', xmlns="http://www.opengis.net/kml/2.2")
        self.doc = ET.SubElement(self.raiz, 'Document')

    def addPlacemark(self, nombre, descripcion, long, lat, alt,
                      modoAltitud, color=None):
        pm = ET.SubElement(self.doc, 'Placemark')
        ET.SubElement(pm, 'name').text = nombre
        ET.SubElement(pm, 'description').text = descripcion

        if color is not None:
            estilo = ET.SubElement(pm, 'Style')
            iconStyle = ET.SubElement(estilo, 'IconStyle')
            ET.SubElement(iconStyle, 'color').text = color

        punto = ET.SubElement(pm, 'Point')
        ET.SubElement(punto, 'coordinates').text = '{},{},{}'.format(long, lat, alt)
        ET.SubElement(punto, 'altitudeMode').text = modoAltitud

    def addLineString(self, nombre, extrude, tesela, listaCoordenadas,
                       modoAltitud, color, ancho):
        ET.SubElement(self.doc, 'name').text = nombre
        pm = ET.SubElement(self.doc, 'Placemark')
        ls = ET.SubElement(pm, 'LineString')
        ET.SubElement(ls, 'extrude').text = extrude
        ET.SubElement(ls, 'tessellation').text = tesela
        ET.SubElement(ls, 'coordinates').text = listaCoordenadas
        ET.SubElement(ls, 'altitudeMode').text = modoAltitud

        estilo = ET.SubElement(pm, 'Style')
        linea = ET.SubElement(estilo, 'LineStyle')
        ET.SubElement(linea, 'color').text = color
        ET.SubElement(linea, 'width').text = ancho

    def escribir(self, nombreArchivoKML):
        arbol = ET.ElementTree(self.raiz)
        ET.indent(arbol)  
        arbol.write(nombreArchivoKML, encoding='utf-8', xml_declaration=True)


class EtapaKML(object):

    NS = {'u': 'http://www.uniovi.es'}

    MAX_PUNTOS_ANONIMOS = 30

    def __init__(self, archivoXML, archivoKML):

        self.archivoXML = archivoXML
        self.archivoKML = archivoKML
        self.raiz = None
        self.kml = Kml()

    def leerXML(self):
        try:
            arbol = ET.parse(self.archivoXML)
        except IOError:
            print('No se encuentra el archivo ', self.archivoXML)
            exit()
        except ET.ParseError:
            print("Error procesando el archivo XML = ", self.archivoXML)
            exit()

        self.raiz = arbol.getroot()

    def extraerCoordenada(self, nodoPadre, expresionXPath):
        coordenada = nodoPadre.find(expresionXPath, self.NS)
        lon = float(coordenada.find('u:longitud', self.NS).text)
        lat = float(coordenada.find('u:latitud', self.NS).text)
        alt = float(coordenada.find('u:altitud', self.NS).text)
        return lon, lat, alt

    def procesarSalidaYMeta(self, puntosRuta):
        lugarInicio = self.raiz.find('u:lugar_inicio', self.NS).text
        lugarFinal = self.raiz.find('u:lugar_final', self.NS).text
        longitudEtapa = float(self.raiz.find('u:longitud_km', self.NS).text)

        lon, lat, alt = self.extraerCoordenada(self.raiz, 'u:coordenada_salida/u:coordenada')
        self.kml.addPlacemark('Salida: ' + lugarInicio,
                               'Inicio de la etapa',
                               lon, lat, alt, 'relativeToGround',
                               color=COLOR_ROJO)
        puntosRuta.append((0.0, lon, lat, alt))

        lon, lat, alt = self.extraerCoordenada(self.raiz, 'u:coordenada_meta/u:coordenada')
        self.kml.addPlacemark('Meta: ' + lugarFinal,
                               'Final de la etapa',
                               lon, lat, alt, 'relativeToGround',
                               color=COLOR_ROJO)
        puntosRuta.append((longitudEtapa, lon, lat, alt))

    def procesarHitos(self, puntosRuta):
        for puerto in self.raiz.findall('u:hitos/u:puerto_montaña', self.NS):
            nombreEl = puerto.find('u:nombre', self.NS)
            nombre = nombreEl.text if nombreEl is not None else 'Puerto de montaña'
            categoria = puerto.get('categoria')
            distancia = float(puerto.find('u:distancia', self.NS).text)
            lon, lat, alt = self.extraerCoordenada(puerto, 'u:coordenada')
            self.kml.addPlacemark(nombre,
                                   'Puerto de montaña ({})'.format(categoria),
                                   lon, lat, alt, 'relativeToGround',
                                   color=COLOR_VERDE)
            puntosRuta.append((distancia, lon, lat, alt))

        for tag, etiqueta in (('u:sprint_intermedio', 'Sprint intermedio'),
                               ('u:sprint_bonificado', 'Sprint bonificado')):
            for sprint in self.raiz.findall('u:hitos/' + tag, self.NS):
                distancia = float(sprint.find('u:distancia', self.NS).text)
                lon, lat, alt = self.extraerCoordenada(sprint, 'u:coordenada')
                self.kml.addPlacemark(etiqueta,
                                       etiqueta + ' de la etapa',
                                       lon, lat, alt, 'relativeToGround',
                                       color=COLOR_AZUL)
                puntosRuta.append((distancia, lon, lat, alt))

    def procesarPuntosAnonimos(self, puntosRuta):
        puntos = self.raiz.findall('u:puntos/u:punto', self.NS)
        puntos = puntos[:self.MAX_PUNTOS_ANONIMOS]

        for punto in puntos:
            nombreEl = punto.find('u:nombre', self.NS)
            nombre = nombreEl.text if nombreEl is not None else 'Punto'
            distancia = float(punto.find('u:distancia', self.NS).text)
            lon, lat, alt = self.extraerCoordenada(punto, 'u:coordenada')
            self.kml.addPlacemark(nombre,
                                   'Punto anónimo (km {})'.format(distancia),
                                   lon, lat, alt, 'relativeToGround',
                                   color=COLOR_AMARILLO)
            puntosRuta.append((distancia, lon, lat, alt))

    def construirLineaRuta(self, puntosRuta):
        puntosRuta.sort(key=lambda p: p[0])
        nombreEtapa = self.raiz.find('u:nombre', self.NS).text

        lineas = []
        for _, lon, lat, alt in puntosRuta:
            lineas.append('{},{},{}'.format(lon, lat, alt))
        coordenadas = "\n".join(lineas)

        self.kml.addLineString("Planimetría: " + nombreEtapa,
                                "1", "1", coordenadas,
                                'relativeToGround', COLOR_ROJO, "3")

    def generarKML(self):
        self.leerXML()

        puntosRuta = []  

        self.procesarSalidaYMeta(puntosRuta)
        self.procesarHitos(puntosRuta)
        self.procesarPuntosAnonimos(puntosRuta)
        self.construirLineaRuta(puntosRuta)

        self.kml.escribir(self.archivoKML)
        print("Creado el archivo: ", self.archivoKML)

    @staticmethod
    def main():
        archivoXML = "etapaEsquema.xml"
        archivoKML = "etapa.kml"

        generador = EtapaKML(archivoXML, archivoKML)
        generador.generarKML()


if __name__ == "__main__":
    EtapaKML.main()