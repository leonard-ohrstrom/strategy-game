import type { InputContract } from "../foundation/input-contract";
import { Vector } from "../foundation/vector";

const MAX_ZOOM = 1;
const MIN_ZOOM = 1/16;

export class Camera {
    private position: Vector;
    private zoomValue: number;

    constructor() {
        this.position = new Vector(0, 0);
        this.zoomValue = 1;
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

        input.addEventListener("camera_move_up", (deltaTime: unknown) => {
            if (typeof deltaTime === "number") this.position.y -= deltaTime * 1 / this.zoomValue;
        });

        input.addEventListener("camera_move_down", (deltaTime: unknown) => {
            if (typeof deltaTime === "number") this.position.y += deltaTime * 1 / this.zoomValue;
        });

        input.addEventListener("camera_move_left", (deltaTime: unknown) => {
            if (typeof deltaTime === "number") this.position.x -= deltaTime * 1 / this.zoomValue;
        });

        input.addEventListener("camera_move_right", (deltaTime: unknown) => {
            if (typeof deltaTime === "number") this.position.x += deltaTime * 1 / this.zoomValue;
        });
    }

    public pos(): Vector {
        return this.position.copy();
    }

    public zoom(): number {
        return this.zoomValue;
    }
}