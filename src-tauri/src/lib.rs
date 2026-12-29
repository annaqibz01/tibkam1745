mod commands;
mod services;
mod state;

use state::PocketbaseChild;
use std::sync::Mutex;
use tauri::Manager;
use tauri_plugin_dialog::{DialogExt, MessageDialogKind};
use tauri_plugin_log::{Target, TargetKind};

fn build_log_targets() -> Vec<Target> {
    let mut targets = vec![Target::new(TargetKind::LogDir {
        file_name: Some("tibkam1745".to_string()),
    })];
    if cfg!(debug_assertions) {
        targets.push(Target::new(TargetKind::Stdout));
    }
    targets
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let app = tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.show();
                let _ = window.unminimize();
                let _ = window.set_focus();
            }
        }))
        .plugin(tauri_plugin_dialog::init())
        .plugin(
            tauri_plugin_log::Builder::default()
                .targets(build_log_targets())
                .level(log::LevelFilter::Info)
                .build(),
        )
        .invoke_handler(tauri::generate_handler![
            commands::printer::get_available_printers,
            commands::printer::print_image_silently,
            commands::backup::execute_native_auto_backup,
            commands::photo::scan_photo_directory,
            commands::photo::execute_photo_compressor_sidecar,
            commands::photo::read_file_base64
        ])
        .setup(|app| {
            let log_hint = app
                .path()
                .app_local_data_dir()
                .map(|d| d.join("logs").to_string_lossy().to_string())
                .unwrap_or_else(|_| r"%LOCALAPPDATA%\com.tibkam1745\logs".to_string());

            match services::pocketbase::spawn_service(app) {
                Ok(child) => {
                    app.manage(PocketbaseChild(Mutex::new(Some(child))));
                    Ok(())
                }
                Err(err) => {
                    log::error!("PocketBase startup failed: {}", err);
                    let dialog_message = format!(
                        "Layanan database lokal tidak dapat dijalankan.\n\nPenyebab: {}\n\nPeriksa file log di:\n{}",
                        err, log_hint
                    );
                    app.dialog()
                        .message(dialog_message)
                        .title("Gagal Memulai Aplikasi")
                        .kind(MessageDialogKind::Error)
                        .blocking_show();
                    std::process::exit(1);
                }
            }
        })
        .build(tauri::generate_context!())
        .expect("error while building tauri application");

    app.run(|app_handle, event| {
        if let tauri::RunEvent::Exit = event {
            if let Some(state) = app_handle.try_state::<PocketbaseChild>() {
                if let Ok(mut guard) = state.0.lock() {
                    if let Some(mut child) = guard.take() {
                        log::info!("Terminating managed PocketBase child process (pid={})", child.id());
                        let _ = child.kill();
                        let _ = child.wait();
                    }
                }
            }
        }
    });
}
