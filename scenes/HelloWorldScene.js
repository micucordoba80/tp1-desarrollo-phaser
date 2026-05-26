export default class HelloWorldScene extends Phaser.Scene {
    constructor() {
        super("hello-world");
    }

    init() {
        // Inicializamos las variables del juego
        this.score = 0;
        this.timeLeft = 30; // Tiempo inicial en segundos (Mejora 1)
        this.recolectados = []; // Array para persistir los items (Consigna base)
        this.gameOverTriggered = false;
    }

    preload() {
        // Cargamos el fondo que ya tenías
        this.load.image("sky", "./public/assets/space3.png");
        
        // --- TEXTURAS GENERADAS POR CÓDIGO (Para no necesitar imágenes externas) ---
        // 1. Jugador (Rectángulo azul)
        let pG = this.make.graphics({ x: 0, y: 0, add: false });
        pG.fillStyle(0x00aaff, 1);
        pG.fillRect(0, 0, 40, 40);
        pG.generateTexture("playerTex", 40, 40);

        // 2. Cuadrado (Rojo)
        let cG = this.make.graphics({ x: 0, y: 0, add: false });
        cG.fillStyle(0xff4444, 1);
        cG.fillRect(0, 0, 30, 30);
        cG.generateTexture("cuadrado", 30, 30);

        // 3. Triángulo (Verde)
        let tG = this.make.graphics({ x: 0, y: 0, add: false });
        tG.fillStyle(0x44ff44, 1);
        tG.fillTriangle(15, 0, 0, 30, 30, 30);
        tG.generateTexture("triangulo", 30, 30);

        // 4. Rombo (Amarillo)
        let rG = this.make.graphics({ x: 0, y: 0, add: false });
        rG.fillStyle(0xffff44, 1);
        rG.fillPoints([{x: 15, y: 0}, {x: 30, y: 15}, {x: 15, y: 30}, {x: 0, y: 15}], true);
        rG.generateTexture("rombo", 30, 30);

        // 5. Ítem Malo / Enemigo (Morado - Mejora 5)
        let mG = this.make.graphics({ x: 0, y: 0, add: false });
        mG.fillStyle(0x9900ff, 1);
        mG.fillCircle(15, 15, 15);
        mG.generateTexture("malo", 30, 30);
    }

    create() {
        this.gameOverTriggered = false;

        // Fondo
        this.add.image(400, 300, "sky");

        // --- PLATAFORMAS (Mejora 4) ---
        this.platforms = this.physics.add.staticGroup();
        
        // Plataforma inferior (Piso donde arranca el jugador)
        let floor = this.add.rectangle(400, 580, 800, 40, 0x666666);
        this.platforms.add(floor);

        // Plataformas extras elevadas
        let plat1 = this.add.rectangle(200, 420, 250, 20, 0x555555);
        let plat2 = this.add.rectangle(600, 300, 250, 20, 0x555555);
        this.platforms.add(plat1);
        this.platforms.add(plat2);

        // --- JUGADOR ---
        this.player = this.physics.add.sprite(400, 500, "playerTex");
        this.player.setCollideWorldBounds(true);
        this.physics.add.collider(this.player, this.platforms);

        // Controles
        this.cursors = this.input.keyboard.createCursorKeys();

        // --- GRUPO DE ÍTEMS ---
        this.itemsGroup = this.physics.add.group();
        this.physics.add.collider(this.itemsGroup, this.platforms, this.handleFloorBounce, null, this);
        this.physics.add.overlap(this.player, this.itemsGroup, this.collectItem, null, this);

        // --- TEXTOS EN PANTALLA ---
        this.scoreText = this.add.text(16, 16, "Puntos: 0", { fontSize: "24px", fill: "#fff" });
        this.timerText = this.add.text(620, 16, "Tiempo: 30", { fontSize: "24px", fill: "#fff" });
        this.debugArrayText = this.add.text(16, 50, "Inventario: []", { fontSize: "16px", fill: "#aaa" });

        // --- TEMPORIZADORES (TIMERS) ---
        // 1. Aparición de ítems cada 0.5 segundos (Mejora 3)
        this.time.addEvent({
            delay: 500, 
            callback: this.spawnItem,
            callbackScope: this,
            loop: true
        });

        // 2. Contador de tiempo descendente (Mejora 1)
        this.time.addEvent({
            delay: 1000,
            callback: this.updateTimer,
            callbackScope: this,
            loop: true
        });
    }

    update() {
        if (this.gameOverTriggered) return;

        // Movimiento del jugador
        if (this.cursors.left.isDown) {
            this.player.setVelocityX(-250);
        } else if (this.cursors.right.isDown) {
            this.player.setVelocityX(250);
        } else {
            this.player.setVelocityX(0);
        }

        // Salto (solo si está tocando el suelo o una plataforma)
        if (this.cursors.up.isDown && this.player.body.touching.down) {
            this.player.setVelocityY(-350);
        }
    }

    spawnItem() {
        if (this.gameOverTriggered) return;

        // Elegir una posición X aleatoria
        let x = Phaser.Math.Between(30, 770);
        
        // Tipos de ítems posibles
        let types = ["cuadrado", "triangulo", "rombo", "malo"];
        let randomType = Phaser.Utils.Array.GetRandom(types);

        // Crear el ítem físico cayendo desde arriba (Y = 0)
        let item = this.itemsGroup.create(x, 0, randomType);
        item.setCollideWorldBounds(true);
        
        // Configurar rebote y puntaje interno del objeto (Mejora 2 y 3)
        item.setBounce(0.6); 
        item.customType = randomType;

        if (randomType === "cuadrado") {
            item.customPoints = 15;
        } else if (randomType === "triangulo") {
            item.customPoints = 20;
        } else if (randomType === "rombo") {
            item.customPoints = 25;
        } else if (randomType === "malo") {
            item.customPoints = -10; // Quita puntos (Mejora 5)
        }
    }

    handleFloorBounce(item, platform) {
        // Cada vez que un objeto rebota en el suelo/plataforma (Mejora 3)
        if (item.body.touching.down) {
            item.customPoints -= 5; // Descontar 5 puntos al objeto

            // Si el valor del objeto llega a 0 o menos, desaparece
            if (item.customPoints <= 0) {
                item.destroy();
            }
        }
    }

    collectItem(player, item) {
        let tipo = item.customType;
        let puntosObjeto = item.customPoints;

        // Sumar/restar el puntaje actual que tenía el objeto
        this.score += puntosObjeto;
        if (this.score < 0) this.score = 0; // Que no baje de cero el puntaje global
        this.scoreText.setText(`Puntos: ${this.score}`);

        // Si NO es el ítem malo, lo guardamos en nuestro array de la consigna base
        if (tipo !== "malo") {
            this.recolectados.push(tipo);
            this.debugArrayText.setText(`Inventario: [${this.recolectados.join(", ")}]`);
        }

        // Destruir el ítem recolectado
        item.destroy();

        // Verificar condiciones de victoria
        this.checkVictoryConditions();
    }

    updateTimer() {
        if (this.gameOverTriggered) return;

        this.timeLeft--;
        this.timerText.setText(`Tiempo: ${this.timeLeft}`);

        // Condición de perder por tiempo (Mejora 1)
        if (this.timeLeft <= 0) {
            this.endGame("PERDISTE", "¡Te quedaste sin tiempo!");
        }
    }

    checkVictoryConditions() {
        // Contar cuántos ítems de cada tipo tenemos en el array
        let cuadrados = this.recolectados.filter(t => t === "cuadrado").length;
        let triangulos = this.recolectados.filter(t => t === "triangulo").length;
        let rombos = this.recolectados.filter(t => t === "rombo").length;

        // Condición Base: Juntar al menos 2 ítems de cada tipo
        let condicionBase = (cuadrados >= 2 && triangulos >= 2 && rombos >= 2);

        // Condición Mejora 2: Superar los 100 puntos
        let condicionPuntos = (this.score > 100);

        if (condicionBase || condicionPuntos) {
            this.endGame("¡GANASTE!", "¡Objetivo Cumplido!");
        }
    }

    endGame(resultado, textoLog) {
        if (this.gameOverTriggered) return;
        this.gameOverTriggered = true;

        console.log(`${textoLog} -> Pasando a escena de Fin de Juego.`);

        // Frenar físicas y pausar la escena actual
        this.physics.pause();

        // Cambiar a la escena única de Fin de Juego pasando los datos actuales (Mejora 6)
        this.scene.start("game-over", {
            score: this.score,
            resultado: resultado
        });
    }
}