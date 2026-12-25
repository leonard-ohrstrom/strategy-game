import type { GenericAction, TimedAction } from "../action-bus/action-events";
import type { KeyState } from "./hardware/input-state";

export type ActionBindings<T extends string> = Partial<Record<T, KeyState>>;

// GenericAction (no arg) as only called once
export const PRESSED_BINDINGS: ActionBindings<GenericAction> = {
    // TODO: how to ignore more general keybind when necessary? (eg keybind1: a, keybind2: shift + a)

    // map
    "cycle_map_mode": { held: [], pressed: ["m"] },
    "set_map_mode_political": { held: ["shift"], pressed: ["p"] },
    "set_map_mode_geography": { held: ["shift"], pressed: ["g"] },
    "set_map_mode_strategic": { held: ["shift"], pressed: ["m"] },

    // camera
    "camera_zoom_in": { held: [], pressed: ["+"] },
    "camera_zoom_out": { held: [], pressed: ["-"] },

    // time
    "pause_toggle": { held: [], pressed: [" "] },
    "decrease_time_speed": { held: [], pressed: ["l"] },
    "increase_time_speed": { held: [], pressed: ["o"] },

    // game interaction
    "select": { held: [], pressed: ["mouseLeft"] },
    "deselect": { held: [], pressed: ["escape"] },

    // troop interaction
    "troop_movement_set": { held: [], pressed: ["mouseRight"] },
    "troop_movement_queue": { held: ["shift"], pressed: ["mouseRight"] },
    "troop_movement_stop": { held: [], pressed: ["h"] }
};

// TimedAction (delta time arg) we call once per frame while key held
export const HELD_BINDINGS: ActionBindings<TimedAction> = {
    // camera
    "camera_move_up": { held: ["w"], pressed: [] },
    "camera_move_down": { held: ["s"], pressed: [] },
    "camera_move_left": { held: ["a"], pressed: [] },
    "camera_move_right": { held: ["d"], pressed: [] },
};