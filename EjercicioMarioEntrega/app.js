/**
 * DWEC (0612) - MÓDULO DE DESARROLLO WEB EN ENTORNO CLIENTE
 * UNIDAD DIDÁCTICA 4 / RA4: ESTRUCTURAS DEFINIDAS POR EL USUARIO EN ES6+
 *
 * TAREA ENTREGABLE INTEGRADORA: MOTOR DE ANÁLISIS DE PARTIDAS FIDE
 *
 * ============================================================================
 * INSTRUCCIONES GENERALES Y REGLAS DE ORO (ESTÁNDAR PROFESIONAL DWEC):
 * 1. NO MODIFIQUE los nombres de las funciones, clases, métodos ni parámetros.
 * 2. PROHIBIDO el uso de 'var' o comparaciones no estrictas ('==').
 * 3. PROHIBIDO mutar directamente los arrays u objetos recibidos por parámetro.
 * 4. Para validar su trabajo, ejecute este archivo con Node.js ('node app-tarea-ra4.js')
 *    o a través de la terminal integrada de WebStorm.
 * ============================================================================
 */

/**
 * EJERCICIO 1: Cartografía del Tablero e Inmutabilidad (Arrays 2D)
 *
 * Crea una matriz bidimensional cuadrada (dimension x dimension) donde cada celda
 * contenga inicialmente el valor 'piezaDefecto'.
 * RESTRICCIÓN OBLIGATORIA: Debe emplearse Array.from() de forma que ninguna fila
 * comparta referencias de memoria con otra.
 *
 * @param {number} [dimension=8] - Tamaño del tablero (filas y columnas). Entero > 0.
 * @param {*} [piezaDefecto=null] - Contenido inicial de cada casilla.
 * @returns {Array<Array<*>>} Matriz 2D generada.
 * @throws {TypeError} Si dimension no es un número entero positivo.
 */
function crearMatrizTablero(dimension = 8, piezaDefecto = null) {
    // TODO: Implementar usando Array.from()
    if(dimension <= 0 && !Number.isInteger(dimension)) {
        throw new TypeError ("las dimensiones deben ser positivas");
    }
    return Array.from({length: dimension}, () => Array.from({length: dimension},()=> piezaDefecto))

}

/**
 * Posiciona una pieza en una casilla dada devolviendo un NUEVO tablero (inmutable).
 *
 * @param {Array<Array<*>>} tablero - Matriz 2D origen.
 * @param {number} fila - Índice de fila (0 a dimension-1).
 * @param {number} columna - Índice de columna (0 a dimension-1).
 * @param {*} pieza - Identificador o dato de la pieza.
 * @returns {Array<Array<*>>} Nuevo tablero con la pieza colocada sin mutar el original.
 * @throws {TypeError} Si el tablero no es una matriz válida.
 * @throws {RangeError} Si las coordenadas están fuera de los límites del tablero.
 **/
function posicionarPieza(tablero, fila, columna, pieza) {
    // TODO: Implementar retorno inmutable con map y spread (...)
    if (!Array.isArray(tablero) || tablero.length === 0 || !tablero.every(Array.isArray)) {
        throw new TypeError("El tablero debe ser una matriz bidimensional válida.");
    }

    if (!Number.isInteger(fila) || fila < 0 || fila >= tablero.length ||
        !Number.isInteger(columna) || columna < 0 || columna >= tablero[fila].length) {
        throw new RangeError("Las coordenadas están fuera de los límites del tablero.");
    }

    let nuevoTablero = tablero.map(e => {return [...e]})
    nuevoTablero[fila][columna] = pieza;
    return nuevoTablero;

}
const tab = crearMatrizTablero(8, null);
const nuevoTab = posicionarPieza(tab, 0, 0, 'TORRE_B');
console.log(tab[0][0]); // null (¡el original no cambia!)
console.log(nuevoTab[0][0]); // 'T
/**
 * EJERCICIO 2: Operaciones Agregadas (Pipeline Funcional Inmutable)
 *
 * Procesa un listado de partidas para generar un ranking de rendimiento por jugador.
 * RESTRICCIÓN ANTI-CHEAT: PROHIBIDO el uso de bucles imperativos ('for', 'while', 'forEach').
 * Resuelva la agregación EXCLUSIVAMENTE encadenando filter(), map(), reduce() y sort().
 *
 * Reglas de procesamiento:
 * 1. Filtrar solo partidas con finalizada === true, elo >= eloMinimo y con precisiones válidas.
 * 2. Calcular la precisión media de cada partida redondeada a 2 decimales.
 * 3. Consolidar por jugador (normalizando el nombre en mayúsculas sin espacios).
 * 4. Ordenar descendentemente por precisionMedia; en caso de empate, por mayor Elo.
 *
 * @param {Array<Object>} partidasArray - Lista de objetos de partidas.
 * @param {number} [eloMinimo=2000] - Umbral mínimo de ELO.
 * @returns {Array<Object>} Array de objetos { jugador, elo, precisionMedia, partidasEvaluadas }
 * @throws {TypeError} Si partidasArray no es un array.
 */
function analizarRendimientoJugadores(partidasArray, eloMinimo = 2000) {
    // TODO: Encadenamiento funcional filter().map().reduce().sort()
    if(!Array.isArray(partidasArray)) {
        throw new TypeError("Debe ser un array")
    }

    const media = n => Math.round(n*100) /100;
    const acumulado = partidasArray.filter(p =>
    p !== null && typeof p === "object" && p.elo >= eloMinimo &&
        p.finalizada === true && p.precisiones.length > 0
    ).map(p => ({jugador : String(p.jugador).replace(/\s+/g, "").toUpperCase(),
        elo : p.elo,
        precision: media(
            p.precisiones.reduce((suma,  x) => suma + x, 0)/ p.precisiones.length
        )
    })).reduce((a, b) => {
        const antes = a[b.jugador];
        const nuevo = antes === undefined ? { jugador: b.jugador, elo: b.elo, suma: b.precision, partidas: 1 } :
            {...antes,
                elo: Math.max(antes.elo, b.elo),
                suma: antes.suma + b.precision,
                partidas: antes.partidas +1
            };
        return {...a, [b.jugador]: nuevo};
    }, {})

    return Object.values(acumulado) .map(j => ({
        jugador: j.jugador,
        elo: j.elo,
        precisionMedia: media(j.suma / j.partidas),
        partidasEvaluadas: j.partidas
    })).sort((a, b) => b.precisionMedia - a.precisionMedia || b.elo - a.elo);
}

/**
 * EJERCICIO 3: Funciones de Orden Superior, Closures y Encapsulamiento
 *
 * Fábrica de relojes de ajedrez Fischer con estado privado blindado en un closure.
 * RESTRICCIÓN: Las variables 'tiempoRestante', 'jugadasContadas' y 'activo' NO deben
 * ser accesibles desde fuera del objeto retornado ni guardarse en variables globales.
 *
 * @param {number} tiempoInicialSegundos - Tiempo inicial de la partida.
 * @param {number} [incrementoSegundos=0] - Bonificación por jugada completada.
 * @returns {Object} Objeto controlador con métodos: iniciar(), detener(), marcarJugada(segundos), obtenerEstado()
 * @throws {TypeError} Si los parámetros no son enteros válidos.
 */
function crearRelojAjedrez(tiempoInicialSegundos, incrementoSegundos = 0) {
    // TODO: Variables de closure y retorno de interfaz
    if(!Number.isInteger(tiempoInicialSegundos) || tiempoInicialSegundos<0 || !Number.isInteger(incrementoSegundos) || incrementoSegundos <0)
    {
        throw new TypeError("Deben ser numeros pasitivos");
    }
    let tiempoRestante = tiempoInicialSegundos;
    let contadorJugadas = 0;
    let activo = false;

    return {
        iniciar() { if(activo || tiempoRestante === 0) {return false} activo = true; return true },
        detener() { if(!activo){return false}  activo = false; return true; },
        marcarJugada(segundosConsumidos) {
            if (!Number.isFinite(segundosConsumidos) || segundosConsumidos < 0) {
            throw new TypeError("Los segundos consumidos deben ser un número no negativo.");
            }
            if (!activo) {
                throw new Error("El reloj no está activo.");
            }
            if (segundosConsumidos >= tiempoRestante) {
                // Caída de bandera: sin incremento, el reloj se detiene
                tiempoRestante = 0;
                activo = false;
                return tiempoRestante;
            }
            tiempoRestante = tiempoRestante - segundosConsumidos + incrementoSegundos;
            contadorJugadas += 1;
            return tiempoRestante;
            },
        obtenerEstado() { return {
            "tiempoRestante" : tiempoRestante,
            "jugadasContadas" : contadorJugadas,
            "caidaBandera" : tiempoRestante === 0,
            "activo": activo,
        }; }
    };
}

/**
 * EJERCICIO 4: Programación Orientada a Objetos en ES6+ (Clases, Privacidad y Polimorfismo)
 */
class PiezaAjedrez {
    // TODO: Declarar campos privados #id, #color, #posicion
    #id;
    #color;
    #posicion;
    constructor(id, color, posicion) {
        // TODO: Prohibir instanciación directa de PiezaAjedrez (clase abstracta)
        if(new.target === PiezaAjedrez) {
            throw new TypeError("Pieza de ajedrez es abstracta")
        }
        this.#id = id;
        this.#color = color;
        this.#posicion = posicion;
    }


    // TODO: Getters para id, color y posicion
    get id() {
        return this.#id;
    }
    get color() {
        return this.#color;
    }
    get posicion() {
        return this.#posicion;
    }
    // TODO: Setter validado para posicion { fila, columna } que congele el objeto
    set posicion(nuevaPosicion) {
        if(nuevaPosicion == null || typeof nuevaPosicion !== "object") {
            throw new TypeError("nuevaPosicion debe ser un objeto con {fila, columna}")
        }
        const {fila, columna} = nuevaPosicion;
        const validar = n => Number.isInteger(n) && n>= 0 && n<= 7;
        if(!validar(fila) || !validar(columna)) {
            throw new RangeError("Cordenadas no rapida pon uno entre 0-7")
        }
        this.#posicion = Object.freeze({fila, columna})
    }
    calcularCasillasAlcanzables() {
        throw new Error("Método abstracto.");
    }
}

class Torre extends PiezaAjedrez {
    constructor(id, color, posicion) {
        super(id, color, posicion);
    }

    calcularCasillasAlcanzables(dimension = 8) {
        // TODO: Retornar casillas en la misma fila y columna
        const {fila, columna} = this.posicion;
        const indice = Array.from({length: dimension}, (_, i) => i);
        const  mismaFila = indice
            .filter(c => c !== columna)
            .map(c => ({ fila, columna: c}));
        const mismaColumna = indice
            .filter(f => f !== fila)
            .map(f => ({ fila: f, columna}));
        return [...mismaFila, ...mismaColumna];
    }
}

class Caballo extends PiezaAjedrez {
    constructor(id, color, posicion) {
        super(id, color, posicion);
    }

    calcularCasillasAlcanzables() {
        // TODO: Retornar los 8 saltos posibles en L que no desborden el tablero
        const {fila, columna} = this.posicion;
        const saltos = [
            [-2, -1], [-2, 1], [-1, -2], [-1, 2],
            [1, -2], [1, 2], [2, -1], [2, 1]
        ];
        return saltos.map(([sf, sc]) => ({'fila' : fila + sf, 'columna' : columna + sc}))
            .filter(c => c.fila >= 0 && c.fila <= 7 && c.columna >= 0 && c.columna <= 7);
    }
}

/**
 * EJERCICIO 5: Estructuras Avanzadas (Set, Map) y Patrón Singleton
 *
 * Gestor oficial de emparejamientos del torneo.
 * RESTRICCIÓN: Debe aplicar el patrón Singleton. Emplear un Map interno para asociar fideId
 * con datos del jugador y un Set para registrar emparejamientos únicos canónicos.
 */
class GestorTorneoFIDE {
    // TODO: Campos privados #instancia, #jugadoresMap, #emparejamientosSet
    static #instancia = null
    #jugadoresMap = new Map()
    #emparejamientosSet = new Set()
    constructor() {
        // TODO: Lógica Singleton
        if(GestorTorneoFIDE.#instancia !== null) {
            throw new Error("Error hay instancia")
        }
        GestorTorneoFIDE.#instancia = this;
    }

    static getInstancia() {
        if(GestorTorneoFIDE.#instancia === null) {
            new GestorTorneoFIDE();
        }
        return GestorTorneoFIDE.#instancia;
    }

    registrarJugador(fideId, datosObj) {
        // TODO: Guardar en el Map
        if(typeof fideId !== "string" || fideId.length === 0) {
            throw new TypeError("Error en los datos del ID")
        }
        if(typeof datosObj !== "object" || datosObj === null){
            throw new TypeError("Error en los datos del datosObj")
        }
        this.#jugadoresMap.set(fideId, Object.freeze({...datosObj}));
        return this.#jugadoresMap.size;
    }

    obtenerJugador(fideId) {
        // TODO: Consultar en el Map
        return this.#jugadoresMap.get(fideId) ?? null;
    }

    registrarEmparejamiento(fideId1, fideId2) {
        // TODO: Validar existencia de ambos y almacenar clave normalizada única en el Set
        if (!this.#jugadoresMap.has(fideId1) || !this.#jugadoresMap.has(fideId2)) {
            throw new Error("Ambos jugadores deben estar registrados.");
        }
        if (fideId1 === fideId2) {
            throw new Error("Un jugador no puede emparejarse consigo mismo.");
        }
        const clave = [fideId1, fideId2].sort().join("::");
        if (this.#emparejamientosSet.has(clave)) {
            return false;
        }
        this.#emparejamientosSet.add(clave);
        return true;
    }

    totalEmparejamientosUnicos() {
        // TODO: Devolver tamaño del Set
        return this.#emparejamientosSet.size;
    }
}

// ============================================================================
// SUITE DE AUTOEVALUACIÓN CON console.assert()
// Descomente y ejecute para comprobar el progreso de sus funciones
// ============================================================================
console.log("=== EJECUTANDO PRUEBAS DE TAREA ENTREGABLE ===");
// Ej. 1
const t1 = crearMatrizTablero(8, null);
console.assert(t1.length === 8 && t1[0].length === 8, "Error en crearMatrizTablero");
console.assert(t1[0] !== t1[1], "Las filas comparten referencia");
//Ej. 2
const partidas = [
    { jugador: "Carlsen", elo: 2882, finalizada: true, precisiones: [95, 96] },
    { jugador: " carlsen ", elo: 2882, finalizada: true, precisiones: [95, 96] },
    { jugador: "Nakamura", elo: 2800, finalizada: true, precisiones: [90, 92] },
    { jugador: "Novato", elo: 1500, finalizada: true, precisiones: [99] },
    { jugador: "Abandono", elo: 2900, finalizada: false, precisiones: [99] },
    { jugador: "Vacio", elo: 2900, finalizada: true, precisiones: [] }
];
const ranking = analizarRendimientoJugadores(partidas, 2000);
console.assert(ranking.length === 2, "Filtrado incorrecto");
console.assert(ranking[1].jugador === "NAKAMURA", "Orden incorrecto");
//Ej. 3
const reloj = crearRelojAjedrez(300, 5);
console.assert(reloj.tiempoRestante === undefined, "Estado expuesto");
reloj.iniciar();
console.assert(reloj.marcarJugada(10) === 295, "Cálculo de tiempo incorrecto");
const estado = reloj.obtenerEstado();
console.assert(estado.tiempoRestante === 295 && estado.jugadasContadas === 1 &&
    estado.caidaBandera === false && estado.activo === true, "Estado incorrecto");
//Ej. 4
console.assert((() => { try { new PiezaAjedrez("X", "B", { fila: 0, columna: 0 }); } catch (e) { return true; } return false; })(), "Clase abstracta instanciable");
const torre = new Torre("T1", "BLANCAS", { fila: 4, columna: 4 });
const caballo = new Caballo("C1", "NEGRAS", { fila: 4, columna: 4 });
console.assert(torre.calcularCasillasAlcanzables().length === 14, "Torre incorrecta");
console.assert(caballo.calcularCasillasAlcanzables().length === 8, "Caballo incorrecto");
//Ej. 5
const g1 = GestorTorneoFIDE.getInstancia();
const g2 = GestorTorneoFIDE.getInstancia();
console.assert(g1 === g2, "No es Singleton");
g1.registrarJugador("F1", { nombre: "Carlsen" });
g1.registrarJugador("F2", { nombre: "Nakamura" });
console.assert(g1.registrarEmparejamiento("F1", "F2") === true, "Emparejamiento nuevo");
console.assert(g1.registrarEmparejamiento("F2", "F1") === false, "Duplicado invertido no detectado");
console.log("=== FIN DE PRUEBAS ===");