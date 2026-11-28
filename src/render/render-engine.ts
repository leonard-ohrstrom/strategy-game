import { Application, Assets, Rectangle as pixiRectangle, Sprite, Texture, TextureSource } from "pixi.js";
import { Rectangle } from "../foundation/rectangle";
import { AssetManager } from "./asset-manager";
import { type RenderOrder } from "./render-planner";


interface Renderer {
    beginFrame(): void;
    drawSprite(texturePath: string, area: Rectangle, color?: string, alpha?: number, blend?: string): void;
    endFrame(): void;
}

type pixiJSBlend = "normal"|"multiply"|"add"|"screen";
class PixiJSRenderer implements Renderer {
    private app: Application;
    private spritePool: Sprite[] = [];
    private activeSprites: number = 0;

    private textureCache: Map<string, Texture>;

    private frameStarted: boolean = false;

    private constructor(app: Application, textureCache: Map<string, Texture>) {
        this.app = app;
        this.textureCache = textureCache;
    }

    public static async create(assetManager: AssetManager): Promise<PixiJSRenderer> {
        // Create and initialize application
        const app: Application = new Application();
        await app.init({
            resizeTo: window,
            autoStart: false
        });

        // Add application to document body
        document.body.appendChild(app.canvas);

        // load sheet textures
        const sheetPaths: readonly string[] = assetManager.getSheetPaths();
        await Assets.load(sheetPaths);

        // save sprites in cache
        const textureCache: Map<string, Texture> = new Map<string, Texture>();

        const spriteLabels: readonly string[] = assetManager.getSpriteLabels();
        for (const spriteLabel of spriteLabels) {
            // get sprite boundaries
            const spriteBoundary: Rectangle = assetManager.getSpriteBoundaries(spriteLabel);

            // make PixiJS Texture of sheet, create a Texture of the sprite from that (texture with only sprite's part of the sheet's texture)
            const sheetPath: string = assetManager.getSpritePath(spriteLabel);
            const sheetTexture: Texture = Texture.from(sheetPath);
            const source: TextureSource = sheetTexture.source;

            const spriteTexture: Texture = new Texture({
                source: source,
                frame: new pixiRectangle(spriteBoundary.x, spriteBoundary.y, spriteBoundary.width, spriteBoundary.height)
            });

            // add texture to cache
            textureCache.set(spriteLabel, spriteTexture);
        }

        const pixiJSRenderer: PixiJSRenderer = new PixiJSRenderer(app, textureCache);
        return pixiJSRenderer;
    }

    /**
     * Begins a frame.
     */
    public beginFrame(): void {
        if(this.frameStarted) throw new Error("frame already started");

        this.frameStarted = true;
        this.activeSprites = 0;
    }

    /**
     * Draws a sprite on the canvas.
     * @param texturePath texture file path
     * @param target pixel-area of window to render the sprite on
     * @param layer sprite layer
     * @param color sprite coloring (optional)
     */
    public drawSprite(texturePath: string, target: Rectangle, color?: string, alpha?: number, blend?: pixiJSBlend): void {
        if(!this.frameStarted) throw new Error("frame not started");

        let sprite: Sprite;

        // assign or create sprite
        const hasSpritePoolSpace = this.spritePool.length > this.activeSprites;
        if (hasSpritePoolSpace) {
            sprite = this.spritePool[this.activeSprites];
        } else {
            sprite = new Sprite();
            sprite.visible = false;

            this.app.stage.addChild(sprite);
            this.spritePool.push(sprite);
        }

        // set sprite to render order
        let texture: Texture|undefined = this.textureCache.get(texturePath);

        if (!texture) {
            throw new Error(`texture path ${texturePath} not in cache`);
        }

        sprite.texture = texture;


        sprite.position.set(target.x, target.y);
        sprite.width = target.width;
        sprite.height = target.height;

        sprite.tint = color ?? 0xffffff;
        sprite.alpha = alpha ?? 1.0;
        sprite.blendMode = blend ?? "normal";

        sprite.visible = true;

        this.activeSprites++;
    }

    /**
     * Ends the current frame, hiding all unused sprites and then rendering the frame.
     */
    public endFrame(): void {
        if (!this.frameStarted) throw new Error("frame not started");

        // hide all unused sprites in the pool
        for (let i = this.activeSprites; i < this.spritePool.length; i++) {
            this.spritePool[i].visible = false;
        }

        // render and end frame
        this.app.render();
        this.frameStarted = false;
    }
}

export class RenderEngine {
    private renderer: Renderer;

    private constructor(renderer: Renderer) {
        this.renderer = renderer;
    }

    public static async create(assetManager: AssetManager): Promise<RenderEngine> {
        const renderer: Renderer = await PixiJSRenderer.create(assetManager);

        return new RenderEngine(renderer);
    }

    public renderState(renderQueue: RenderOrder[]): void {
        // start frame
        this.renderer.beginFrame();

        // Draw every render order in queue
        for (const renderOrder of renderQueue) {
            const path: string = renderOrder.texture;
            const area: Rectangle = renderOrder.target;

            this.renderer.drawSprite(path, area);
        }

        // end frame
        this.renderer.endFrame();
    }
}