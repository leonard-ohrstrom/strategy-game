import { Vector } from "@global/foundation/vector";

const MAX_ZOOM = 1;
const MIN_ZOOM = 1/16;

export class Camera {
    protected position: Vector;
    protected zoomValue: number;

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

    public pos(): Vector {
        return this.position.copy();
    }

    public zoom(): number {
        return this.zoomValue;
    }
}