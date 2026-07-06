use serde::Serialize;
use std::path::PathBuf;
use std::process::Command;
use std::fs;

#[derive(Serialize)]
pub struct OsInfo {
    pub os: String,
    pub version: String,
    pub arch: String,
}

#[derive(Serialize)]
pub struct NoteResult {
    pub success: bool,
    pub file_path: String,
    pub message: String,
}

#[derive(Serialize)]
pub struct FileSearchResult {
    pub success: bool,
    pub message: String,
    pub files: Vec<FileEntry>,
}

#[derive(Serialize)]
pub struct FileEntry {
    pub name: String,
    pub path: String,
    pub size: u64,
}

#[derive(Serialize)]
pub struct LaunchResult {
    pub success: bool,
    pub message: String,
}

fn get_notes_dir() -> PathBuf {
    let home = dirs_next::home_dir().unwrap_or_else(|| PathBuf::from("."));
    home.join("Luna").join("notes")
}

fn get_search_dirs() -> Vec<PathBuf> {
    let home = dirs_next::home_dir();
    match home {
        Some(h) => vec![
            h.join("Documents"),
            h.join("Downloads"),
            h.join("Desktop"),
        ],
        None => vec![],
    }
}

#[tauri::command]
pub fn get_os_info() -> OsInfo {
    OsInfo {
        os: std::env::consts::OS.to_string(),
        version: std::env::consts::FAMILY.to_string(),
        arch: std::env::consts::ARCH.to_string(),
    }
}

#[tauri::command]
pub fn tauri_create_note(title: String, content: String) -> NoteResult {
    let notes_dir = get_notes_dir();
    if let Err(e) = fs::create_dir_all(&notes_dir) {
        return NoteResult {
            success: false,
            file_path: String::new(),
            message: format!("Failed to create notes directory: {}", e),
        };
    }

    let safe_title: String = title
        .chars()
        .filter(|c| c.is_alphanumeric() || *c == ' ' || *c == '-' || *c == '_')
        .collect::<String>()
        .trim()
        .to_string();

    let file_name = if safe_title.is_empty() {
        "untitled.md".to_string()
    } else {
        format!("{}.md", safe_title)
    };

    let file_path = notes_dir.join(&file_name);
    match fs::write(&file_path, &content) {
        Ok(_) => NoteResult {
            success: true,
            file_path: file_path.to_string_lossy().to_string(),
            message: format!("Note saved to {}", file_path.display()),
        },
        Err(e) => NoteResult {
            success: false,
            file_path: String::new(),
            message: format!("Failed to write note: {}", e),
        },
    }
}

#[tauri::command]
pub fn tauri_search_files(query: String) -> FileSearchResult {
    let query_lower = query.to_lowercase();
    let search_dirs = get_search_dirs();
    let mut results: Vec<FileEntry> = Vec::new();
    let mut seen = std::collections::HashSet::new();

    for dir in &search_dirs {
        if !dir.exists() {
            continue;
        }
        let entries = walkdir::WalkDir::new(dir)
            .max_depth(5)
            .into_iter()
            .filter_map(|e| e.ok())
            .filter(|e| e.file_type().is_file());
        for entry in entries {
                let name = entry.file_name().to_string_lossy().to_lowercase();
                if name.contains(&query_lower) {
                    let abs_path = entry.path().canonicalize().ok();
                    let path_str = abs_path
                        .as_ref()
                        .map(|p| p.to_string_lossy().to_string())
                        .unwrap_or_default();
                    if !seen.contains(&path_str) {
                        seen.insert(path_str.clone());
                        results.push(FileEntry {
                            name: entry.file_name().to_string_lossy().to_string(),
                            path: path_str,
                            size: entry.metadata().map(|m| m.len()).unwrap_or(0),
                        });
                        if results.len() >= 20 {
                            break;
                        }
                    }
                }
            }
        if results.len() >= 20 {
            break;
        }
    }

    if results.is_empty() {
        FileSearchResult {
            success: false,
            message: format!("No files found matching '{}'", query),
            files: vec![],
        }
    } else {
        FileSearchResult {
            success: true,
            message: format!("Found {} matching file(s)", results.len()),
            files: results,
        }
    }
}

fn resolve_app(app_name: &str) -> Option<String> {
    let key = app_name.to_lowercase().trim().to_string();
    let app_map: std::collections::HashMap<&str, &str> = [
        ("notepad", "notepad.exe"),
        ("calculator", "calc.exe"),
        ("calc", "calc.exe"),
        ("cmd", "cmd.exe"),
        ("command prompt", "cmd.exe"),
        ("powershell", "powershell.exe"),
        ("explorer", "explorer.exe"),
        ("paint", "mspaint.exe"),
        ("mspaint", "mspaint.exe"),
        ("task manager", "taskmgr.exe"),
        ("chrome", "chrome.exe"),
        ("google chrome", "chrome.exe"),
        ("firefox", "firefox.exe"),
        ("edge", "msedge.exe"),
        ("microsoft edge", "msedge.exe"),
        ("vs code", "code.exe"),
        ("vscode", "code.exe"),
        ("visual studio code", "code.exe"),
        ("word", "WINWORD.EXE"),
        ("microsoft word", "WINWORD.EXE"),
        ("excel", "EXCEL.EXE"),
        ("microsoft excel", "EXCEL.EXE"),
        ("spotify", "Spotify.exe"),
        ("terminal", "WindowsTerminal.exe"),
        ("windows terminal", "WindowsTerminal.exe"),
    ]
    .iter()
    .cloned()
    .collect();

    if let Some(&exe) = app_map.get(key.as_str()) {
        Some(exe.to_string())
    } else {
        Some(app_name.to_string())
    }
}

#[tauri::command]
pub fn tauri_launch_app(app_name: String) -> LaunchResult {
    let resolved = resolve_app(&app_name);
    match resolved {
        Some(exe) => {
            match Command::new("cmd")
                .args(["/C", "start", "", &exe])
                .spawn()
            {
                Ok(_) => LaunchResult {
                    success: true,
                    message: format!("Launched {}", app_name),
                },
                Err(e) => LaunchResult {
                    success: false,
                    message: format!("Failed to launch {}: {}", app_name, e),
                },
            }
        }
        None => LaunchResult {
            success: false,
            message: format!("Could not find application '{}'", app_name),
        },
    }
}
