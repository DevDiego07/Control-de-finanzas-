const formulario = document.getElementById("formulario-movimiento");
const descripcionInfo = document.getElementById("descripcion");
const montoInfo = document.getElementById("monto");
const tipoInfo = document.getElementById("tipo");
const fechaInfo = document.getElementById("fecha");
const listaMovimientos = document.getElementById("lista-movimientos")
const ingresosInfo = document.getElementById("ingresos");
const gastosInfo = document.getElementById("gastos");
const balanceInfo = document.getElementById("balance");
const filtroTipo = document.getElementById("filtro-tipo");

const datosGuardados = localStorage.getItem("mis_movimientos");
const movimientos = datosGuardados ? JSON.parse(datosGuardados) : [];
let indiceEdicion = null;


renderizarMovimientos();
actualizarResumen();


function renderizarMovimientos(lista){
    listaMovimientos.innerHTML = "";

        movimientos.forEach((movimiento, indice) => {
        const fila = document.createElement("tr");
        const celdaFecha = document.createElement("td");
        const celdaDescripcion = document.createElement("td");
        const celdaTipo = document.createElement("td");
        const celdaMonto = document.createElement("td");

        const celdaAcciones = document.createElement("td");
        const botonEditar = document.createElement("button");
        const botonEliminar = document.createElement("button");

        botonEditar.type = "button";
        botonEliminar.type = "button";

        botonEditar.textContent = "Editar";
        botonEliminar.textContent = "Eliminar";

        botonEditar.onclick = function (){
            prepararEdicion(indice);
        };

        botonEliminar.onclick = function () {
            eliminarMovimiento(indice);
        };

        celdaAcciones.appendChild(botonEditar);
        celdaAcciones.appendChild(botonEliminar);

        celdaFecha.textContent = movimiento.fecha;
        celdaDescripcion.textContent = movimiento.descripcion;
        celdaTipo.textContent = movimiento.tipo;
        celdaMonto.textContent = formatearMoneda(movimiento.monto); 

        fila.appendChild(celdaFecha);
        fila.appendChild(celdaDescripcion);
        fila.appendChild(celdaTipo);
        fila.appendChild(celdaMonto);
        fila.appendChild(celdaAcciones);

        listaMovimientos.appendChild(fila);
    });
}

function guardarMovimientos(){
    localStorage.setItem("mis_movimientos", JSON.stringify(movimientos));
};


function prepararEdicion(indice){
    indiceEdicion = indice;

    const movimientoAEditar = movimientos[indice];

    descripcionInfo.value = movimientoAEditar.descripcion;
    montoInfo.value = movimientoAEditar.monto;
    tipoInfo.value = movimientoAEditar.tipo;
    fechaInfo.value = movimientoAEditar.fecha;

    const botonFormulario = formulario.querySelector("button[type='submit']");
    botonFormulario.textContent = "Actualizar movimiento"; 
};

function eliminarMovimiento(indice){
    const respuesta = confirm("Seguro que deceas eliminar este movimiento?");
    if(!respuesta){
        return;
    }

    movimientos.splice(indice, 1);

    guardarMovimientos();
    renderizarMovimientos();
    actualizarResumen();
};

function formatearMoneda(valor){
    return "RD$" + valor.toLocaleString("de-DE");
}

function actualizarResumen(){
    let totalIngreso = 0;
    let totalGasto = 0;

    for (const movimiento of movimientos){

        if(movimiento.tipo === "ingreso"){
            totalIngreso += movimiento.monto;
        }else if(movimiento.tipo === "gasto"){
            totalGasto += movimiento.monto;
        }
    };

    const balance = totalIngreso - totalGasto;

    ingresosInfo.textContent = formatearMoneda(totalIngreso);
    gastosInfo.textContent = formatearMoneda(totalGasto);
    balanceInfo.textContent = formatearMoneda(balance);
};

formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();

    const descripcion = descripcionInfo.value;
    const monto = montoInfo.value;
    const tipo = tipoInfo.value;
    const fecha = fechaInfo.value;

    const movimientoModificado = {
        descripcion,
        monto: Number(monto),
        tipo,
        fecha
    };


    if(indiceEdicion === null){
        movimientos.push(movimientoModificado);
    }else{
        movimientos[indiceEdicion] = movimientoModificado;

        indiceEdicion = null;

        const botonFormulario = formulario.querySelector("button[type='submit']");
        botonFormulario.textContent = "Agregar movimiento";
    }

    guardarMovimientos();
    renderizarMovimientos();
    actualizarResumen();

    formulario.reset();
});


filtroTipo.addEventListener("change", function(){
    const tipoSeleccionado = filtroTipo.value;

    if(tipoSeleccionado === "todos"){
        renderizarMovimientos(movimientos);
    }else{
        const listaFiltrada = movimientos.filter(
            movimiento => movimiento.tipo === tipoSeleccionado
        );
        renderizarMovimientos(listaFiltrada);
    }
});