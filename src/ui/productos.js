// Datos de ejemplo para productos
let productos = [
    {
        id: 1,
        modelo: "TB40",
        disponibles: 15,
        rentados: 3,
        vendidos: 12,
        prestamos: 2,
        demos: 1,
        pruebas: 4
    },
    {
        id: 2,
        modelo: "TB60",
        disponibles: 8,
        rentados: 5,
        vendidos: 20,
        prestamos: 0,
        demos: 2,
        pruebas: 3
    },
    {
        id: 3,
        modelo: "TB80",
        disponibles: 12,
        rentados: 7,
        vendidos: 15,
        prestamos: 1,
        demos: 0,
        pruebas: 2
    }
];

// Elementos del DOM
const tablaProductos = document.getElementById('tablaProductos');
const btnAgregar = document.getElementById('btnAgregar');
const btnEditar = document.getElementById('btnEditar');
const btnEliminar = document.getElementById('btnEliminar');
const btnRegresar = document.getElementById('btnRegresar');
const modalProducto = document.getElementById('modalProducto');
const modalTitulo = document.getElementById('modalTitulo');
const formProducto = document.getElementById('formProducto');
const btnCancelar = document.getElementById('btnCancelar');
const modoOscuro = document.getElementById('modoOscuro');
const cerrarSesion = document.querySelector('.cerrar-sesion');
const search = document.getElementById('search');

// Variables para el estado de la aplicación
let productoEditando = null;
let productoSeleccionado = null;

// Cargar preferencia del modo oscuro al iniciar
function cargarPreferenciaModoOscuro() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        // Actualizar texto del botón si existe
        const botonModoOscuro = document.getElementById('modoOscuro');
        if (botonModoOscuro) {
            botonModoOscuro.textContent = 'Modo claro';
        }
    }
}

// Funcionalidad del modo oscuro con persistencia
function toggleModoOscuro() {
    document.body.classList.toggle('dark-mode');
    const esModoOscuro = document.body.classList.contains('dark-mode');
    
    // Guardar preferencia en localStorage
    localStorage.setItem('theme', esModoOscuro ? 'dark' : 'light');
    
    // Actualizar texto del botón
    const botonModoOscuro = document.getElementById('modoOscuro');
    if (botonModoOscuro) {
        botonModoOscuro.textContent = esModoOscuro ? 'Modo claro' : 'Modo oscuro';
    }
}

// Inicializar la aplicación
function inicializar() {
    cargarPreferenciaModoOscuro();
    cargarTablaProductos();
    
    // Event listeners
    if (btnAgregar) btnAgregar.addEventListener('click', mostrarModalAgregar);
    if (btnEditar) btnEditar.addEventListener('click', mostrarModalEditar);
    if (btnEliminar) btnEliminar.addEventListener('click', eliminarProducto);
    if (btnRegresar) btnRegresar.addEventListener('click', regresar);
    if (formProducto) formProducto.addEventListener('submit', guardarProducto);
    if (btnCancelar) btnCancelar.addEventListener('click', cerrarModal);
    
    // Event listeners para el encabezado
    if (modoOscuro) modoOscuro.addEventListener('click', toggleModoOscuro);
    if (cerrarSesion) cerrarSesion.addEventListener('click', cerrarSesionHandler);
    if (search) search.addEventListener('input', buscarProductos);
    
    // Cerrar modal al hacer clic fuera
    if (modalProducto) {
        modalProducto.addEventListener('click', function(e) {
            if (e.target === modalProducto) {
                cerrarModal();
            }
        });
    }
}

// Cargar datos en la tabla
function cargarTablaProductos() {
    if (!tablaProductos) return;
    
    tablaProductos.innerHTML = '';
    
    if (productos.length === 0) {
        tablaProductos.innerHTML = '<tr><td colspan="8" class="sin-productos">No hay productos registrados</td></tr>';
        return;
    }
    
    productos.forEach(producto => {
        const fila = document.createElement('tr');
        fila.dataset.id = producto.id;
        
        // Resaltar fila seleccionada
        if (productoSeleccionado === producto.id) {
            fila.classList.add('seleccionado');
        }
        
        fila.innerHTML = `
            <td>${producto.modelo}</td>
            <td>${producto.disponibles}</td>
            <td>${producto.rentados}</td>
            <td>${producto.vendidos}</td>
            <td>${producto.prestamos}</td>
            <td>${producto.demos}</td>
            <td>${producto.pruebas}</td>
            <td class="acciones-tabla">
                <button class="btn-accion btn-editar" data-id="${producto.id}">Editar</button>
                <button class="btn-accion btn-eliminar" data-id="${producto.id}">Eliminar</button>
            </td>
        `;
        
        tablaProductos.appendChild(fila);
    });
    
    // Agregar event listeners a los botones de la tabla
    document.querySelectorAll('.btn-editar').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            seleccionarProducto(parseInt(this.dataset.id));
            mostrarModalEditar();
        });
    });
    
    document.querySelectorAll('.btn-eliminar').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            seleccionarProducto(parseInt(this.dataset.id));
            eliminarProducto();
        });
    });
    
    // Seleccionar fila al hacer clic
    document.querySelectorAll('#tablaProductos tr[data-id]').forEach(fila => {
        fila.addEventListener('click', function() {
            if (this.dataset.id) {
                seleccionarProducto(parseInt(this.dataset.id));
            }
        });
    });
}

// Seleccionar producto
function seleccionarProducto(id) {
    productoSeleccionado = id;
    cargarTablaProductos();
}

// Mostrar modal para agregar producto
function mostrarModalAgregar() {
    if (!modalProducto || !modalTitulo || !formProducto) return;
    
    productoEditando = null;
    modalTitulo.textContent = 'Agregar Producto';
    formProducto.reset();
    modalProducto.style.display = 'flex';
}

// Mostrar modal para editar producto
function mostrarModalEditar() {
    if (!modalProducto || !modalTitulo) return;
    
    if (!productoSeleccionado) {
        alert('Por favor, seleccione un producto para editar');
        return;
    }
    
    productoEditando = productos.find(p => p.id === productoSeleccionado);
    
    if (!productoEditando) {
        alert('Producto no encontrado');
        return;
    }
    
    modalTitulo.textContent = 'Editar Producto';
    document.getElementById('modelo').value = productoEditando.modelo;
    document.getElementById('disponibles').value = productoEditando.disponibles;
    document.getElementById('rentados').value = productoEditando.rentados;
    document.getElementById('vendidos').value = productoEditando.vendidos;
    document.getElementById('prestamos').value = productoEditando.prestamos;
    document.getElementById('demos').value = productoEditando.demos;
    document.getElementById('pruebas').value = productoEditando.pruebas;
    
    modalProducto.style.display = 'flex';
}

// Guardar producto (agregar o editar)
function guardarProducto(e) {
    e.preventDefault();
    
    const modelo = document.getElementById('modelo').value;
    const disponibles = parseInt(document.getElementById('disponibles').value);
    const rentados = parseInt(document.getElementById('rentados').value);
    const vendidos = parseInt(document.getElementById('vendidos').value);
    const prestamos = parseInt(document.getElementById('prestamos').value);
    const demos = parseInt(document.getElementById('demos').value);
    const pruebas = parseInt(document.getElementById('pruebas').value);
    
    // Validación básica
    if (!modelo || isNaN(disponibles) || isNaN(rentados) || isNaN(vendidos) || 
        isNaN(prestamos) || isNaN(demos) || isNaN(pruebas)) {
        alert('Por favor, complete todos los campos correctamente');
        return;
    }
    
    // Validar que los valores no sean negativos
    if (disponibles < 0 || rentados < 0 || vendidos < 0 || prestamos < 0 || demos < 0 || pruebas < 0) {
        alert('Los valores no pueden ser negativos');
        return;
    }
    
    if (productoEditando) {
        // Editar producto existente
        productoEditando.modelo = modelo;
        productoEditando.disponibles = disponibles;
        productoEditando.rentados = rentados;
        productoEditando.vendidos = vendidos;
        productoEditando.prestamos = prestamos;
        productoEditando.demos = demos;
        productoEditando.pruebas = pruebas;
        
        alert('Producto actualizado correctamente');
    } else {
        // Agregar nuevo producto
        const nuevoId = productos.length > 0 ? Math.max(...productos.map(p => p.id)) + 1 : 1;
        
        productos.push({
            id: nuevoId,
            modelo,
            disponibles,
            rentados,
            vendidos,
            prestamos,
            demos,
            pruebas
        });
        
        alert('Producto agregado correctamente');
    }
    
    cerrarModal();
    cargarTablaProductos();
}

// Eliminar producto
function eliminarProducto() {
    if (!productoSeleccionado) {
        alert('Por favor, seleccione un producto para eliminar');
        return;
    }
    
    if (confirm('¿Está seguro de que desea eliminar este producto?')) {
        productos = productos.filter(p => p.id !== productoSeleccionado);
        productoSeleccionado = null;
        cargarTablaProductos();
        alert('Producto eliminado correctamente');
    }
}

// Cerrar modal
function cerrarModal() {
    if (modalProducto) {
        modalProducto.style.display = 'none';
    }
}

// Regresar a la página principal
function regresar() {
    window.location.href = 'PaginaPrincipal.html';
}

// Cerrar sesión
function cerrarSesionHandler() {
    if (confirm('¿Está seguro de que desea cerrar sesión?')) {
        alert('Sesión cerrada');
        window.location.href = 'index.html';
    }
}

// Buscar productos
function buscarProductos() {
    const termino = search.value.toLowerCase();
    const filas = document.querySelectorAll('#tablaProductos tr[data-id]');
    
    filas.forEach(fila => {
        const textoFila = fila.textContent.toLowerCase();
        if (textoFila.includes(termino)) {
            fila.style.display = '';
        } else {
            fila.style.display = 'none';
        }
    });
}

// Inicializar la aplicación cuando se carga la página
document.addEventListener('DOMContentLoaded', inicializar);