mod commands;
pub(crate) mod events;
mod setup;

#[cfg(any(windows, target_os = "linux"))]
use tauri_plugin_deep_link::DeepLinkExt;
use tauri_plugin_sql::Builder as SqlBuilder;

#[cfg(target_os = "linux")]
use crate::linux;
#[cfg(target_os = "macos")]
use crate::macos;

use crate::{
    http, install, logging, notifications, onboarding, preferences, push, schema, tray, utils,
    window,
};

type AppRuntime = tauri::Wry;

pub fn run() {
    setup::configure_process_environment();

    let db_suffix = if cfg!(debug_assertions) { "-dev" } else { "" };
    let main_database_url = format!("sqlite:chiri{db_suffix}.db");
    let preferences_database_url = format!("sqlite:preferences{db_suffix}.db");

    let builder = tauri::Builder::default()
        .plugin(tauri_plugin_deep_link::init())
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            // on Linux and Windows, forward args to the deep-link plugin so
            // onOpenUrl fires for URLs opened while the app is already running
            #[cfg(any(windows, target_os = "linux"))]
            app.deep_link().handle_cli_arguments(_args.iter());

            window::show_main_window(app);
        }))
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            Some(vec![commands::AUTOSTART_LAUNCH_ARG]),
        ))
        .plugin(logging::build_logging_plugin().build())
        .plugin(tauri_plugin_os::init())
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_http::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(
            SqlBuilder::default()
                .add_migrations(&main_database_url, schema::get_migrations())
                .add_migrations(&preferences_database_url, preferences::get_migrations())
                .build(),
        )
        .manage(tray::TrayState::default())
        .manage(http::HttpRequestState::default())
        .manage(push::maintenance::PushMaintenanceState::default())
        .manage(push::autopush::MozillaAutopushState::default())
        .manage(push::ntfy::NtfySseState::default());

    #[cfg(target_os = "linux")]
    let builder = builder.manage(push::kunifiedpush::UnifiedPushState::default());

    #[cfg(target_os = "macos")]
    let builder = builder.menu(macos::menu::startup_menu);

    builder
        .invoke_handler(tauri::generate_handler![
            commands::force_quit,
            commands::was_launched_from_autostart,
            http::http_request,
            http::cancel_http_operation,
            install::get_install_type,
            install::should_disable_updates,
            #[cfg(target_os = "linux")]
            linux::appimage::install_appimage_desktop_integration,
            #[cfg(target_os = "linux")]
            linux::appimage::is_appimage_desktop_file_installed,
            #[cfg(target_os = "linux")]
            linux::appimage::is_appimage_desktop_integration_needed,
            #[cfg(target_os = "linux")]
            linux::appimage::remove_appimage_desktop_integration,
            #[cfg(target_os = "linux")]
            linux::appimage::skip_appimage_desktop_integration,
            #[cfg(target_os = "linux")]
            linux::desktop::is_gnome_desktop,
            #[cfg(target_os = "linux")]
            linux::desktop::is_kde_desktop,
            #[cfg(target_os = "linux")]
            linux::desktop::is_tray_host_available,
            #[cfg(target_os = "linux")]
            push::kunifiedpush::kunifiedpush_available,
            #[cfg(target_os = "linux")]
            push::kunifiedpush::kunifiedpush_register,
            #[cfg(target_os = "linux")]
            push::kunifiedpush::kunifiedpush_unregister,
            #[cfg(target_os = "macos")]
            macos::login_item::disable_macos_launch_at_login,
            #[cfg(target_os = "macos")]
            macos::login_item::enable_macos_launch_at_login,
            #[cfg(target_os = "macos")]
            macos::login_item::get_macos_launch_at_login_status,
            #[cfg(target_os = "macos")]
            macos::login_item::was_macos_launched_as_login_item,
            #[cfg(target_os = "macos")]
            macos::menu::apply_macos_menu_fixes,
            #[cfg(target_os = "macos")]
            macos::dock_menu::update_macos_dock_menu,
            notifications::commands::set_notification_action_config,
            notifications::commands::send_notification_with_actions,
            notifications::commands::send_simple_notification,
            notifications::permission::check_notification_alert_style,
            notifications::permission::check_notification_permission,
            notifications::permission::request_notification_permission,
            onboarding::get_system_region_preferences,
            push::ntfy::start_ntfy_sse_listener,
            push::ntfy::stop_all_ntfy_sse_listeners,
            push::ntfy::stop_ntfy_sse_listener,
            push::maintenance::start_webdav_push_maintenance,
            push::maintenance::stop_webdav_push_maintenance,
            push::autopush::mozilla_autopush_available,
            push::autopush::mozilla_autopush_register,
            push::autopush::mozilla_autopush_restore,
            push::autopush::mozilla_autopush_unregister,
            push::autopush::start_mozilla_autopush_listener,
            push::autopush::stop_all_mozilla_autopush_listeners,
            push::autopush::stop_mozilla_autopush_listener,
            tray::commands::get_tray_enabled,
            tray::commands::get_tray_host_available,
            tray::commands::initialize_tray,
            tray::commands::set_tray_visible,
            tray::commands::update_tray_accounts,
            tray::commands::update_tray_sync_time,
            #[cfg(windows)]
            tray::windows::get_tray_menu_state,
            #[cfg(windows)]
            tray::windows::hide_tray_menu,
            #[cfg(windows)]
            tray::windows::tray_menu_action,
            utils::fs::read_file_bytes,
            utils::markdown::parse_and_sanitize_markdown,
            utils::mobileconfig::decode_mobile_config,
            #[cfg(target_os = "macos")]
            window::set_hide_dock_icon_when_window_closed,
            window::set_window_decoration_style,
            #[cfg(windows)]
            crate::windows::window_controls::set_caption_button_pointer_cursor,
            #[cfg(windows)]
            crate::windows::system_menu::show_window_system_menu,
        ])
        .setup(setup::setup_app)
        .on_menu_event(|app, event| {
            #[cfg(target_os = "macos")]
            if event.id.as_ref() == "quit" {
                app.exit(0);
            }

            #[cfg(not(target_os = "macos"))]
            let _ = (app, event);
        })
        .on_window_event(|window, event| {
            window::handle_window_event(window, event);
        })
        .build(tauri::generate_context!())
        .expect("error while running tauri application")
        .run(events::handle_run_event);
}
