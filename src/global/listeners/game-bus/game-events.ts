export type GameEvent =
    "game_paused" // undefined
    | "game_unpaused" // undefined
    | "game_speed_set" // number 1-5

    | "new_date" // string
    | "new_speed" // number