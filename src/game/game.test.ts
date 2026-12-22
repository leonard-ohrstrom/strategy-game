import { expect, test, vi, beforeEach, afterEach } from 'vitest'
import { GameObject } from './game.entry';

//////////////
/// Vitest ///
//////////////

// mock requestAnimationFrame

beforeEach(() => {
    vi.stubGlobal(
        "requestAnimationFrame",
        (callback: FrameRequestCallback) =>
            setTimeout(() => callback(performance.now()), 16)
    );
});

afterEach(() => {
    vi.unstubAllGlobals();
});

/////////////
/// TESTS ///
/////////////

test('construct game loop', async () => {
    const gameLoop: GameObject = await GameObject.create();
    expect(gameLoop).toBeInstanceOf(GameObject);
});

test('run gameloop (no crash)', async () => {
    const gameLoop: GameObject = await GameObject.create();
    gameLoop.run();
});