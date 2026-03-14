# Habit Tracker - CSV Edition

Una aplicación web ligera y profesional para la gestión y seguimiento de hábitos, diseñada para funcionar totalmente en el lado del cliente (Client-side) con persistencia de datos mediante archivos CSV.

## ✨ Características

- **Gestión de Hábitos**: Creación y eliminación de hábitos personalizados.
- **Registro Diario**: Interfaz sencilla para marcar tareas cumplidas en el día actual.
- **Matriz de Seguimiento**: Visualización mensual completa en formato de cuadrícula.
- **Navegación Cronológica**: Paginación por meses para revisar el progreso histórico.
- **Análisis Visual**: Gráfico de barras dinámico que muestra el total de cumplimientos y el porcentaje de éxito mensual.
- **Importación/Exportación**: Guarda y recupera tu progreso mediante archivos `.csv`.
- **Diseño Adaptable**: Interfaz moderna construida con Bootstrap 5, compatible con dispositivos móviles.

## 🚀 Instalación y Uso

No se requiere servidor ni base de datos. 

1. Descarga los archivos `index.html`, `style.css` y `script.js` en una misma carpeta.
2. Abre el archivo `index.html` en cualquier navegador web moderno.
3. Haz clic en **"Importar"** si ya tienes un archivo de datos, o empieza a añadir nuevos hábitos directamente.
4. Pulsa **"Guardar CSV"** antes de cerrar la aplicación para descargar tu progreso actualizado.

## 📊 Estructura del CSV

La aplicación utiliza un formato de intercambio de datos estándar:
| Columna | Descripción |
| :--- | :--- |
| **Habito** | El nombre del hábito (escapado entre comillas si contiene comas). |
| **Fecha** | La fecha del cumplimiento en formato `AAAA-MM-DD`. |

## 🛡️ Seguridad

La aplicación incluye medidas de seguridad integradas:
- **Protección XSS**: Los nombres de los hábitos se renderizan como texto plano para evitar la ejecución de scripts maliciosos.
- **Mitigación de CSV Injection**: Los nombres que comienzan con caracteres de control de fórmulas (`=`, `+`, `-`, `@`) son escapados automáticamente durante la creación.

## 🛠️ Tecnologías

- **Frontend**: HTML5, CSS3, JavaScript (ES6+).
- **Framework UI**: Bootstrap 5.
- **Gráficos**: Chart.js.
- **Iconos**: Bootstrap Icons.