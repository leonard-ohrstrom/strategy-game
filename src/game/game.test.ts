import { expect, test, vi, beforeEach, afterEach } from 'vitest'
import { Game } from './game.entry';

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
    const gameLoop: Game = await Game.create();
    expect(gameLoop).toBeInstanceOf(Game);
});

test('run gameloop (no crash)', async () => {
    const gameLoop: Game = await Game.create();
    gameLoop.run();
});