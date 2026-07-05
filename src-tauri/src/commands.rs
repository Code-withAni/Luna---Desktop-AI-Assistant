use serde::Serialize;

#[derive(Serialize)]
pub struct OsInfo {
    pub os: String,
    pub version: String,
    pub arch: String,
}

#[tauri::command]
pub fn get_os_info() -> OsInfo {
    OsInfo {
        os: std::env::consts::OS.to_string(),
        version: std::env::consts::FAMILY.to_string(),
        arch: std::env::consts::ARCH.to_string(),
    }
}
