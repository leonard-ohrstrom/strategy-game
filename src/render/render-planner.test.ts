import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { RenderPlanner } from "./render-planner";
import { AssetManager } from "./asset-manager";
import { Rectangle } from "../foundation/rectangle";
import { Vector } from "../foundation/vector";
import { Camera } from "./camera";

// Mock a 1920x1200 screen
beforeEach(() => {
    vi.stubGlobal("window", {
        innerWidth: 1920,
        innerHeight: 1200
    });
});

afterEach(() => {
    vi.unstubAllGlobals();
});

class PUBLIC_RenderPlanner extends RenderPlanner {
    constructor() {
        super(new AssetManager(), new Camera());
        this.cameraPos = new Vector(100, 100);
        this.cameraZoom = 1/2;
    }
    public PUBLIC_zoomAndOffsetTarget(target: Rectangle): Rectangle {
        return this.zoomAndOffsetTarget(target);
    }

    public PUBLIC_antiZoomAndOffsetTarget(source: Rectangle): Rectangle {
        return this.antiZoomAndOffsetTarget(source);
    }
}

const PUBLIC_renderPlanner = new PUBLIC_RenderPlanner();

test('anti-zoom restores rectangle:', async () => {
    const r = new Rectangle(20, 50, 70, 30);
    const rOffset = PUBLIC_renderPlanner.PUBLIC_zoomAndOffsetTarget(r);
    const rUnoffset = PUBLIC_renderPlanner.PUBLIC_antiZoomAndOffsetTarget(rOffset);

    expect(r.approximatelyEquals(rUnoffset, 2)).toBe(true);
});