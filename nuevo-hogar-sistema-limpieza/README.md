# Nuevo Hogar - Sistema de servicios de limpieza

Prototipo web académico para consultar servicios de limpieza, calcular presupuestos aproximados y visualizar la disponibilidad demostrativa del personal.

## Tecnologías
- HTML5
- CSS3
- JavaScript

## Cómo ejecutar
1. Descarga o clona el repositorio.
2. Abre la carpeta del proyecto.
3. Abre `index.html` en tu navegador. También puedes usar la extensión Live Server de Visual Studio Code.

## Funcionalidades del prototipo
- Página de inicio y catálogo de servicios.
- Calculadora de presupuesto por tipo de servicio y metros cuadrados.
- Servicios adicionales de ventanas y alfombras.
- Cotización imprimible o guardable como PDF desde el navegador.
- Registro e inicio de sesión de usuarios (persistencia en el navegador).
- Historial de cotizaciones guardadas por usuario.
- Panel de administración: estadísticas, listado de cotizaciones y gestión de personal (agregar, activar/desactivar y eliminar).
- Vista de disponibilidad del personal conectada a los datos del sistema.

## Cuenta de prueba
- Administrador: `admin@nuevohogar.com` / `admin123`
- Los usuarios nuevos se registran como clientes.

## Nota
Prototipo frontend sin servidor: los usuarios, la sesión, las cotizaciones y el personal se guardan en el `localStorage` del navegador. Las tarifas son valores demostrativos. Para una versión en producción faltaría conectar un backend con base de datos real.
