<?php declare(strict_types=1);

require_once 'controladorAdmin.php';

$controlador = new ControladorAdmin();
$contenidoMain = $controlador->obtenerContenidoMain();
?>

<!DOCTYPE HTML>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>LaVuelta2026: Administración</title>

    
    <meta name="author" content="Pelayo García Díaz">
    <meta name="description" content="Proyecto LaVuelta2026. Página de administración de la vuelta ciclista."> 
    
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <!-- COMPROBAR 
          ENLACES -->
    <link rel="icon" href="../multimedia/favicon.ico">
    <link rel="stylesheet" type="text/css" href="../estilo/estilo.css">
    <link rel="stylesheet" type="text/css" href="../estilo/layout.css">

    <script src="../js/buscador.js" defer></script>
    <script src="../js/menu.js" defer></script>
</head>

<body>

<header>
    <h1>LaVuelta2026</h1>
    <button type="button" aria-label="Abrir menú de navegación" aria-expanded="false">☰</button>
    <nav>
        <a href="../index.html">Inicio</a>
        <a href="../ciclista.html">Ciclista</a>
        <a href="../equipo.html">Equipo</a>
        <a href="../etapa.html">Etapa</a>
        <a href="../meteorologia.html">Meteorología</a>
        <a href="../clasificaciones.php">Clasificaciones</a>
        <a href="../juegos.html">Juegos</a>
        <a href="../ayuda.html">Ayuda</a>
    </nav>
</header>

<nav aria-label="migas">
    <ol>
        <li><a href="../index.html">Inicio</a> </li>
        <li> >> </li>
        <li> Admin </li>
    </ol>
</nav>
<div>
    <!--AÑADIR el contenedor anónimo Herramientas
    que contiene Buscador y Admin 
    
    AJUSTAR la ruta de los enlaces  
    INCORPORAR aria-current="page" en el enlace Admin-->

    <search aria-label="Buscador">
        <label for="busqueda">
            <img src="../multimedia/buscador.png" alt="icono lupa" width="16" height="16"/>
        </label>
        <input type="search" id="busqueda" aria-label="Buscar" placeholder="Buscar..." />
    </search>
    <a href="admin.php" aria-current="page" title="Administración">
        <img src="../multimedia/admin.png" alt="icono admin" width="16" height="16"/> Admin
    </a>
</div>

<main>
    <?= $contenidoMain ?>  
</main>

<footer>
<p>Pelayo Garcia Diaz</p>
    <address>
        <a href="mailto:UO306733@uniovi.es">UO306733</a>
    </address>
</footer> 


</body>
</html>
