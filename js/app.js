
/* ==================================================
   ALVÉRA — Arquitectura & Interiorismo
   Interactividad, accesibilidad y validación del sitio
================================================== */


(function () {

    "use strict";


    /* ==============================================
       01. CONFIGURACIÓN GENERAL
    ============================================== */

    const pantallaMovil =
        window.matchMedia("(max-width: 960px)");


    /* ==============================================
       02. MENÚ MÓVIL
    ============================================== */

    function inicializarMenu() {

        const botonMenu =
            document.getElementById("menu-toggle");

        const menuPrincipal =
            document.getElementById("menu-principal");


        // Omitir la inicialización cuando no exista el menú.
        if (!botonMenu || !menuPrincipal) {
            return;
        }

        const enlacesMenu =
            menuPrincipal.querySelectorAll(".nav-link");


        // Consultar si el menú está abierto.
        function menuEstaAbierto() {

            return menuPrincipal.classList.contains(
                "is-open"
            );

        }


        // Sincronizar la visibilidad y los atributos de accesibilidad del menú.
        function establecerEstadoMenu(abierto) {

            menuPrincipal.classList.toggle(
                "is-open",
                abierto
            );

            botonMenu.setAttribute(
                "aria-expanded",
                String(abierto)
            );

            botonMenu.setAttribute(
                "aria-label",
                abierto
                    ? "Cerrar menú de navegación"
                    : "Abrir menú de navegación"
            );

        }


        // Cerrar el menú y gestionar el foco.
        function cerrarMenu(devolverFoco = false) {

            if (devolverFoco && pantallaMovil.matches) {

                botonMenu.focus();

            }

            establecerEstadoMenu(false);

        }


        // Abrir o cerrar mediante el botón.
        botonMenu.addEventListener("click", function () {

            if (!pantallaMovil.matches) {
                return;
            }

            if (menuEstaAbierto()) {

                cerrarMenu(true);

            } else {

                establecerEstadoMenu(true);

            }

        });


        // Cerrar al seleccionar un enlace.
        enlacesMenu.forEach(function (enlace) {

            enlace.addEventListener("click", function () {

                if (pantallaMovil.matches) {

                    const focoEnMenu =
                        menuPrincipal.contains(
                            document.activeElement
                        );

                    cerrarMenu(focoEnMenu);

                }

            });

        });


        // Cerrar el menú cuando el foco sale
        // de su área de interacción.
        document.addEventListener(
            "focusin",
            function (evento) {

                if (!pantallaMovil.matches ||
                    !menuEstaAbierto()) {
                    return;
                }

                const nuevoFoco = evento.target;

                const focoEnBoton =
                    botonMenu.contains(nuevoFoco);

                const focoEnMenu =
                    menuPrincipal.contains(nuevoFoco);

                if (!focoEnBoton && !focoEnMenu) {

                    cerrarMenu(false);

                }

            }
        );


        // Cerrar mediante la tecla Escape.
        document.addEventListener(
            "keydown",
            function (evento) {

                if (
                    evento.key === "Escape" &&
                    !evento.defaultPrevented &&
                    pantallaMovil.matches &&
                    menuEstaAbierto()
                ) {

                    evento.preventDefault();

                    cerrarMenu(true);

                }

            }
        );


        // Restablecer el estado al cambiar de pantalla.
        pantallaMovil.addEventListener(
            "change",
            function (evento) {

                const focoActual =
                    document.activeElement;

                if (evento.matches) {

                    // Cambio de escritorio a móvil.
                    const focoEnMenu =
                        menuPrincipal.contains(focoActual);

                    cerrarMenu(focoEnMenu);

                } else {

                    // Cambio de móvil a escritorio.
                    cerrarMenu(false);

                    if (
                        focoActual === botonMenu &&
                        enlacesMenu.length > 0
                    ) {

                        enlacesMenu[0].focus();

                    }

                }

            }
        );


        // Establecer el estado inicial.
        establecerEstadoMenu(false);


        // Activar el diseño interactivo únicamente
        // después de registrar todos los eventos.
        document.documentElement.classList.add(
            "js-ready"
        );
    }


    /* ==============================================
       03. NAVEGACIÓN Y PIE DE PÁGINA
    ============================================== */

    function inicializarNavegacionActiva() {

        const enlacesNavegacion =
            document.querySelectorAll(
                "#menu-principal .nav-link"
            );

        // Omitir la navegación activa si no hay enlaces.
        if (enlacesNavegacion.length === 0) {
            return;
        }

        // Sincronizar el enlace activo con la ruta y el fragmento de la URL.
        function actualizarNavegacionActiva() {

            const rutaActual =
                window.location.pathname;

            const fragmentoActual =
                window.location.hash;

            let destinoActivo = "";
            let tipoActual = "";

            // Identificar la página de proyectos.
            if (rutaActual.endsWith("/proyectos.html")) {

                destinoActivo = "proyectos.html";
                tipoActual = "page";

            } else if (
                rutaActual.endsWith("/index.html") ||
                rutaActual.endsWith("/")
            ) {

                // Identificar la sección de inicio.
                destinoActivo =
                    fragmentoActual || "#inicio";

                tipoActual = "location";

            }

            // Actualizar cada enlace.
            enlacesNavegacion.forEach(function (enlace) {

                const destinoEnlace =
                    enlace.getAttribute("href");

                const esActivo =
                    destinoActivo !== "" &&
                    destinoEnlace === destinoActivo;

                enlace.classList.toggle(
                    "active",
                    esActivo
                );

                if (esActivo) {

                    enlace.setAttribute(
                        "aria-current",
                        tipoActual
                    );

                } else {

                    enlace.removeAttribute(
                        "aria-current"
                    );

                }

            });

        }

        // Detectar cambios en el fragmento de la URL.
        window.addEventListener(
            "hashchange",
            actualizarNavegacionActiva
        );

        // Establecer la navegación activa inicial.
        actualizarNavegacionActiva();

    }


    // Inicializar el desplazamiento interno.
    function inicializarDesplazamientoInterno() {

        const encabezado =
            document.querySelector(".header");

        // Verificar la existencia del encabezado.
        if (!encabezado) {
            return;
        }

        const elementoRaiz =
            document.documentElement;

        const margenAdicional = 20;
        let framePendiente = null;

        // Actualizar la separación de los destinos internos según la altura del encabezado.
        function actualizarCompensacion() {

            const alturaEncabezado =
                Math.ceil(
                    encabezado.getBoundingClientRect().height
                );

            const compensacion =
                alturaEncabezado + margenAdicional;

            const nuevoValor = `${compensacion}px`;

            if (
                elementoRaiz.style.getPropertyValue(
                    "--desplazamiento-interno"
                ) !== nuevoValor
            ) {
                elementoRaiz.style.setProperty(
                    "--desplazamiento-interno",
                    nuevoValor
                );
            }

        }

        // Agrupar las actualizaciones de tamaño en un cuadro de animación.
        function solicitarActualizacion() {

            if (framePendiente !== null) {
                return;
            }

            if (typeof window.requestAnimationFrame !== "function") {
                actualizarCompensacion();
                return;
            }

            framePendiente = window.requestAnimationFrame(function () {

                framePendiente = null;
                actualizarCompensacion();

            });

        }

        // Establecer la compensación inicial.
        actualizarCompensacion();

        // Detectar cambios en el tamaño del encabezado.
        if (typeof ResizeObserver === "function") {

            const observadorEncabezado =
                new ResizeObserver(
                    actualizarCompensacion
                );

            observadorEncabezado.observe(encabezado);

        } else {

            // Alternativa para navegadores sin ResizeObserver.
            window.addEventListener(
                "resize",
                solicitarActualizacion
            );

        }

    }


    // Actualizar el año de derechos de autor en el pie de página.
    function inicializarFooter() {

        const elementoAnio =
            document.getElementById("footer-year");

        // Verificar la existencia del elemento.
        if (!elementoAnio) {
            return;
        }

        // Obtener el año actual.
        const anioActual =
            new Date().getFullYear();

        // Actualizar el contenido del footer.
        elementoAnio.textContent =
            String(anioActual);

    }

    /* ==============================================
       04. FILTRADO DE PROYECTOS
    ============================================== */

    // Inicializar el filtrado de proyectos.
    function inicializarFiltradoProyectos() {

        // Seleccionar el contenedor de filtros.
        const contenedorFiltros =
            document.querySelector(".proyectos-filtros");

        if (!contenedorFiltros) {
            return;
        }

        // Conservar las referencias a botones y tarjetas para reutilizarlas durante el filtrado.
        const botonesFiltro = Array.from(
            contenedorFiltros.querySelectorAll(
                ".filtro-btn[data-filter]"
            )
        );

        const tarjetasProyectos = Array.from(
            document.querySelectorAll(
                "#galeria-grid .proyecto-card[data-category]"
            )
        );

        // Seleccionar el contador.
        const contadorProyectos =
            document.getElementById(
                "proyectos-contador"
            );

        // Verificar los elementos necesarios.
        if (
            botonesFiltro.length === 0 ||
            tarjetasProyectos.length === 0 ||
            !contadorProyectos
        ) {
            return;
        }


        // Registrar la categoría actualmente seleccionada.
        let filtroActual = "todos";


        // Actualizar la visibilidad de las tarjetas.
        function actualizarVisibilidad(filtroSeleccionado) {

            let proyectosVisibles = 0;

            tarjetasProyectos.forEach(function (tarjeta) {

                const categoriaTarjeta =
                    tarjeta.dataset.category;

                const mostrarTarjeta =
                    filtroSeleccionado === "todos" ||
                    categoriaTarjeta === filtroSeleccionado;

                const debeOcultarse = !mostrarTarjeta;

                if (tarjeta.hidden !== debeOcultarse) {
                    tarjeta.hidden = debeOcultarse;
                }

                if (mostrarTarjeta) {

                    proyectosVisibles++;

                }

            });

            return proyectosVisibles;

        }


        // Sincronizar la clase activa y aria-pressed de los filtros.
        function actualizarEstadoFiltros(filtroSeleccionado) {

            botonesFiltro.forEach(function (boton) {

                const esActivo =
                    boton.dataset.filter ===
                    filtroSeleccionado;

                if (boton.classList.contains("active") !== esActivo) {
                    boton.classList.toggle("active", esActivo);
                }

                const nuevoEstado = String(esActivo);

                if (boton.getAttribute("aria-pressed") !== nuevoEstado) {
                    boton.setAttribute("aria-pressed", nuevoEstado);
                }

            });

        }


        // Actualizar el mensaje del contador.
        function actualizarContador(cantidad) {

            let mensaje;

            if (cantidad === 0) {

                mensaje =
                    "No se encontraron proyectos";

            } else if (cantidad === 1) {

                mensaje =
                    "Mostrando 1 proyecto";

            } else {

                mensaje =
                    `Mostrando ${cantidad} proyectos`;

            }

            // Evitar actualizaciones innecesarias.
            if (
                contadorProyectos.textContent.trim() !==
                mensaje
            ) {

                contadorProyectos.textContent = mensaje;

            }

        }


        // Coordinar las operaciones de filtrado.
        function aplicarFiltro(filtroSeleccionado) {

            const botonFiltroActivo =
                botonesFiltro.find(
                    function (boton) {

                        return boton.dataset.filter ===
                            filtroSeleccionado;

                    }
                );

            // Interrumpir si la categoría no existe.
            if (!botonFiltroActivo) {
                return false;
            }


            // Identificar el elemento actualmente enfocado.
            const focoActual =
                document.activeElement;


            // Detectar si el foco quedaría oculto.
            const perderiaFoco =
                tarjetasProyectos.some(
                    function (tarjeta) {

                        return filtroSeleccionado !== "todos" &&
                            tarjeta.dataset.category !== filtroSeleccionado &&
                            tarjeta.contains(focoActual);

                    }
                );


            // Transferir el foco antes de ocultar una tarjeta activa.
            if (perderiaFoco) {

                if (botonFiltroActivo.disabled) {
                    return false;
                }

                botonFiltroActivo.focus();

                // No ocultar el elemento activo si
                // la transferencia del foco ha fallado.
                if (
                    document.activeElement !==
                    botonFiltroActivo
                ) {
                    return false;
                }

            }


            // Actualizar la visibilidad.
            const proyectosVisibles =
                actualizarVisibilidad(filtroSeleccionado);

            // Sincronizar los estados.
            actualizarEstadoFiltros(filtroSeleccionado);

            actualizarContador(proyectosVisibles);

            // Registrar el nuevo filtro.
            filtroActual = filtroSeleccionado;

            return true;

        }


        // Revelar tarjetas ocultas por el filtro actual.
        function revelarProyecto(destino) {

            if (
                !tarjetasProyectos.includes(destino) ||
                !destino.hidden ||
                filtroActual === "todos" ||
                destino.dataset.category === filtroActual
            ) {

                return false;

            }

            // Restablecer el filtro utilizando
            // la misma lógica de filtrado.
            return aplicarFiltro("todos") &&
                !destino.hidden;

        }


        // Delegar los eventos en el contenedor de filtros.
        contenedorFiltros.addEventListener("click", function (evento) {

            if (!(evento.target instanceof Element)) {
                return;
            }

            const boton = evento.target.closest(
                ".filtro-btn[data-filter]"
            );

            if (
                !boton ||
                !contenedorFiltros.contains(boton) ||
                !botonesFiltro.includes(boton) ||
                boton.disabled
            ) {
                return;
            }

            aplicarFiltro(boton.dataset.filter);

        });


        // Establecer el filtro inicial.
        aplicarFiltro("todos");


        // Habilitar los botones después de inicializar.
        botonesFiltro.forEach(function (boton) {

            boton.disabled = false;

        });


        // Exponer únicamente la operación necesaria
        // para coordinar la navegación.
        return { revelarProyecto };

    }


    /* ==============================================
       05. VALIDACIÓN DE FORMULARIOS
    ============================================== */

    // Inicializar el formulario de contacto.
    function inicializarFormularioContacto() {

        // Seleccionar el formulario.
        const formulario =
            document.getElementById("form-contacto");

        // Verificar la existencia del formulario.
        if (!formulario) {
            return;
        }


        // Controlar el estado de inicialización.
        let formularioPreparado = false;


        // Controlar el estado de procesamiento.
        let procesandoEnvio = false;


        // Gestionar el intento de envío del formulario.
        formulario.addEventListener("submit", function (evento) {

            // Impedir el envío nativo: el formulario funciona en modo demostrativo.
            evento.preventDefault();


            // Verificar el estado del formulario.
            if (!formularioPreparado || procesandoEnvio) {
                return;
            }


            // Procesar el envío exclusivamente demostrativo.
            gestionarEnvioDemostrativo();

        });


        // Seleccionar los campos del formulario.
        const campos = {

            nombre:
                formulario.querySelector("#nombre"),

            email:
                formulario.querySelector("#email"),

            telefono:
                formulario.querySelector("#telefono"),

            ubicacion:
                formulario.querySelector("#ubicacion"),

            servicio:
                formulario.querySelector("#servicio"),

            presupuesto:
                formulario.querySelector("#presupuesto"),

            mensaje:
                formulario.querySelector("#mensaje"),

            confirmacion:
                formulario.querySelector("#confirmacion")

        };


        // Seleccionar los elementos auxiliares.
        const botonEnvio =
            formulario.querySelector("#form-submit");

        const feedbackFormulario =
            formulario.querySelector("#form-feedback");


        // Comprobar la existencia de los campos.
        const faltanCampos =
            Object.values(campos).some(function (campo) {

                return !campo;

            });


        // Verificar todos los elementos necesarios.
        if (
            faltanCampos ||
            !botonEnvio ||
            !feedbackFormulario
        ) {
            return;
        }


        // Mantener deshabilitado el envío.
        botonEnvio.disabled = true;


        // Conservar el contenido original del botón.
        const contenidoOriginalBoton =
            Array.from(botonEnvio.childNodes);

    
        // Obtener el mensaje de error de un campo.
        function obtenerMensajeError(campo) {

            const mensajesObligatorios = {

                nombre:
                    "Introduce tu nombre completo.",

                email:
                    "Introduce tu correo electrónico.",

                servicio:
                    "Selecciona un servicio.",

                mensaje:
                    "Describe tu proyecto.",

                confirmacion:
                    "Debes confirmar que entiendes " +
                    "que el formulario es demostrativo."

            };


            // Validar las casillas de confirmación.
            if (campo.type === "checkbox") {

                if (campo.required && !campo.checked) {

                    return mensajesObligatorios.confirmacion;

                }

                return campo.validity.valid
                    ? ""
                    : "Revisa esta opción.";

            }


            // Obtener el valor sin espacios exteriores.
            const valor = campo.value.trim();


            // Verificar los campos obligatorios.
            if (campo.required && valor === "") {

                return mensajesObligatorios[campo.id] ||
                    "Completa este campo.";

            }


            // Comprobar la longitud mínima.
            if (
                valor !== "" &&
                typeof campo.minLength === "number" &&
                campo.minLength >= 0 &&
                valor.length < campo.minLength
            ) {

                return `Introduce al menos ` +
                    `${campo.minLength} caracteres.`;

            }


            // Comprobar la longitud máxima.
            if (
                typeof campo.maxLength === "number" &&
                campo.maxLength >= 0 &&
                campo.value.length > campo.maxLength
            ) {

                return `Introduce como máximo ` +
                    `${campo.maxLength} caracteres.`;

            }


            // Comprobar el formato del correo.
            if (
                campo.type === "email" &&
                campo.validity.typeMismatch
            ) {

                return "Introduce un correo electrónico válido.";

            }


            // Comprobar otras restricciones nativas.
            if (!campo.validity.valid) {

                return "Revisa el valor de este campo.";

            }


            // No existe ningún error.
            return "";

        }


        // Validar individualmente un campo.
        function validarCampo(campo) {

            return obtenerMensajeError(campo) === "";

        }


        // Validar todos los campos del formulario.
        function validarFormulario() {

            const camposInvalidos = [];


            // Recorrer las referencias de los campos.
            Object.entries(campos).forEach(
                function ([nombreCampo, campo]) {

                    // Validar individualmente cada campo.
                    const esValido =
                        validarCampo(campo);


                    // Registrar los campos inválidos.
                    if (!esValido) {

                        camposInvalidos.push(nombreCampo);

                    }

                }
            );


            // Devolver los campos que requieren corrección.
            return camposInvalidos;

        }
        
        // Registrar los campos que ya fueron revisados.
        const camposRevisados = new Set();


        // Conservar las referencias de los mensajes.
        const mensajesError = {};


        // Crear un mensaje individual para cada campo.
        Object.entries(campos).forEach(
            function ([nombreCampo, campo]) {

                const mensaje =
                    document.createElement("p");

                mensaje.id =
                    `form-error-${nombreCampo}`;

                mensaje.className = "form-error";

                mensaje.hidden = true;


                // Colocar el mensaje de confirmación
                // después del grupo de la casilla.
                if (campo.type === "checkbox") {

                    campo.parentElement.insertAdjacentElement(
                        "afterend",
                        mensaje
                    );

                } else {

                    // Colocar el mensaje dentro del grupo.
                    campo.parentElement.appendChild(mensaje);

                }


                // Conservar la referencia del mensaje.
                mensajesError[nombreCampo] = mensaje;

            }
        );

        // Representar el estado de validación de un campo.
        function actualizarEstadoCampo(nombreCampo) {

            const campo = campos[nombreCampo];

            const mensaje = mensajesError[nombreCampo];

            const textoError = obtenerMensajeError(campo);


            // Preservar las referencias aria-describedby ajenas a la validación.
            const descripciones = new Set(
                (campo.getAttribute("aria-describedby") || "")
                    .split(/\s+/)
                    .filter(Boolean)
            );


            if (textoError !== "") {

                // Comunicar el estado inválido evitando escrituras redundantes.
                if (campo.getAttribute("aria-invalid") !== "true") {
                    campo.setAttribute("aria-invalid", "true");
                }


                // Asociar el mensaje con el campo.
                descripciones.add(mensaje.id);


                // Mostrar el mensaje de error.
                if (mensaje.textContent !== textoError) {

                    mensaje.textContent = textoError;

                }

                mensaje.hidden = false;

            } else {

                // Retirar el estado inválido.
                campo.removeAttribute("aria-invalid");


                // Retirar únicamente la referencia al mensaje de validación.
                descripciones.delete(mensaje.id);


                // Ocultar y limpiar el mensaje.
                mensaje.hidden = true;

                mensaje.textContent = "";

            }


            // Actualizar las referencias descriptivas.
            if (descripciones.size > 0) {

                campo.setAttribute(
                    "aria-describedby",
                    Array.from(descripciones).join(" ")
                );

            } else {

                campo.removeAttribute("aria-describedby");

            }

        }


        // Limpiar los estados de validación del formulario.
        function limpiarEstadosValidacion() {

            camposRevisados.clear();

            Object.entries(campos).forEach(
                function ([nombreCampo, campo]) {

                    const mensaje = mensajesError[nombreCampo];

                    campo.removeAttribute("aria-invalid");

                    const descripciones = new Set(
                        (campo.getAttribute("aria-describedby") || "")
                            .split(/\s+/)
                            .filter(Boolean)
                    );

                    // Conservar las descripciones ajenas a la validación.
                    descripciones.delete(mensaje.id);

                    if (descripciones.size > 0) {

                        campo.setAttribute(
                            "aria-describedby",
                            Array.from(descripciones).join(" ")
                        );

                    } else {

                        campo.removeAttribute("aria-describedby");

                    }

                    mensaje.hidden = true;
                    mensaje.textContent = "";

                }
            );

        }


        // Restablecer el formulario después de una simulación válida.
        function restablecerFormulario() {

            formulario.reset();

            limpiarEstadosValidacion();

            actualizarResumenValidacion();

        }


        // Actualizar la retroalimentación general
        // y el estado del botón de envío.
        function actualizarResumenValidacion() {

            // Conservar el estado de procesamiento.
            if (procesandoEnvio) {

                botonEnvio.disabled = true;

                return null;

            }


            const camposInvalidos =
                validarFormulario();


            // Sincronizar el estado del botón.
            botonEnvio.disabled =
                procesandoEnvio ||
                camposInvalidos.length > 0;


            // Considerar únicamente los errores
            // de los campos que ya fueron revisados.
            const erroresVisibles =
                camposInvalidos.filter(
                    function (nombreCampo) {

                        return camposRevisados.has(nombreCampo);

                    }
                );


            let mensajeResumen = "";


            if (erroresVisibles.length === 1) {

                mensajeResumen =
                    "Revisa el campo indicado.";

            } else if (erroresVisibles.length > 1) {

                mensajeResumen =
                    `Revisa los ${erroresVisibles.length} ` +
                    `campos indicados.`;

            } else if (camposInvalidos.length === 0) {

                mensajeResumen =
                    "Todos los campos son válidos. " +
                    "Puedes simular el envío.";

            }


            // Actualizar los estados visuales.
            feedbackFormulario.classList.toggle(
                "is-error",
                erroresVisibles.length > 0
            );

            feedbackFormulario.classList.toggle(
                "is-success",
                camposInvalidos.length === 0
            );


            // Evitar anuncios y escrituras redundantes.
            if (
                feedbackFormulario.textContent !==
                mensajeResumen
            ) {

                feedbackFormulario.textContent =
                    mensajeResumen;

            }


            // Devolver los campos que requieren corrección.
            return camposInvalidos;

        }


        // Revisar un campo y actualizar sus resultados.
        function revisarCampo(nombreCampo) {

            // Evitar revisiones durante el procesamiento.
            if (procesandoEnvio) {
                return;
            }


            camposRevisados.add(nombreCampo);

            actualizarEstadoCampo(nombreCampo);

            actualizarResumenValidacion();

        }

        // Validar el formulario y ejecutar únicamente la simulación de envío.
        function gestionarEnvioDemostrativo() {

            // Evitar procesamientos duplicados.
            if (procesandoEnvio) {
                return;
            }


            // Revisar todos los campos del formulario.
            Object.keys(campos).forEach(
                function (nombreCampo) {

                    camposRevisados.add(nombreCampo);

                    actualizarEstadoCampo(nombreCampo);

                }
            );


            // Comprobar nuevamente la validez general.
            const camposInvalidos =
                actualizarResumenValidacion();


            // Detener el procesamiento si existen errores.
            if (camposInvalidos.length > 0) {

                const primerCampoInvalido =
                    campos[camposInvalidos[0]];

                primerCampoInvalido.focus();

                return;

            }

            // Iniciar la simulación de procesamiento.
            iniciarProcesamiento();

        }


        // Iniciar la simulación de procesamiento.
        function iniciarProcesamiento() {

            // Guardar el estado disabled original para restaurarlo al finalizar.
            const estadosOriginalesCampos =
                Object.values(campos).map(
                    function (campo) {

                        return {
                            campo: campo,
                            deshabilitado: campo.disabled
                        };

                    }
                );


            // Activar el estado de procesamiento.
            procesandoEnvio = true;


            // Bloquear temporalmente el botón.
            botonEnvio.disabled = true;


            // Actualizar el contenido del botón.
            botonEnvio.textContent =
                "Procesando solicitud...";


            // Bloquear temporalmente los campos.
            estadosOriginalesCampos.forEach(
                function (estado) {

                    estado.campo.disabled = true;

                }
            );


            // Retirar los estados visuales anteriores.
            feedbackFormulario.classList.remove(
                "is-error",
                "is-success"
            );


            // Comunicar el estado de procesamiento.
            feedbackFormulario.textContent =
                "Simulando el procesamiento de tu solicitud.";


            // Programar el cierre de la simulación.
            setTimeout(function () {

                finalizarProcesamiento(
                    estadosOriginalesCampos
                );

            }, 1500);

        }

        // Finalizar el procesamiento temporal.
        function finalizarProcesamiento(
            estadosOriginalesCampos
        ) {

            // Restaurar el estado original de los campos.
            estadosOriginalesCampos.forEach(
                function (estado) {

                    estado.campo.disabled =
                        estado.deshabilitado;

                }
            );


            // Restaurar el contenido original del botón.
            botonEnvio.replaceChildren(
                ...contenidoOriginalBoton
            );


            // Desactivar el estado de procesamiento.
            procesandoEnvio = false;


            // Actualizar los estados individuales.
            Object.keys(campos).forEach(
                function (nombreCampo) {

                    actualizarEstadoCampo(nombreCampo);

                }
            );


            // Comprobar nuevamente la validez general.
            const camposInvalidos =
                actualizarResumenValidacion();


            // No restablecer ni confirmar si existen errores.
            if (camposInvalidos.length > 0) {

                return;

            }

            // Restablecer únicamente después de una simulación válida.
            restablecerFormulario();

            feedbackFormulario.classList.remove("is-error");
            feedbackFormulario.classList.add("is-success");

            feedbackFormulario.textContent =
                "Simulación completada correctamente. " +
                "No se ha realizado ningún envío real.";

        }


        // Registrar los eventos de validación.
        Object.entries(campos).forEach(
            function ([nombreCampo, campo]) {

                // Validar cuando el campo pierde el foco.
                campo.addEventListener("blur", function () {

                    revisarCampo(nombreCampo);

                });


                // Actualizar la validación durante la escritura.
                campo.addEventListener("input", function () {

                    // Ignorar eventos durante el procesamiento.
                    if (procesandoEnvio) {
                        return;
                    }

                    if (camposRevisados.has(nombreCampo)) {

                        revisarCampo(nombreCampo);

                    } else {

                        actualizarResumenValidacion();

                    }

                });


                // Validar inmediatamente los selectores
                // y la casilla de confirmación.
                if (
                    campo.tagName === "SELECT" ||
                    campo.type === "checkbox"
                ) {

                    campo.addEventListener("change", function () {

                        revisarCampo(nombreCampo);

                    });

                }

            }
        );


        // Comprobar el estado inicial del formulario.
        actualizarResumenValidacion();


        // Confirmar que la inicialización está completa.
        formularioPreparado = true;

    }
    

    /* ==============================================
       06. SIMULACIÓN DE ENVÍO
    ============================================== */

    // Procesamiento demostrativo del formulario.


    /* ==============================================
       07. INTERACTIVIDAD Y ACCESIBILIDAD
    ============================================== */

    // Gestionar el foco de los destinos de navegación.
    function inicializarFocoNavegacion(controlFiltros) {

        const contenidoPrincipal =
            document.getElementById(
                "contenido-principal"
            );

        // Verificar la existencia del contenido.
        if (!contenidoPrincipal) {
            return;
        }


        // Localizar y validar estructuralmente un destino.
        function obtenerDestino(fragmento) {

            if (!fragmento || !fragmento.startsWith("#")) {
                return null;
            }

            let identificador;

            try {

                identificador = decodeURIComponent(
                    fragmento.slice(1)
                );

            } catch {

                return null;

            }

            if (identificador === "") {
                return null;
            }

            const destino =
                document.getElementById(
                    identificador
                );

            // Validar el destino antes de gestionar
            // su visibilidad.
            if (
                !destino ||
                !contenidoPrincipal.contains(destino) ||
                destino.getAttribute("tabindex") !== "-1"
            ) {

                return null;

            }

            return destino;

        }


        // Revelar el proyecto cuando corresponda
        // y gestionar el foco.
        function enfocarDestino(
            fragmento,
            desdeEnlace = false
        ) {

            const destino =
                obtenerDestino(fragmento);


            // Rechazar destinos inválidos, inertes
            // o situados dentro de un área oculta.
            if (
                !destino ||
                destino.closest("[inert]") ||
                destino.parentElement?.closest("[hidden]")
            ) {

                return;

            }

            // Registrar si el filtro revela el proyecto.
            let revelado = false;

            // Coordinar la navegación con los filtros.
            if (destino.hidden && controlFiltros) {

                revelado =
                    controlFiltros.revelarProyecto(destino);

            }


            // Comprobar las condiciones de visibilidad
            // después de la posible actualización.
            if (
                destino.closest("[hidden], [inert]") ||
                destino.getClientRects().length === 0 ||
                getComputedStyle(destino).visibility !== "visible"
            ) {

                return;

            }


            // Evitar asignaciones redundantes del foco.
            if (document.activeElement !== destino) {

                destino.focus({
                    preventScroll: true
                });

            }

            // Si el navegador ya intentó navegar hacia
            // un destino oculto, compensar el desplazamiento.
            if (revelado && !desdeEnlace) {

                destino.scrollIntoView({
                    block: "start"
                });

            }

        }


        // Detectar la activación de enlaces internos.
        document.addEventListener(
            "click",
            function (evento) {

                // Conservar las interacciones especiales.
                if (
                    evento.defaultPrevented ||
                    evento.button !== 0 ||
                    evento.ctrlKey ||
                    evento.metaKey ||
                    evento.shiftKey ||
                    evento.altKey
                ) {

                    return;

                }

                if (!(evento.target instanceof Element)) {
                    return;
                }

                const enlace =
                    evento.target.closest(
                        'a[href^="#"]'
                    );

                if (
                    !enlace ||
                    enlace.hasAttribute("download") ||
                    (
                        enlace.target &&
                        enlace.target.toLowerCase() !== "_self"
                    )
                ) {

                    return;

                }

                // Permitir que el navegador realice
                // el desplazamiento nativo del enlace.
                enfocarDestino(
                    enlace.getAttribute("href"),
                    true
                );

            }
        );


        // Gestionar cambios del fragmento.
        window.addEventListener(
            "hashchange",
            function () {

                enfocarDestino(
                    window.location.hash
                );

            }
        );


        // Gestionar el fragmento durante
        // la carga inicial del documento.
        enfocarDestino(
            window.location.hash
        );

    }


    /* ==============================================
       08. INICIALIZACIÓN GENERAL
    ============================================== */

    function inicializarAlvera() {

        // Inicialización del menú móvil.
        inicializarMenu();

        // Inicialización de la navegación activa.
        inicializarNavegacionActiva();

        // Inicialización del desplazamiento interno.
        inicializarDesplazamientoInterno();

        // Inicialización del footer.
        inicializarFooter();

        // Inicializar y recuperar el controlador de filtros.
        const controlFiltros =
            inicializarFiltradoProyectos();

        // Inicialización del formulario de contacto.
        inicializarFormularioContacto();

        // Inicializar la navegación con acceso
        // al controlador de filtros.
        inicializarFocoNavegacion(controlFiltros);

    }

    // Ejecutar la inicialización de los componentes del sitio.
    inicializarAlvera();

})();
