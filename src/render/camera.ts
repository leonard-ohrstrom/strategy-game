import type { InputContract } from "../foundation/input-contract";
import { Vector } from "../foundation/vector";

const MAX_ZOOM = 1;
const MIN_ZOOM = 1/16;


export class Camera {
    private position: Vector;
    private zoomValue: number;

    // queued movements
    private moveUp: boolean;
    private moveDown: boolean;
    private moveLeft: boolean;
    private moveRight: boolean;

    constructor() {
        this.position = new Vector(0, 0);
        this.zoomValue = 1;

        this.moveUp = false;
        this.moveDown = false;
        this.moveLeft = false;
        this.moveRight = false;
    }

    private zoomIncrease(): void {
        this.zoomValue = Math.min(this.zoomValue * 2, MAX_ZOOM);
    }

    private zoomDecrease(): void {
        this.zoomValue = Math.max(this.zoomValue / 2, MIN_ZOOM);
    }

    public initiateListeners(input: InputContract) {
        input.addEventListener("camera_zoom_in", () => this.zoomIncrease());
        input.addEventListener("camera_zoom_out", () => this.zoomDecrease());

        input.addEventListener("camera_move_up", () => this.moveUp = true);
        input.addEventListener("camera_move_down", () => this.moveDown = true);
        input.addEventListener("camera_move_left", () => this.moveLeft = true);
        input.addEventListener("camera_move_right", () => this.moveRight = true);
    }

    public update(deltaTime: number) {
        if (this.moveUp) this.position.y -= deltaTime * 1 / this.zoomValue;
        if (this.moveDown) this.position.y += deltaTime * 1 / this.zoomValue;
        if (this.moveLeft) this.position.x -= deltaTime * 1 / this.zoomValue;
        if (this.moveRight) this.position.x += deltaTime * 1 / this.zoomValue;

        this.moveUp = false;
        this.moveDown = false;
        this.moveLeft = false;
        this.moveRight = false;
    }

    public pos(): Vector {
        return this.position.copy();
    }

    public zoom(): number {
        return this.zoomValue;
    }
}