mod commands;

use commands::{
    get_os_info,
    tauri_create_note,
    tauri_search_files,
    tauri_launch_app,
};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_shell::init())
        .invoke_handler(tauri::generate_handler![
            get_os_info,
            tauri_create_note,
            tauri_search_files,
            tauri_launch_app,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
