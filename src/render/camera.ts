import { Vector } from "@global/foundation/vector";
import { actionEventBus, type ActionEventBus } from "@global/listeners/action-bus/action-bus.entry";

const MAX_ZOOM = 1;
const MIN_ZOOM = 1/(2**7);

export class Camera {
    protected position: Vector;
    protected zoomValue: number;

    constructor() {
        this.position = new Vector(0, 0);
        this.zoomValue = 1;
    }

    public pos(): Vector {
        return this.position.copy();
    }

    public zoom(): number {
        return this.zoomValue;
    }

    private zoomIncrease(): void {
        this.zoomValue = Math.min(this.zoomValue * 2, MAX_ZOOM);
    }

    private zoomDecrease(): void {
        this.zoomValue = Math.max(this.zoomValue / 2, MIN_ZOOM);
    }

    public initListeners(): void {
        // zooming camera
        actionEventBus.addGenericListener("camera_zoom_in", () => {
            this.zoomIncrease();
        });

        actionEventBus.addGenericListener("camera_zoom_out", () => {
            this.zoomDecrease();
        });
        // moving camera
        actionEventBus.addTimedListener("camera_move_up", (deltaTime) => {
            const size = deltaTime / this.zoomValue;
            this.position.y -= size;
        });

        actionEventBus.addTimedListener("camera_move_left", (deltaTime) => {
            const size = deltaTime / this.zoomValue;
            this.position.x -= size;
        });

        actionEventBus.addTimedListener("camera_move_down", (deltaTime) => {
            const size = deltaTime / this.zoomValue;
            this.position.y += size;
        });

        actionEventBus.addTimedListener("camera_move_right", (deltaTime) => {
            const size = deltaTime / this.zoomValue;
            this.position.x += size;
        });
    }
}