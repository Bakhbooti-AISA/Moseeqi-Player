// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
#[tauri::command]
async fn resolve_track(
    app: tauri::AppHandle,
    url: String,
) -> Result<String, String> {
    use tauri_plugin_shell::ShellExt;

    let sidecar = app
        .shell()
        .sidecar("extractor")
        .map_err(|e| format!("Failed to create sidecar command: {}", e))?;

    let output = sidecar
        .args([url])
        .output()
        .await
        .map_err(|e| format!("Failed to run sidecar: {}", e))?;

    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr).trim().to_string();
        return Err(if stderr.is_empty() {
            "Sidecar failed without stderr output".to_string()
        } else {
            stderr
        });
    }

    let stdout = String::from_utf8_lossy(&output.stdout).trim().to_string();

    if stdout.is_empty() {
        return Err("Sidecar returned empty output".to_string());
    }

    Ok(stdout)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![resolve_track])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
