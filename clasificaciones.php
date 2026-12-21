<?php
declare(strict_types=1);

require_once 'php/controladorClasificaciones.php';

$controlador = new ControladorClasificaciones();

$contenidoMain = $controlador->obtenerContenidoMain();
?>

<!DOCTYPE HTML>

<html lang="es">
<head>
    <!-- Datos que describen el documento -->
    <meta charset="UTF-8" />
    <title>LaVuelta2026: Clasificaciones</title>

    <meta name="author" content="Pelayo Garcia Diaz" />
    <meta name="description" content="clasificaciones" />

    <meta name ="viewport" content ="width=device-width, initial-scale=1.0" />

    <!--Enlace a las hojas de estilo-->
    <link rel="stylesheet" type="text/css" href="estilo/estilo.css" />
    <link rel="stylesheet" type="text/css" href="estilo/layout.css" />
    <link rel="icon" href="multimedia/favicon.ico" type="image/png"/>
    <script src="js/menu.js" defer></script>
    <script src="js/buscador.js" defer></script>
</head>

<body>
   <header>
        <h1><a href="index.html">LaVuelta2026</a></h1>
        <button type="button" aria-label="Abrir menú de navegación" aria-expanded="false">☰</button>
        <nav>
            <a href="index.html" title="Página de inicio">Inicio</a>
            <a href="ciclista.html" title="Información sobre el ciclista">Ciclista</a>
            <a href="equipo.html" title="Información sobre los equipos">Equipo</a>
            <a href="etapa.html" title="Información sobre la etapa">Etapa</a>
            <a href="meteorologia.html" title="Información meteorológica">Meteorología</a>
            <a href="clasificaciones.php" aria-current="page" title="Clasificaciones de la Vuelta">Clasificaciones</a>
            <a href="juegos.html" title="Juegos relacionados con LaVuelta2026">Juegos</a>
            <a href="ayuda.html" title="Página de ayuda">Ayuda</a>
        </nav>
    </header>
    <!-- Herramientas -->
    <div>
        <search aria-label="Buscador">
            <label for="busqueda">
                <img src="multimedia/buscador.png" alt="icono lupa" width="16" height="16"/>
            </label>
            <input type="search" id="busqueda" aria-label="Buscar" placeholder="Buscar..." />
        </search>
        <a href="php/admin.php" title="Acceder a la administración">
            <img src="multimedia/admin.png" alt="icono admin"
                width="16" height="16" /> Admin
        </a>
    </div>
    <nav aria-label="migas">
        <ol>
           <li><a href="index.html">Inicio</a> </li>
            <li>>></li>
            <li>Clasificaciones</li>
        </ol>
    </nav>
    <main>
        <?= $contenidoMain ?>
    </main>
    <footer>
        <p>Pelayo Garcia Diaz</p>
        <address>
            <a href="mailto:UO306733@uniovi.es">UO306733</a>
        </address>
    </footer>
    
   <!-- contenido de clasificaciones.html  -->
    
</body>
</html>