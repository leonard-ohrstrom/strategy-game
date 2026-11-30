type LogicalAction =
    // camera
    "camera_zoom_in"
    | "camera_zoom_out"
    | "camera_move_up"
    | "camera_move_down"
    | "camera_move_left"
    | "camera_move_right"
    // map interaction
    | "generic_select"
    | "generic_deselect"
    // troop interaction
    | "troop_movement_set"
    | "troop_movement_queue"
    | "troop_movement_stop"

const FRAME_MAPPINGS: Record<string, LogicalAction> = {
    // camera
    "+": "camera_zoom_in",
    "-": "camera_zoom_out",

    // game interaction
    "mouseLeft": "generic_select",
    "escape": "generic_deselect",

    // troop interaction
    "mouseRight": "troop_movement_set"
    /** "shift" + "mouseRight": "selected_troops_queue_movement" */
};

const HELD_MAPPINGS: Record<string, LogicalAction> = {
    // camera
    "arrowup": "camera_move_up",
    "arrowdown": "camera_move_down",
    "arrowleft": "camera_move_left",
    "arrowright": "camera_move_right",

    "w": "camera_move_up",
    "s": "camera_move_down",
    "a": "camera_move_left",
    "d": "camera_move_right",

    // troop interaction
    "h": "troop_movement_stop"
};

export const KEY_MAPPINGS: Record<"frame"|"held", Record<string, LogicalAction>> = {
    frame: FRAME_MAPPINGS,
    held: HELD_MAPPINGS
};