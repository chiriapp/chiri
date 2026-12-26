mod overlay;
mod tooltip;

use std::sync::atomic::{AtomicBool, Ordering};

use tauri::Runtime;
use windows::Win32::Foundation::HWND;
use windows::Win32::UI::HiDpi::GetDpiForWindow;

pub use self::overlay::install_caption_hit_test;
use self::overlay::{find_overlay, reset_overlay_state, sync_caption_overlay_hwnd};

static USE_INTEGRATED_TITLEBAR: AtomicBool = AtomicBool::new(true);
static IS_FULLSCREEN: AtomicBool = AtomicBool::new(false);
static POINTER_CURSOR: AtomicBool = AtomicBool::new(true);

const CAPTION_BUTTON_WIDTH: f64 = 46.0;
// keep in sync with --app-header-height
const CAPTION_BUTTON_HEIGHT: f64 = 44.0;

/// toggles between the borderless custom titlebar and the native Windows frame.
/// tao's undecorated shadow keeps the native drop shadow, rounded corners and
/// resize borders while the decorations are off.
pub fn set_integrated_titlebar(
    window: &tauri::WebviewWindow,
    integrated: bool,
) -> Result<(), String> {
    let was_integrated = USE_INTEGRATED_TITLEBAR.swap(integrated, Ordering::Relaxed);
    if was_integrated == integrated {
        return Ok(());
    }

    window
        .set_decorations(!integrated)
        .map_err(|error| error.to_string())?;

    if let Ok(parent) = window.hwnd() {
        sync_caption_overlay_hwnd(parent);
    }

    Ok(())
}

pub fn sync_caption_overlay<R: Runtime>(window: &tauri::Window<R>) {
    IS_FULLSCREEN.store(window.is_fullscreen().unwrap_or(false), Ordering::Relaxed);
    if let Ok(parent) = window.hwnd() {
        sync_caption_overlay_hwnd(parent);
    }
}

#[tauri::command]
pub fn set_caption_button_pointer_cursor(enabled: bool) {
    POINTER_CURSOR.store(enabled, Ordering::Relaxed);
}

pub fn clear_caption_hover<R: Runtime>(window: &tauri::Window<R>) {
    if let Ok(parent) = window.hwnd() {
        unsafe {
            if let Some(overlay) = find_overlay(parent) {
                reset_overlay_state(overlay);
            }
        }
    }
}

fn dpi_scale(hwnd: HWND) -> f64 {
    let dpi = unsafe { GetDpiForWindow(hwnd) };
    if dpi == 0 {
        1.0
    } else {
        (dpi as f64) / 96.0
    }
}
