//! The page the browser shows after the Microsoft sign-in (`PROJECT_BRIEF` 10.1.2): a small
//! Nyron page – dark, square, pixel-sharp, in the user's accent colour.
//!
//! The texts arrive translated from the login dialog and are escaped here. The page has no
//! scripts and loads nothing: the logo is inlined, and the receiver sends a CSP that forbids
//! everything else.

use std::fmt::Write as _;

use base64::Engine as _;
use base64::engine::general_purpose::STANDARD;
use nyron_auth::CallbackPages;
use serde::Deserialize;
use ts_rs::TS;

/// Longest text accepted per field; the real ones are one or two sentences.
const MAX_TEXT: usize = 400;
/// The app icon, 64 × 64.
const LOGO: &[u8] = include_bytes!("../icons/64x64.png");
/// Nyron purple (`PROJECT_BRIEF` 3.4), used when the accent setting is not a plain colour.
const DEFAULT_ACCENT: &str = "#C45FF0";
/// `--nyr-danger` from `tokens.css`.
const DANGER: &str = "#F26363";

const CHECK: &[&str] = &[
    "........#",
    ".......##",
    "#.....##.",
    "##...##..",
    ".##.##...",
    "..###....",
    "...#.....",
];
const CROSS: &[&str] = &[
    "#.....#", "##...##", ".##.##.", "..###..", ".##.##.", "##...##", "#.....#",
];

/// Translated texts of the page, sent by the login dialog.
#[derive(Debug, Clone, Deserialize, TS)]
pub struct SignInPageTexts {
    /// Language of the texts, e.g. `de`.
    pub lang: String,
    pub success_title: String,
    pub success_message: String,
    pub failure_title: String,
    pub failure_message: String,
}

/// Both pages in `accent` (`#RRGGBB` from the appearance settings).
pub fn render(texts: &SignInPageTexts, accent: &str) -> CallbackPages {
    let accent = if is_hex_color(accent) {
        accent
    } else {
        DEFAULT_ACCENT
    };
    let lang = if is_language_tag(&texts.lang) {
        texts.lang.as_str()
    } else {
        "en"
    };
    CallbackPages {
        success: page(
            lang,
            accent,
            accent,
            CHECK,
            &texts.success_title,
            &texts.success_message,
        ),
        failure: page(
            lang,
            accent,
            DANGER,
            CROSS,
            &texts.failure_title,
            &texts.failure_message,
        ),
    }
}

fn page(lang: &str, accent: &str, mark: &str, icon: &[&str], title: &str, message: &str) -> String {
    let title = escape(title);
    let message = escape(message);
    let icon = pixel_icon(icon);
    let logo = STANDARD.encode(LOGO);
    format!(
        r#"<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark">
<title>{title} · Nyron Client</title>
<style>
:root {{ --accent: {accent}; --mark: {mark}; }}
* {{ box-sizing: border-box; }}
html, body {{ height: 100%; margin: 0; }}
body {{
  display: grid; place-items: center; padding: 24px;
  background: #07060a radial-gradient(ellipse at 50% 0%, color-mix(in srgb, var(--accent) 24%, transparent), transparent 65%) no-repeat;
  color: #f4eefb; font: 15px/1.6 "Segoe UI", system-ui, sans-serif;
}}
main {{
  width: min(440px, 100%); padding: 36px 32px 32px; text-align: center;
  background: color-mix(in srgb, var(--accent) 9%, #0c0b10);
  border: 2px solid color-mix(in srgb, var(--accent) 45%, #100e16);
  box-shadow: 6px 6px 0 color-mix(in srgb, var(--accent) 30%, #000);
}}
.logo {{ display: block; width: 64px; height: 64px; margin: 0 auto 20px; image-rendering: pixelated; }}
.mark {{ display: inline-grid; place-items: center; width: 44px; height: 44px; margin-bottom: 16px;
  color: var(--mark); border: 2px solid var(--mark);
  background: color-mix(in srgb, var(--mark) 12%, transparent); }}
.mark svg {{ width: 22px; height: auto; }}
h1 {{ margin: 0 0 8px; font-size: 21px; line-height: 1.3; }}
p {{ margin: 0; color: #bbadcf; }}
.brand {{ margin-top: 28px; font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; color: #8e7fa6; }}
</style>
</head>
<body>
<main>
<img class="logo" src="data:image/png;base64,{logo}" alt="">
<div class="mark">{icon}</div>
<h1>{title}</h1>
<p>{message}</p>
<div class="brand">Nyron Client</div>
</main>
</body>
</html>
"#
    )
}

/// A pixel-art icon (`#` = pixel) as crisp SVG in `currentColor`.
fn pixel_icon(rows: &[&str]) -> String {
    let mut path = String::new();
    for (y, row) in rows.iter().enumerate() {
        for (x, cell) in row.chars().enumerate() {
            if cell == '#' {
                let _ = write!(path, "M{x} {y}h1v1h-1z");
            }
        }
    }
    let width = rows.iter().map(|row| row.len()).max().unwrap_or(0);
    format!(
        r#"<svg viewBox="0 0 {width} {height}" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="{path}"/></svg>"#,
        height = rows.len()
    )
}

/// HTML-escapes `text`, cut to [`MAX_TEXT`] characters.
fn escape(text: &str) -> String {
    let mut out = String::with_capacity(text.len());
    for c in text.trim().chars().take(MAX_TEXT) {
        match c {
            '&' => out.push_str("&amp;"),
            '<' => out.push_str("&lt;"),
            '>' => out.push_str("&gt;"),
            '"' => out.push_str("&quot;"),
            '\'' => out.push_str("&#39;"),
            c if c.is_control() => out.push(' '),
            c => out.push(c),
        }
    }
    out
}

fn is_hex_color(value: &str) -> bool {
    value.len() == 7
        && value.starts_with('#')
        && value.chars().skip(1).all(|c| c.is_ascii_hexdigit())
}

/// A plain language tag such as `de` or `en-GB`.
fn is_language_tag(value: &str) -> bool {
    (2..=12).contains(&value.len()) && value.chars().all(|c| c.is_ascii_alphanumeric() || c == '-')
}

#[cfg(test)]
mod tests {
    use super::*;

    fn texts(title: &str) -> SignInPageTexts {
        SignInPageTexts {
            lang: "de".to_owned(),
            success_title: title.to_owned(),
            success_message: "Du kannst dieses Fenster schließen.".to_owned(),
            failure_title: "Fehlgeschlagen".to_owned(),
            failure_message: "Zurück zum Launcher.".to_owned(),
        }
    }

    #[test]
    fn texts_are_escaped() {
        let pages = render(&texts("<script>alert('x')</script> & co"), "#C45FF0");
        assert!(!pages.success.contains("<script>"));
        assert!(
            pages
                .success
                .contains("&lt;script&gt;alert(&#39;x&#39;)&lt;/script&gt; &amp; co")
        );
        assert!(
            pages
                .success
                .contains("Du kannst dieses Fenster schließen.")
        );
        assert!(pages.success.contains(r#"<html lang="de">"#));
        assert!(pages.failure.contains("Fehlgeschlagen"));
    }

    #[test]
    fn invalid_settings_fall_back() {
        let mut bad = texts("ok");
        bad.lang = "\"><x".to_owned();
        let pages = render(&bad, "red;}</style><script>");
        assert!(pages.success.contains(r#"<html lang="en">"#));
        assert!(pages.success.contains("--accent: #C45FF0;"));
        assert!(!pages.success.contains("<script>"));
        // The failure page is marked in the danger colour.
        assert!(pages.failure.contains("--mark: #F26363;"));
    }

    #[test]
    fn pages_load_nothing_from_outside() {
        let pages = render(&texts("ok"), "#123456");
        for page in [&pages.success, &pages.failure] {
            assert!(!page.contains("http://") && !page.contains("https://"));
            assert!(!page.contains("<script"));
            assert!(page.contains("data:image/png;base64,iVBORw0KGgo"));
        }
    }

    #[test]
    fn overlong_texts_are_cut() {
        let pages = render(&texts(&"x".repeat(MAX_TEXT * 2)), "#123456");
        assert!(pages.success.contains(&"x".repeat(MAX_TEXT)));
        assert!(!pages.success.contains(&"x".repeat(MAX_TEXT + 1)));
    }
}
