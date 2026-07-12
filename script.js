document.addEventListener("DOMContentLoaded", function() {
    
    // CAPTURA DE PANTALLAS PRINCIPALES DEL FLUJO (SPA)
    const loginScreen = document.getElementById("login-screen");
    const customerScreen = document.getElementById("customer-screen");
    const adminScreen = document.getElementById("admin-screen");
    
    // ELEMENTOS DEL FORMULARIO DE ACCESO
    const loginForm = document.getElementById("login-form");
    const usernameInput = document.getElementById("username");
    const passwordInput = document.getElementById("password");
    const errorMessage = document.getElementById("error-message");
    const togglePasswordBtn = document.getElementById("toggle-password");
    const btnLogoutActions = document.querySelectorAll(".btn-logout-action");

    // SUB-VISTAS DE LA CONSOLA ADMINISTRATIVA
    const adminMainView = document.getElementById("admin-main-view");
    const adminDetailView = document.getElementById("admin-detail-view");
    const adminAlmacenView = document.getElementById("admin-almacen-view");

    // ==========================================
    // INTERACTIVIDAD GESTIÓN LOGIN POR ROLES
    // ==========================================
    
    // Control de visibilidad de contraseña (Ojo)
    if (togglePasswordBtn && passwordInput) {
        togglePasswordBtn.addEventListener("click", function() {
            const isPassword = passwordInput.getAttribute("type") === "password";
            passwordInput.setAttribute("type", isPassword ? "text" : "password");
            const icon = this.querySelector("i");
            if (icon) {
                icon.className = isPassword ? "fa-solid fa-eye-slash" : "fa-regular fa-eye";
            }
        });
    }

    // Enrutador de sesión 
    if (loginForm) {
        loginForm.addEventListener("submit", function(e) {
            e.preventDefault();
            const user = usernameInput.value.trim().toLowerCase();
            const pass = passwordInput.value;

// ROL 1: CLIENTE
if (user === "user" && pass === "1212") {
    if (errorMessage) errorMessage.style.display = "none";
    switchScreenAnimation("Cliente", () => {
        if (loginScreen) loginScreen.style.display = "none";
        if (customerScreen) customerScreen.style.display = "flex";
        
        // --- AQUÍ OBLIGAMOS A MOSTRAR INICIO VISUALMENTE ---
        // 1. Ocultamos todos los paneles y solo mostramos el de inicio
        document.querySelectorAll(".tab-pane, .content-pane").forEach(pane => {
            pane.style.display = "none";
        });
        const inicioPane = document.getElementById("inicio-pane");
        if (inicioPane) inicioPane.style.display = "block";

        // 2. Quitamos el color verde de todos los botones y se lo ponemos SOLO a Inicio
        document.querySelectorAll(".menu-item").forEach(i => i.classList.remove("active"));
        
        // Buscamos el botón de inicio por su data-target para iluminarlo
        const btnInicio = document.querySelector('.menu-item[data-target="inicio-pane"]');
        if (btnInicio) btnInicio.classList.add("active");
        
    
        setTimeout(() => {
            const qrContainer = document.getElementById("qrcode");
            if (qrContainer && qrContainer.innerHTML.trim() === "") {
                new QRCode(qrContainer, {
                    text: "FALABELLA_MALL_PLAZA_TRUJILLO|ORDER:PED-000125|TOKEN:FX-731-90",
                    width: 160,
                    height: 160,
                    colorDark: "#1f232b",
                    colorLight: "#ffffff",
                    correctLevel: QRCode.CorrectLevel.H
                });
            }
        }, 100);
    });
}
            // ROL 2: ADMINISTRADOR
            else if (user === "admin" && pass === "1234") {
                if (errorMessage) errorMessage.style.display = "none";
                switchScreenAnimation("Administrador", () => {
                    if (loginScreen) loginScreen.style.display = "none";
                    if (adminScreen) adminScreen.style.display = "flex";
                    if (adminDetailView) adminDetailView.style.display = "none";
                    if (adminMainView) adminMainView.style.display = "block";
                    
                    // Ejecutar de forma segura si la función existe
                    if (typeof EstablecerFechaActual === "function") {
                        EstablecerFechaActual();
                    } else {
                        console.warn("EstablecerFechaActual no está definida aún.");
                    }
                });
            } 
            else {
                if (errorMessage) errorMessage.style.display = "flex";
                if (passwordInput) passwordInput.value = "";
            }
        });
    }

    // FUNCIÓN DE ANIMACIÓN BLINDADA 
    function switchScreenAnimation(roleText, callback) {
        // Busca el botón dentro del formulario, o por su clase tradicional
        const loginBtn = loginForm.querySelector("button[type='submit']") || document.querySelector(".btn-login");
        
        if (loginBtn) {
            loginBtn.textContent = `Accediendo como ${roleText}...`;
            loginBtn.style.opacity = "0.7";
        }
        
        // Ejecuta el cambio de pantalla pase lo que pase con el diseño del botón
        setTimeout(() => { 
            callback(); 
        }, 600);
    }

    // GESTIÓN DE LOGOUT
    btnLogoutActions.forEach(btn => {
        btn.addEventListener("click", function() {
            if (customerScreen) customerScreen.style.display = "none";
            if (adminScreen) adminScreen.style.display = "none";
            if (loginScreen) loginScreen.style.display = "flex";
            
            if (usernameInput) usernameInput.value = "";
            if (passwordInput) passwordInput.value = "";
            
            const loginBtn = loginForm.querySelector("button[type='submit']") || document.querySelector(".btn-login");
            if (loginBtn) {
                loginBtn.textContent = "Iniciar sesión";
                loginBtn.style.opacity = "1";
            }
        });
    });

    // ==========================================
    // 2. NAVEGACIÓN DE PANELES (VISTA CLIENTE)
    // ==========================================
    const menuItemsCustomer = document.querySelectorAll("#customer-screen .menu-item");
    const contentPanesCustomer = document.querySelectorAll("#customer-screen .content-pane");
    let mapInitialized = false;

    menuItemsCustomer.forEach(item => {
        item.addEventListener("click", function(e) {
            e.preventDefault();
            menuItemsCustomer.forEach(i => i.classList.remove("active"));
            this.classList.add("active");
            
            contentPanesCustomer.forEach(pane => pane.classList.remove("active"));
            const targetPane = document.getElementById(this.getAttribute("data-target"));
            if (targetPane) targetPane.classList.add("active");

            if (this.getAttribute("data-target") === "direcciones-pane" && !mapInitialized) {
                cargarMapaTrujillo();
                mapInitialized = true;
            }
        });
    });


    // ==========================================
    // INTERACTIVIDAD DETALLE DE PEDIDOS (ADMIN)
    // ==========================================
    const dynamicOrderTriggers = document.querySelectorAll(".dynamic-order-trigger");

    dynamicOrderTriggers.forEach(trigger => {
        trigger.addEventListener("click", function() {
            const orderId = this.getAttribute("data-order");
            const clientName = this.getAttribute("data-client");
            const clientDni = this.getAttribute("data-dni");
            const clientPhone = this.getAttribute("data-phone");
            const productTitle = this.getAttribute("data-prod");
            const productPrice = this.getAttribute("data-price");

            // 1. Inyectar datos en la pantalla visible del Administrador
            document.getElementById("lbl-detail-order-id").textContent = orderId;
            document.getElementById("lbl-detail-client-name").textContent = clientName;
            document.getElementById("lbl-detail-client-dni").textContent = clientDni;
            document.getElementById("lbl-detail-client-phone").textContent = clientPhone;
            document.getElementById("lbl-detail-product-title").textContent = productTitle;
            document.getElementById("lbl-detail-product-price").textContent = productPrice;
            document.getElementById("lbl-detail-total-price").textContent = productPrice;

            // 2. Inyectar los datos de manera sincronizada en el TICKET de impresión oculto
            document.getElementById("ticket-order-id").textContent = orderId;
            document.getElementById("ticket-client-name").textContent = clientName;
            document.getElementById("ticket-client-dni").textContent = clientDni;
            document.getElementById("ticket-product-title").textContent = productTitle;
            document.getElementById("ticket-product-price").textContent = productPrice;
            document.getElementById("ticket-subtotal").textContent = productPrice;
            document.getElementById("ticket-total").textContent = productPrice;

            // Control de estados visuales
            const topBadge = document.getElementById("detail-top-badge");
            if(orderId === "#PED-000124") {
                topBadge.textContent = "En preparación";
                topBadge.className = "status-badge bg-orange-light";
                btnActionDeliverOrder.style.display = "none";
                ajustarTimelinePasosAdmin("preparacion");
            } else if(orderId === "#PED-000123") {
                topBadge.textContent = "Entregado";
                topBadge.className = "status-badge bg-blue-light";
                btnActionDeliverOrder.style.display = "none";
                ajustarTimelinePasosAdmin("entregado");
            } else {
                topBadge.textContent = "Listo para recoger";
                topBadge.className = "status-badge bg-green-light";
                btnActionDeliverOrder.style.display = "block";
                ajustarTimelinePasosAdmin("listo");
            }

            adminMainView.style.display = "none";
            adminDetailView.style.display = "block";
        });
    });

    btnBackToDashboard.addEventListener("click", function() {
        adminDetailView.style.display = "none";
        adminMainView.style.display = "block";
        adminAlmacenView.style.display = "none";
    });
    const btnMenuAlmacen = document.getElementById("menu-admin-almacen"); 

    if (btnMenuAlmacen) {
        btnMenuAlmacen.addEventListener("click", function(e) {
            e.preventDefault();
            
            // 1. Quitamos la clase 'active' de todos los botones del menú
            document.querySelectorAll("#admin-screen .menu-item").forEach(item => {
                item.classList.remove("active");
            });
            
            // 2. Activamos este botón
            this.classList.add("active");
            
            // 3. Ocultamos la lista de pedidos y la factura, y MOSTRAMOS almacén
            if (typeof adminMainView !== 'undefined') adminMainView.style.display = "none";
            if (typeof adminDetailView !== 'undefined') adminDetailView.style.display = "none";
            
            adminAlmacenView.style.display = "block"; // Aquí se muestra el LPN y producto encontrado
        });
    }

    btnActionDeliverOrder.addEventListener("click", function() {
        alert("¡Operación completada con éxito!\nEl pedido ha sido marcado como 'Entregado' en el sistema omnicanal de Falabella.");
        document.getElementById("detail-top-badge").textContent = "Entregado";
        document.getElementById("detail-top-badge").className = "status-badge bg-blue-light";
        this.style.display = "none";
        ajustarTimelinePasosAdmin("entregado");
    });

    // Evento del botón de impresión: Activa la orden nativa del navegador
    btnPrintReceiptAction.addEventListener("click", function() {
        window.print();
    });

    function ajustarTimelinePasosAdmin(estadoActual) {
        const stepCurrent = document.getElementById("timeline-current-admin-step");
        const stepFuture = document.getElementById("timeline-future-admin-step");

        if(estadoActual === "entregado") {
            stepCurrent.className = "step-line complete";
            stepFuture.className = "step-line current";
            stepFuture.querySelector("p").textContent = "Entregado hoy por el operador";
        } else if(estadoActual === "preparacion") {
            stepCurrent.className = "step-line future";
            stepFuture.className = "step-line future";
        } else {
            stepCurrent.className = "step-line current";
            stepFuture.className = "step-line future";
            stepFuture.querySelector("p").textContent = "Pendiente de firma física";
        }
    }

    function EstablecerFechaActual() {
        const opciones = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        const hoy  = new Date();
        document.getElementById("current-date-text").textContent = "Control logístico: " + hoy.toLocaleDateString("es-ES", opciones);
    }


    // ==========================================
    // QR & MAPAS TRUJILLO
    // ==========================================
    let qrGenerated = false;
    function inicializarModuloQR() {
        if (qrGenerated) return; 
        new QRCode(document.getElementById("qrcode"), {
            text: "FALABELLA_MALL_PLAZA_TRUJILLO|ORDER:PED-000125|TOKEN:FX-731-90",
            width: 160,
            height: 160,
            colorDark: "#1f232b",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.H
        });
        qrGenerated = true;
    }

    function cargarMapaTrujillo() {
        const lat = -8.0965;
        const lng = -79.0522;
        const map = L.map('map').setView([lat, lng], 16);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors'
        }).addTo(map);

        const marker = L.marker([lat, lng]).addTo(map);
        marker.bindPopup(`
            <div style="font-family: 'Inter', sans-serif; font-size:12px;">
                <strong style="color: #61a60e;">Falabella Mall Plaza</strong><br>
                Av. Mansiche s/n<br>
                Trujillo, La Libertad
            </div>
        `).openPopup();
    }
});
document.querySelectorAll(".menu-item").forEach(item => {
    item.addEventListener("click", function(e) {
        e.preventDefault();

        // 1. Cambiar la clase activa visualmente en el menú
        document.querySelectorAll(".menu-item").forEach(i => i.classList.remove("active"));
        this.classList.add("active");

        // 2. Obtener el ID del panel de destino usando data-pane
        const targetPaneId = this.getAttribute("data-pane");

        // 3. Ocultar todos los paneles del cliente
        document.querySelectorAll(".tab-pane").forEach(pane => {
            pane.classList.remove("active");
            pane.style.display = "none"; 
        });
// =========================================================
// ENRUTADOR MAESTRO UNIFICADO (ADMINISTRADOR Y CLIENTE)
// =========================================================
document.querySelectorAll(".menu-item").forEach(item => {
    item.addEventListener("click", function(e) {
        e.preventDefault();

        // 1. Cambiar la clase activa visualmente en los botones del menú lateral
        // Buscamos dentro de su propio menú para no cruzar estilos
        const parentMenu = this.closest(".menu");
        if (parentMenu) {
            parentMenu.querySelectorAll(".menu-item").forEach(i => i.classList.remove("active"));
        }
        this.classList.add("active");

        // 2. Obtener el ID de la pantalla a la que queremos ir
        const targetPaneId = this.getAttribute("data-target") || this.getAttribute("data-pane");
        if (!targetPaneId) return;

        // 3. LISTA MAESTRA DE TODAS LAS PANTALLAS (ADMIN + CLIENTE)
const todasLasPantallas = [
            // --- PANTALLAS DEL CLIENTE (Sacadas de tu HTML) ---
            "inicio-pane",        // El Inicio del cliente ("Hola, Aaron")
            "datos-pane",         //Datos de Aaronsiñi
            "pedidos-pane",       // El detalle del pedido activo e historial
            "cuenta-pane",        // Mis Datos Personales
            "direcciones-pane",   // Puntos de Retiro Seleccionados (Mapa)
            "soporte-pane",       // Soporte Técnico Falabella (Chat del cliente)
            
            // --- PANTALLAS DEL ADMINISTRADOR (Sacadas de tu HTML) ---
            "admin-main-view",    // Resumen de hoy (Dashboard Admin)
            "admin-orders-view",  // Control de Pedidos Totales (Los 23 pedidos)
            "admin-detail-view",  // Validación y Despacho (Detalle de Aarón / Escáner QR)
            "admin-almacen-view", // Ubicación en Almacén (Módulo Logístico)
            "admin-soporte-pane"  // Centro de Soporte Técnico (Chat del Admin)
        ];

        // 4. APAGAR Y OCULTAR ABSOLUTAMENTE TODO
        todasLasPantallas.forEach(id => {
            const panel = document.getElementById(id);
            if (panel) {
                panel.classList.remove("active");
                panel.style.display = "none"; // Desaparece por completo de la pantalla
            }
        });

        // 5. MOSTRAR ÚNICAMENTE LA PANTALLA QUE COMPONE EL CLIC
        const targetPane = document.getElementById(targetPaneId);
        if (targetPane) {
            targetPane.classList.add("active");
            targetPane.style.display = "block"; // Se muestra limpio y arriba de todo
        }
    });
});
    });
});
// =========================================================
// Clientes generados
// =========================================================
document.addEventListener("DOMContentLoaded", function() {
    // 1. Tus 3 pedidos base del inicio
    const baseRecientes = [
        { id: "PED-000125", cliente: "Aaron Gordiñi Alva", producto: "Laptop Lenovo IdeaPad Slim", tienda: "Mall Plaza Trujillo", estado: "Listo para recoger", clase: "status-ready" },
        { id: "PED-000124", cliente: "María López Venegas", producto: "Smart TV Samsung 55'' UHD", tienda: "Jockey Plaza Lima", estado: "En preparación", clase: "status-transit" },
        { id: "PED-000123", cliente: "Juan Pérez García", producto: "Audífonos JBL Tune Wireless", tienda: "Mall Plaza Trujillo", estado: "Entregado", clase: "status-delivered" }
    ];

    // 2. Los 20 pedidos adicionales que me pediste generar
    const nuevosGenerados = [
        { id: "PED-000126", cliente: "Carlos Mendoza", producto: "Smart TV Samsung 55' UHD", tienda: "Jockey Plaza Lima", estado: "En Tránsito", clase: "status-transit" },
        { id: "PED-000127", cliente: "María Fe Cárdenas", producto: "Zapatillas Nike Air Max", tienda: "Mall Plaza Trujillo", estado: "Listo para Retiro", clase: "status-ready" },
        { id: "PED-000128", cliente: "Juan Pablo Duarte", producto: "Freidora de Aire Oster 4L", tienda: "Open Plaza Piura", estado: "Entregado", clase: "status-delivered" },
        { id: "PED-000129", cliente: "Ana Lucía Torres", producto: "iPhone 15 Pro Max 256GB", tienda: "Mall Aventura Arequipa", estado: "Listo para Retiro", clase: "status-ready" },
        { id: "PED-000130", cliente: "Diego Alejandro Ruiz", producto: "Consola PlayStation 5 Slim", tienda: "Megaplaza Lima", estado: "En Almacén", clase: "status-warehouse" },
        { id: "PED-000131", cliente: "Sofía Villanueva", producto: "Audífonos Sony WH-1000XM4", tienda: "Mall Plaza Trujillo", estado: "Listo para Retiro", clase: "status-ready" },
        { id: "PED-000132", cliente: "Luis Fernando Polo", producto: "Bicicleta Mountain Bike Oxford", tienda: "Real Plaza Chiclayo", estado: "En Tránsito", clase: "status-transit" },
        { id: "PED-000133", cliente: "Valentina Espinoza", producto: "Perfume Carolina Herrera 212", tienda: "San Isidro Lima", estado: "Entregado", clase: "status-delivered" },
        { id: "PED-000134", cliente: "Mateo Sebastián Ríos", producto: "Monitor Gamer Asus 27'", tienda: "Mall Plaza Trujillo", estado: "Listo para Retiro", clase: "status-ready" },
        { id: "PED-000135", cliente: "Camila De la Cruz", producto: "Casaca Impermeable Columbia", tienda: "Real Plaza Cusco", estado: "En Almacén", clase: "status-warehouse" },
        { id: "PED-000136", cliente: "Renzo Paolo Guerrero", producto: "Reloj Garmin Forerunner 55", tienda: "Mall Plaza Trujillo", estado: "Listo para Retiro", clase: "status-ready" },
        { id: "PED-000137", cliente: "Luciana Belén Flores", producto: "Set de Ollas Tramontina 9 pzs", tienda: "Open Plaza Angamos", estado: "Entregado", clase: "status-delivered" },
        { id: "PED-000138", cliente: "Gabriel Omar Benítez", producto: "Teclado Mecánico Logitech G Pro", tienda: "Mall Plaza Trujillo", estado: "En Tránsito", clase: "status-transit" },
        { id: "PED-000139", cliente: "Flavia Antonella Ramos", producto: "Skincare Serum Effaclar Laroche", tienda: "Jockey Plaza Lima", estado: "Listo para Retiro", clase: "status-ready" },
        { id: "PED-000140", cliente: "Joaquín Ignacio Silva", producto: "Taladro Percutor Dewalt 20V", tienda: "Mall Aventura Chiclayo", estado: "En Almacén", clase: "status-warehouse" },
        { id: "PED-000141", cliente: "Daniela Paz Soldán", producto: "Cafetera Expreso Delonghi", tienda: "Mall Plaza Trujillo", estado: "Listo para Retiro", clase: "status-ready" },
        { id: "PED-000142", cliente: "Gonzalo André Castro", producto: "Silla Gamer Ergonómica Cougar", tienda: "Real Plaza Huancayo", estado: "En Tránsito", clase: "status-transit" },
        { id: "PED-000143", cliente: "Ximena Alejandra Vega", producto: "Tablet iPad Air 64GB", tienda: "Mall Plaza Trujillo", estado: "Entregado", clase: "status-delivered" },
        { id: "PED-000144", cliente: "Sandro Martin Alva", producto: "Parlante Inteligente Alexa Echo", tienda: "Plaza San Miguel", estado: "Listo para Retiro", clase: "status-ready" },
        { id: "PED-000145", cliente: "Milagros del Rosario", producto: "Microondas LG Smart Inverter", tienda: "Mall Plaza Trujillo", estado: "Listo para Retiro", clase: "status-ready" }
    ];

    // Juntamos ambos arreglos en una sola lista máster de 23 elementos
    const todoElUniversoPedidos = [...baseRecientes, ...nuevosGenerados];

    // Buscamos la tabla general por su ID
    const tbodyGeneral = document.getElementById("tabla-pedidos-generales");
    
    if (tbodyGeneral) {
        tbodyGeneral.innerHTML = ""; // Limpieza previa
        
        todoElUniversoPedidos.forEach(p => {
            const row = document.createElement("tr");
            row.style.borderBottom = "1px solid #f1f5f9";
            
            row.innerHTML = `
                <td style="padding: 12px 8px; font-size: 10pt; color: #334155; font-weight: 500;"><strong>${p.id}</strong></td>
                <td style="padding: 12px 8px; font-size: 10pt; color: #0f172a;">${p.cliente}</td>
                <td style="padding: 12px 8px; font-size: 10pt; color: #64748b;">${p.producto}</td>
                <td style="padding: 12px 8px; font-size: 10pt; color: #64748b;">${p.tienda}</td>
                <td style="padding: 12px 8px;">
                    <span class="status-badge" style="padding: 4px 10px; border-radius: 9999px; font-size: 9pt; font-weight: 500; display: inline-block;">
                        ${p.estado}
                    </span>
                </td>
                <td style="padding: 12px 8px;">
                    <button type="button" class="btn-action-view" style="background: none; border: none; color: #61a60e; cursor: pointer; font-size: 14px;">
                        <i class="fa-solid fa-eye"></i> Ver Detalle
                    </button>
                </td>
            `;
            tbodyGeneral.appendChild(row);
        });
    }
});