export default class GameOverScene extends Phaser.Scene {
    constructor() {
        super("game-over");
    }

    init(data) {
        // Recibimos los datos de la escena anterior (puntos y resultado)
        this.score = data.score || 0;
        this.resultado = data.resultado || "PERDISTE"; 
    }

    create() {
        // Fondo oscuro simple
        this.cameras.main.setBackgroundColor("#1a1a1a");

        // Texto de Ganaste o Perdiste
        let colorTexto = this.resultado === "¡GANASTE!" ? "#00ff00" : "#ff0000";
        this.add.text(400, 200, this.resultado, {
            fontSize: "64px",
            fill: colorTexto,
            fontStyle: "bold"
        }).setOrigin(0.5);

        // Mostrar Puntaje Final
        this.add.text(400, 320, `Puntuación: ${this.score}`, {
            fontSize: "32px",
            fill: "#ffffff"
        }).setOrigin(0.5);

        // Instrucción para reiniciar
        this.add.text(400, 450, "Presioná R para volver a jugar", {
            fontSize: "20px",
            fill: "#aaaaaa"
        }).setOrigin(0.5);

        // Registrar la tecla R para reiniciar el juego
        this.keyR = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R);
    }

    update() {
        if (Phaser.Input.Keyboard.JustDown(this.keyR)) {
            // Volvemos a la escena principal
            this.scene.start("hello-world");
        }
    }
}