use std::cell::Cell;
use std::mem::size_of;
use std::time::{Duration, Instant};

use windows::core::{w, PCWSTR, PWSTR};
use windows::Win32::Foundation::{HINSTANCE, HWND, LPARAM, POINT, RECT, WPARAM};
use windows::Win32::Graphics::Gdi::{
    ClientToScreen, GetMonitorInfoW, MonitorFromWindow, MONITORINFO, MONITOR_DEFAULTTONEAREST,
};
use windows::Win32::System::LibraryLoader::GetModuleHandleW;
use windows::Win32::UI::Controls::{
    SetWindowTheme, TOOLTIPS_CLASSW, TTF_ABSOLUTE, TTF_TRACK, TTM_ADDTOOLW, TTM_SETMARGIN,
    TTM_TRACKACTIVATE, TTM_TRACKPOSITION, TTM_UPDATETIPTEXTW, TTS_ALWAYSTIP, TTS_NOPREFIX,
    TTTOOLINFOW,
};
use windows::Win32::UI::Input::KeyboardAndMouse::{
    GetAsyncKeyState, VK_LBUTTON, VK_MBUTTON, VK_RBUTTON,
};
use windows::Win32::UI::WindowsAndMessaging::{
    CreateWindowExW, DestroyWindow, GetClientRect, GetCursorPos, GetForegroundWindow,
    GetWindowRect, IsZoomed, SendMessageW, HMENU, WINDOW_STYLE, WS_EX_NOACTIVATE, WS_EX_TOOLWINDOW,
    WS_EX_TOPMOST, WS_EX_TRANSPARENT, WS_POPUP,
};

use super::{dpi_scale, CAPTION_BUTTON_HEIGHT, CAPTION_BUTTON_WIDTH};

// native caption tooltips wait noticeably longer than SPI_GETMOUSEHOVERTIME
const CAPTION_TOOLTIP_DELAY: Duration = Duration::from_millis(1450);
const TOOLTIP_CURSOR_OFFSET_Y: f64 = 18.0;
const TOOLTIP_SCREEN_MARGIN_PX: i32 = 2;
const TIP_MINIMIZE: PCWSTR = w!("Minimize");
const TIP_MAXIMIZE: PCWSTR = w!("Maximize");
const TIP_RESTORE: PCWSTR = w!("Restore");
const TIP_CLOSE: PCWSTR = w!("Close");

#[derive(Clone, Copy, PartialEq, Eq)]
enum CaptionButton {
    Minimize,
    Maximize,
    Close,
}

impl CaptionButton {
    fn label(self, maximized: bool) -> PCWSTR {
        match self {
            Self::Minimize => TIP_MINIMIZE,
            Self::Maximize if maximized => TIP_RESTORE,
            Self::Maximize => TIP_MAXIMIZE,
            Self::Close => TIP_CLOSE,
        }
    }
}

/// the native tooltip for the caption button under the cursor, timed per button
#[derive(Default)]
pub(super) struct CaptionTooltip {
    hwnd: Cell<Option<HWND>>,
    button: Cell<Option<CaptionButton>>,
    since: Cell<Option<Instant>>,
    shown: Cell<bool>,
}

impl CaptionTooltip {
    pub(super) unsafe fn update(&self, parent: HWND, armed: bool) {
        let target = caption_button_under_cursor(parent)
            .filter(|button| !(*button == CaptionButton::Maximize && armed));
        let now = Instant::now();

        let Some(button) = target else {
            self.reset(parent);
            return;
        };

        if self.button.get() != Some(button) {
            self.button.set(Some(button));
            self.since.set(Some(now));
            self.hide(parent);
            return;
        }

        if self.shown.get() {
            return;
        }

        let Some(since) = self.since.get() else {
            return;
        };

        if now.saturating_duration_since(since) >= CAPTION_TOOLTIP_DELAY {
            self.show(parent, button);
        }
    }

    pub(super) unsafe fn reset(&self, parent: HWND) {
        self.button.set(None);
        self.since.set(None);
        self.hide(parent);
    }

    pub(super) unsafe fn destroy(&self) {
        if let Some(tooltip) = self.hwnd.replace(None) {
            let _ = DestroyWindow(tooltip);
        }
    }

    unsafe fn ensure(&self, parent: HWND) -> Option<HWND> {
        if let Some(tooltip) = self.hwnd.get() {
            return Some(tooltip);
        }

        let module = GetModuleHandleW(None).ok()?;
        let tooltip = CreateWindowExW(
            WS_EX_TOPMOST | WS_EX_TOOLWINDOW | WS_EX_TRANSPARENT | WS_EX_NOACTIVATE,
            TOOLTIPS_CLASSW,
            PCWSTR::null(),
            WS_POPUP | WINDOW_STYLE(TTS_ALWAYSTIP | TTS_NOPREFIX),
            0,
            0,
            0,
            0,
            Some(parent),
            None::<HMENU>,
            Some(HINSTANCE(module.0)),
            None,
        )
        .ok()?;

        // the shell's caption tooltip uses classic tooltip rendering (pale yellow,
        // sharp border, tight margins) rather than the visually styled tooltip
        let _ = SetWindowTheme(tooltip, w!(""), w!(""));

        let mut info = tooltip_info(parent, TIP_MINIMIZE);
        SendMessageW(
            tooltip,
            TTM_ADDTOOLW,
            Some(WPARAM(0)),
            Some(LPARAM(&mut info as *mut _ as isize)),
        );

        // classic tooltip defaults to 1px less left/top padding than the shell's
        // caption tooltip, which makes the box 54x18 instead of 55x19 at 100%
        let margin = RECT {
            left: 1,
            top: 1,
            right: 0,
            bottom: 0,
        };
        SendMessageW(
            tooltip,
            TTM_SETMARGIN,
            Some(WPARAM(0)),
            Some(LPARAM(&margin as *const _ as isize)),
        );

        self.hwnd.set(Some(tooltip));
        Some(tooltip)
    }

    unsafe fn show(&self, parent: HWND, button: CaptionButton) {
        let Some(tooltip) = self.ensure(parent) else {
            return;
        };

        let mut cursor = POINT::default();
        if GetCursorPos(&mut cursor).is_err() {
            return;
        }

        let scale = dpi_scale(parent);
        let left = cursor.x;
        let top = cursor.y + ((TOOLTIP_CURSOR_OFFSET_Y * scale).round() as i32);
        let label = button.label(IsZoomed(parent).as_bool());

        let mut info = tooltip_info(parent, label);
        SendMessageW(
            tooltip,
            TTM_UPDATETIPTEXTW,
            Some(WPARAM(0)),
            Some(LPARAM(&mut info as *mut _ as isize)),
        );
        SendMessageW(
            tooltip,
            TTM_TRACKPOSITION,
            Some(WPARAM(0)),
            Some(LPARAM(pack_tooltip_point(left, top))),
        );
        SendMessageW(
            tooltip,
            TTM_TRACKACTIVATE,
            Some(WPARAM(1)),
            Some(LPARAM(&mut info as *mut _ as isize)),
        );

        // TTM_TRACKPOSITION anchors the tooltip in a way that varies with the tool
        // setup; measure the shown window and correct to the cursor-anchored spot,
        // clamped to the monitor work area
        let mut tip_rect = RECT::default();
        if GetWindowRect(tooltip, &mut tip_rect).is_ok() {
            let tip_width = tip_rect.right - tip_rect.left;
            let tip_height = tip_rect.bottom - tip_rect.top;
            let mut desired_left = left;
            let mut desired_top = top;

            let mut monitor = MONITORINFO {
                cbSize: size_of::<MONITORINFO>() as u32,
                ..Default::default()
            };
            if GetMonitorInfoW(
                MonitorFromWindow(parent, MONITOR_DEFAULTTONEAREST),
                &mut monitor,
            )
            .as_bool()
            {
                let work = monitor.rcWork;
                let min_left = work.left + TOOLTIP_SCREEN_MARGIN_PX;
                let max_left = (work.right - tip_width - TOOLTIP_SCREEN_MARGIN_PX).max(min_left);
                desired_left = desired_left.clamp(min_left, max_left);
                let max_top = (work.bottom - tip_height - TOOLTIP_SCREEN_MARGIN_PX).max(work.top);
                desired_top = desired_top.min(max_top);
            }

            let request_x = desired_left - (tip_rect.left - left);
            let request_y = desired_top - (tip_rect.top - top);
            SendMessageW(
                tooltip,
                TTM_TRACKPOSITION,
                Some(WPARAM(0)),
                Some(LPARAM(pack_tooltip_point(request_x, request_y))),
            );
        }

        self.shown.set(true);
    }

    unsafe fn hide(&self, parent: HWND) {
        if !self.shown.replace(false) {
            return;
        }

        let Some(tooltip) = self.hwnd.get() else {
            return;
        };

        let mut info = tooltip_info(parent, TIP_MINIMIZE);
        SendMessageW(
            tooltip,
            TTM_TRACKACTIVATE,
            Some(WPARAM(0)),
            Some(LPARAM(&mut info as *mut _ as isize)),
        );
        // the shell's caption tooltip disappears immediately on hover-out while
        // only fading in; the tooltip control would otherwise fade out, and a
        // fresh window is needed for the next fade-in
        if let Some(tooltip) = self.hwnd.replace(None) {
            let _ = DestroyWindow(tooltip);
        }
    }
}

unsafe fn caption_button_under_cursor(parent: HWND) -> Option<CaptionButton> {
    if GetForegroundWindow() != parent || any_mouse_button_down() {
        return None;
    }

    let mut point = POINT::default();
    if GetCursorPos(&mut point).is_err() {
        return None;
    }

    let mut origin = POINT { x: 0, y: 0 };
    if !ClientToScreen(parent, &mut origin).as_bool() {
        return None;
    }

    let mut client = RECT::default();
    if GetClientRect(parent, &mut client).is_err() {
        return None;
    }

    let scale = dpi_scale(parent);
    let button_width = ((CAPTION_BUTTON_WIDTH * scale).round() as i32).max(1);
    let height = ((CAPTION_BUTTON_HEIGHT * scale).round() as i32).max(1);
    let start = client.right - button_width * 3;
    let x = point.x - origin.x;
    let y = point.y - origin.y;

    if y < 0 || y >= height || x < start || x >= client.right {
        return None;
    }

    match (x - start) / button_width {
        0 => Some(CaptionButton::Minimize),
        1 => Some(CaptionButton::Maximize),
        _ => Some(CaptionButton::Close),
    }
}

fn any_mouse_button_down() -> bool {
    [VK_LBUTTON, VK_RBUTTON, VK_MBUTTON]
        .into_iter()
        .any(|key| unsafe { (GetAsyncKeyState(key.0 as i32) as u16 & 0x8000) != 0 })
}

fn tooltip_info(owner: HWND, label: PCWSTR) -> TTTOOLINFOW {
    TTTOOLINFOW {
        cbSize: size_of::<TTTOOLINFOW>() as u32,
        uFlags: TTF_TRACK | TTF_ABSOLUTE,
        hwnd: owner,
        uId: 0,
        lpszText: PWSTR(label.0 as *mut u16),
        ..Default::default()
    }
}

fn pack_tooltip_point(x: i32, y: i32) -> isize {
    (((y as u16) as isize) << 16) | ((x as u16) as isize)
}
