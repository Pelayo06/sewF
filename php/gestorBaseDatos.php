<?php
/*
 * Clase GestorBaseDatos - Capa de Modelo y Persistencia (LaVuelta2026)
 * 
 * Gestiona la conexión con el servidor MySQL, la creación y mantenimiento de la
 * base de datos en Tercera Forma Normal (3FN), la importación de datos desde
 * ficheros heterogéneos (SQL, CSV, JSON y XML), la extracción web mediante scraping
 * y las consultas SQL necesarias para generar las clasificaciones oficiales de LaVuelta 2026.
 *
 * v1 - Jaime Solís Martínez 
 * v2 - B. Cristina Pelayo García-Bustelo
 */

declare(strict_types=1);
require_once 'scraper.php';

class GestorBaseDatos
{
    /* URL base que contiene las clasificaciones para usar en el scraper */
    private string $urlBaseEtapa = "https://www.lavuelta.es/es/clasificaciones/etapa-";

    /* TODO: Declaración de atributos de la clase */
    private string $server;
    private string $username;
    private string $password;
    private string $database;

    public function __construct()
    {
        $this->server = "localhost";
        $this->username = "DBUSERSEW";
        $this->password = "DBPSWDSEW";
        $this->database = "lavuelta2026";
    }
    
    /* Establece una conexión con el servidor de bases de datos MySQL */
    private function conectarServidor(): mysqli
    {
        try {
            return new mysqli($this->server, $this->username, $this->password);
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con el servidor de base de datos: " . $e->getMessage());
        }
    }   

    /* Establece una conexión con la base de datos */
    private function conectarBaseDatos(): mysqli
    {
        try {
            $conexion = new mysqli($this->server, $this->username, $this->password, $this->database);
            $conexion->set_charset("utf8mb4"); /* Codificación de caracteres para nombres con tildes */
            return $conexion;
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con la base de datos '{$this->database}': " . $e->getMessage());
        }
    }

    /* Lee y valida el contenido de un archivo .sql ubicado en la carpeta scripts-SQL */
    private function leerScriptSQL(string $nombreScript): string
    {
        $ruta = __DIR__ . "/scripts-SQL/" . $nombreScript;

        if (!file_exists($ruta)) {
            throw new Exception("No se encuentra el archivo '$ruta'.");
        }

        $contenido = file_get_contents($ruta);
        if ($contenido === false) {
            throw new Exception("No se pudo leer el contenido de '$ruta'.");
        }

        return $contenido;
    }

    /* TODO: Crea la base de datos y todas sus tablas ejecutando el script SQL inicial */
    /* Requiere control de excepciones y finally */
    public function crearBaseDatos(): string
    {
        $conexion = null;
        try {
            $conexion = $this->conectarServidor();
            $sql = $this->leerScriptSQL("crearBD-Lavuelta2026.sql");
            $conexion->multi_query($sql);
            while ($conexion->more_results()) {
                $conexion->next_result();
            }
            return "Base de datos creada correctamente.";
        } catch (Exception $e) {
            return "Error al crear la base de datos: " . $e->getMessage();
        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* TODO: Elimina por completo la base de datos (estructura y datos) ejecutando el script SQL de borrado */
    /* Requiere control de excepciones y finally */
    public function borrarBaseDatos(): string
    {
        $conexion = null;
        try {
            $conexion = $this->conectarServidor();
            $sql = $this->leerScriptSQL("borrarBD-Lavuelta2026.sql");
            $conexion->query($sql);
            return "Base de datos borrada correctamente.";

        } catch (Exception $e) {
            return "Error al borrar la base de datos: ". $e->getMessage();
        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }
    
    /* TODO: Vacía el contenido de todas las tablas ejecutando el script SQL de reinicialización */
    /* Es necesario rereactivar las claves foráneas antes de finalizar el método */ 
    /* Requiere control de excepciones y finally */
    public function inicializarBaseDatos(): string
    {
        $conexion = null;
        try {
            $conexion = $this->conectarServidor();
            $sql = $this->leerScriptSQL("reinicializarBD-Lavuelta2026.sql");
            $conexion->multi_query($sql);
            while ($conexion->more_results()) {
                $conexion->next_result();
            }
            return "Base de datos reinicializada correctamente.";
        } catch (Exception $e) {
            return "Error al reinicializar la base de datos: ". $e->getMessage();
        } finally {
            if ($conexion !== null) {
                try {
                    $conexion->query("SET FOREIGN_KEY_CHECKS = 1");
                } finally {
                    $conexion->close();
                }
            }
        }
    }
    
    /* TODO: Carga la información de las 21 etapas de la carrera desde el archivo en formato CSV (etapas.csv) */
    /* Requiere control de excepciones y finally */
    public function cargarCSV(): string
    {
        $conexion = null;
        $fichero = null;
        try {
            $conexion = $this->conectarBaseDatos();
            $sql = $this->leerScriptSQL("insertarEtapa.sql");
            $sentencia = $conexion->prepare($sql);
            $fichero = fopen(__DIR__ . "/etapas.csv", "r");
            if ($fichero === false) {
                throw new Exception("No se pudo abrir etepas.csv");
            }
            fgetcsv($fichero, 0, ";", '"', '');
            while (($datos = fgetcsv($fichero, 0, ";", '"', '')) !== false) {
                $etapa = (int) $datos[0];
                $fecha = $datos[1];
                $salida = $datos[2];
                $llegada = $datos[3];
                $kilometros = (float) str_replace(" km", "", $datos[4]);
                $sentencia->bind_param(
                    "isssd",
                    $etapa,
                    $fecha,
                    $salida,
                    $llegada,
                    $kilometros
                );
                $sentencia->execute();
            }
            $sentencia->close();
            return "Etapas cargadas correctamente.";

        } catch (Exception $e) {
            return "Error al cargar el CSV: " . $e->getMessage();

        } finally {
            if (is_resource($fichero)) {
                fclose($fichero);
            }

            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* TODO: Carga los equipos y sus corredores desde el archivo en formato JSON (lavuelta.json) */
    /* Requiere control de excepciones y finally */
    public function cargarJSON(): string
    {
        $conexion = null;
        try {
            $conexion = $this->conectarBaseDatos();
            $contenido = file_get_contents(
                __DIR__ . "/../js/lavuelta.json"
            );
            if ($contenido === false) {
                throw new Exception("No se pudo leer lavuelta.json");
            }
           $datos = json_decode($contenido, true);
            if ($datos === null) {
                throw new Exception("Error al decodificar el archivo JSON.");
            }
            $sqlEquipo = $this->leerScriptSQL("insertarEquipo.sql");
            $sqlCorredor = $this->leerScriptSQL("insertarCorredor.sql");
            $sentenciaEquipo = $conexion->prepare($sqlEquipo);
            $sentenciaCorredor = $conexion->prepare($sqlCorredor);
            $idEquipo = 1;
            foreach ($datos["equipos"] as $equipo) {
                $codigoUCI = $equipo["codigo_uci"];
                $nombreEquipo = $equipo["nombre"];
                $sentenciaEquipo->bind_param(
                    "iss",
                    $idEquipo,
                    $codigoUCI,
                    $nombreEquipo
                );
                $sentenciaEquipo->execute();
                foreach ($equipo["corredores"] as $corredor) {
                    $dorsal = (int) $corredor["dorsal"];
                    $nombre = $corredor["nombre"] . " " .$corredor["apellidos"];
                    $nacionalidad = $corredor["nacionalidad_codigo"];
                    $sentenciaCorredor->bind_param(
                        "issi",
                        $dorsal,
                        $nombre,
                        $nacionalidad,
                        $idEquipo
                    );
                    $sentenciaCorredor->execute();
                }
                $idEquipo++;
            }
            $sentenciaEquipo->close();
            $sentenciaCorredor->close();
            return "Equepos y corredores cargados corretamente.";

        } catch (Exception $e) {
            return "Error al cargar el JSON: " . $e->getMessage();
        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* TODO: Carga los abandonos de la carrera desde el archivo en formato XML (abandonos.xml) */
    /* Requiere control de excepciones y finally */
    public function cargarXML(): string
    {
        $conexion = null;
        try {
            $conexion = $this->conectarBaseDatos();
            $contenido = file_get_contents( __DIR__ . "/abandonos.xml");
            if ($contenido === false) {
                throw new Exception("No se pudo leer abandonos.xml");
            }
            $xml = new SimpleXMLElement($contenido);
            $sql = $this->leerScriptSQL("insertarAbandono.sql");
            $sentencia = $conexion->prepare($sql);
            foreach ($xml->etapa as $etapa) {
                $numeroEtapa = (int) $etapa["numero"];
                foreach ($etapa->abandono as $abandono) {
                    $dorsal = (int) $abandono["dorsal"];
                    $motivo = (string) $abandono;
                    $sentencia->bind_param(
                        "iis",
                        $dorsal,
                        $numeroEtapa,
                        $motivo
                    );
                    $sentencia->execute();
                }
            }
            $sentencia->close();
            return "Abandonos cargados correctamente.";
        } catch (Exception $e) {
            return "Error al cargar el XML: " . $e->getMessage();
        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* TODO */
    /* Llama al scraper para obtener los corredores clasificados en una etapa concreta */
    /* Para la etapa 21 los datos se leen de etapa21.csv */
    /* Requiere control de excepciones y finally en la lectura del fichero csv */
    private function descargarDatosEtapa(int $numEtapa): array
    {
        if ($numEtapa === 21) {
            $fichero = null;
            $corredores = [];
            try {
                $fichero = fopen( __DIR__ . "/etapa21.csv","r");
                if ($fichero === false) {
                    throw new Exception("No se pudo abrir etapa21.csv");
                }
                fgetcsv($fichero, 0, ";", '"', '');
                while (($datos = fgetcsv($fichero, 0, ";", '"', '')) !== false) {
                    $corredores[] = new Corredor(
                        $datos[0],
                        $datos[1],
                        $datos[2],
                        $datos[3],
                        $datos[4],
                        $datos[5],
                        $datos[6],
                        $datos[7]
                    );
                }
                return $corredores;
            } catch (Exception $e) {
                throw new Exception("Error al leer la etapa 21: " . $e->getMessage());
            } finally {
                if (is_resource($fichero)) {
                    fclose($fichero);
                }
            }
        }
        $url = $this->urlBaseEtapa . $numEtapa;
        $scraper = new ScraperVuelta($url);
        return $scraper->procesar();
    }
    
    /* TODO: Vacía las clasificaciones previas y carga desde la etapa 1 hasta la etapa indicada utilizando el método descargarDatosEtapa */
    /* Se debe configurar el tiempo limite con set_time_limit para evitar el limite de tiempo de PHP para operaciones largas */
    /* Requiere control de excepciones y finally */
    
    public function obtenerClasificacionEtapas(int $etapa): string
    {
        $conexion = null;
        try {
            set_time_limit(0);
            if ($etapa < 1 || $etapa > 21) {
                throw new Exception("Número de etapa no válido.");
            }
            $conexion = $this->conectarBaseDatos();
            $sqlVaciar = $this->leerScriptSQL("vaciarClasificacionEtapa.sql");
            $conexion->query($sqlVaciar);
            $sqlInsertar = $this->leerScriptSQL("insertarClasificacionEtapa.sql");
            $sentencia = $conexion->prepare($sqlInsertar);
            for ($numEtapa = 1; $numEtapa <= $etapa; $numEtapa++) {
                $corredores = $this->descargarDatosEtapa($numEtapa);
                foreach ($corredores as $corredor) {
                    $dorsal = (int)$corredor->dorsal;
                    $posicion = (int)$corredor->puesto;
                    if ($dorsal <= 0 || $posicion <= 0) {
                        continue;
                    }
                    $tiempo = $this->tiempoEnSegundos($corredor->tiempo);
                    $bonificacion = $this->tiempoEnSegundos($corredor->bonificacion);
                    $penalizacion = $this->tiempoEnSegundos($corredor->penalizacion);
                    $sentencia->bind_param(
                        "iiiiii",
                        $numEtapa,
                        $dorsal,
                        $posicion,
                        $tiempo,
                        $bonificacion,
                        $penalizacion
                    );
                    $sentencia->execute();
                }
            }
            $sentencia->close();
            return "Clasificaciones cargadas correctamente hasta la etapa " . $etapa . ".";
        } catch (Exception $e) {
            return "Error al cargar las clasificaciones: " . $e->getMessage();
        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    
    /* TODO: Método que abre una única conexión, detecta cual es la última etapa y devuelve todos los datos de las clasificaciones */
    /* Requiere control de excepciones y finally */
    
    public function obtenerDatosClasificaciones(): array
    {
        $conexion = null;
        try {
            $conexion = $this->conectarBaseDatos();
            $sql = $this->leerScriptSQL("consultarUltimaEtapa.sql");
            $resultado = $conexion->query($sql);
            $fila = $resultado->fetch_assoc();
            $etapa = (int)$fila["ultima"];
            $resultado->free();
            if ($etapa === 0) {
                return [
                    "etapaActual" => 0,
                    "infoEtapa" => "",
                    "etapa" => [],
                    "general" => [],
                    "equipos" => []
                ];
            }
            return [
                "etapaActual" => $etapa,
                "infoEtapa" => $this->obtenerInfoEtapa($conexion, $etapa),
                "etapa" => $this->obtenerClasificacionEtapaIndividual($conexion, $etapa),
                "general" => $this->obtenerClasificacionGeneral($conexion, $etapa),
                "equipos" => $this->obtenerClasificacionEquipos($conexion, $etapa)
            ];
        } catch (Exception $e) {
            throw new Exception("Error al obtener las clasificaciones: " . $e->getMessage());

        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }


    /* TODO: Devuelve el texto ("Salida > Llegada - dd/mm/aaaa") de una etapa concreta */    
    private function obtenerInfoEtapa(mysqli $conexion, int $etapa): string
    {
        $sql = $this->leerScriptSQL("consultarInfoEtapa.sql");
        $sentencia = $conexion->prepare($sql);
        $sentencia->bind_param("i", $etapa);
        $sentencia->execute();
        $resultado = $sentencia->get_result();
        $info = "";
        if ($fila = $resultado->fetch_assoc()) {
            $fecha = substr($fila["fecha"], 8, 2) . "/" .
                     substr($fila["fecha"], 5, 2) . "/" .
                     substr($fila["fecha"], 0, 4);
            $info = $fila["salida"] . " > " . $fila["llegada"] . " - " . $fecha;
        }
        $resultado->free();
        $sentencia->close();
        return $info;
    }


    /* TODO: Clasificación individual de una etapa concreta */
    private function obtenerClasificacionEtapaIndividual(mysqli $conexion, int $etapa): array
    {
        $sql = $this->leerScriptSQL("consultarClasificacionEtapa.sql");
        $sentencia = $conexion->prepare($sql);
        $sentencia->bind_param("i", $etapa);
        $sentencia->execute();
        $resultado = $sentencia->get_result();
        $clasificacion = [];
        while ($fila = $resultado->fetch_assoc()) {
            $clasificacion[] = [
                "posicion" => $fila["posicion"],
                "dorsal" => $fila["dorsal"],
                "ciclista" => $fila["ciclista"],
                "nacionalidad" => $fila["nacionalidad"],
                "equipo" => $fila["equipo"],
                "tiempo" => $fila["tiempo"]
            ];
        }
        $resultado->free();
        $sentencia->close();
        return $clasificacion;
    }


    /* TODO: Clasificación general individual acumulada hasta $hastaEtapa */
    private function obtenerClasificacionGeneral(mysqli $conexion, int $hastaEtapa): array
    {
        $sql = $this->leerScriptSQL("consultarClasificacionGeneral.sql");
        $sentencia = $conexion->prepare($sql);
        $sentencia->bind_param("ii", $hastaEtapa, $hastaEtapa);
        $sentencia->execute();
        $resultado = $sentencia->get_result();
        $clasificacion = [];
        $posicion = 1;
        while ($fila = $resultado->fetch_assoc()) {
            $clasificacion[] = [
                "posicion" => $posicion,
                "dorsal" => $fila["dorsal"],
                "ciclista" => $fila["ciclista"],
                "nacionalidad" => $fila["nacionalidad"],
                "equipo" => $fila["equipo"],
                "tiempo" => $fila["tiempo_total"]
            ];
            $posicion++;
        }
        $resultado->free();
        $sentencia->close();
        return $clasificacion;
    }


    /* TODO: Clasificación general por equipos hasta $hastaEtapa (suma de los 3 mejores tiempos por etapa) */
    private function obtenerClasificacionEquipos(mysqli $conexion, int $hastaEtapa): array
    {
        $sql = $this->leerScriptSQL("consultarClasificacionEquipos.sql");
        $sentencia = $conexion->prepare($sql);
        $sentencia->bind_param("i", $hastaEtapa);
        $sentencia->execute();
        $resultado = $sentencia->get_result();
        $tiemposEtapas = [];
        $equipos = [];
        while ($fila = $resultado->fetch_assoc()) {
            $etapa = $fila["etapa"];
            $idEquipo = $fila["id_equipo"];
            $tiempo = (int)$fila["tiempo_segundos"];
            if (!isset($tiemposEtapas[$etapa][$idEquipo])) {
                $tiemposEtapas[$etapa][$idEquipo] = [];
            }

            if (count($tiemposEtapas[$etapa][$idEquipo]) < 3) {
                $tiemposEtapas[$etapa][$idEquipo][] = $tiempo;
            }
            if (!isset($equipos[$idEquipo])) {
                $equipos[$idEquipo] = [
                    "codigo_uci" => $fila["codigo_uci"],
                    "equipo" => $fila["equipo"]
                ];
            }
        }
        $resultado->free();
        $sentencia->close();
        $tiemposTotales = [];
        foreach ($tiemposEtapas as $etapa) {
            foreach ($etapa as $idEquipo => $tiempos) {
                if (count($tiempos) === 3) {
                    if (!isset($tiemposTotales[$idEquipo])) {
                        $tiemposTotales[$idEquipo] = 0;
                    }
                    foreach ($tiempos as $tiempo) {
                        $tiemposTotales[$idEquipo] += $tiempo;
                    }
                }
            }
        }
        $tiemposOrdenados = [];
        while (count($tiemposTotales) > 0) {
            $idMenor = null;
            foreach ($tiemposTotales as $idEquipo => $total) {
                if ($idMenor === null ||
                    $total < $tiemposTotales[$idMenor]) {
                    $idMenor = $idEquipo;
                }
            }
            $tiemposOrdenados[$idMenor] = $tiemposTotales[$idMenor];
            unset($tiemposTotales[$idMenor]);
        }
        $tiemposTotales = $tiemposOrdenados;
        $clasificacion = [];
        $posicion = 1;
        foreach ($tiemposTotales as $idEquipo => $total) {
            $horas = (int)($total / 3600);
            $minutos = (int)(($total % 3600) / 60);
            $segundos = $total % 60;
            $tiempo = sprintf("%02d:%02d:%02d", $horas, $minutos, $segundos);
            $clasificacion[] = [
                "posicion" => $posicion,
                "codigo_uci" => $equipos[$idEquipo]["codigo_uci"],
                "equipo" => $equipos[$idEquipo]["equipo"],
                "tiempo" => $tiempo
            ];
            $posicion++;
        }
        return $clasificacion;
    }



    /* Convierte cadenas de tiempo ("04h 58' 01''", "B : 10''") a segundos enteros */
    private function tiempoEnSegundos(string $tiempo): int
    {
        $limpio = trim(str_replace(['B :', 'P :', '+', 'h', "''", "'"], ' ', $tiempo));

        if ($limpio === '' || $limpio === '-') {
            return 0;
        }

        $partes = array_map('intval', preg_split('/\s+/', $limpio));

        if (count($partes) === 3) {
            return ($partes[0] * 3600) + ($partes[1] * 60) + $partes[2];
        }
        if (count($partes) === 2) {
            return ($partes[0] * 60) + $partes[1];
        }

        return $partes[0] ?? 0;
    }

} // Fin de la clase GestorBaseDatos
