//! The page the browser shows after the Microsoft sign-in (`PROJECT_BRIEF` 10.1.2): a small
//! Nyron page – dark, square, pixel-sharp, in the user's accent colour, set in the launcher's two
//! pixel faces (Silkscreen for titles, Monocraft for text).
//!
//! The texts arrive translated from the login dialog and are escaped here. The page has no
//! scripts and loads nothing: logo and fonts are inlined, every motion is plain CSS, and the
//! receiver sends a CSP that forbids everything else.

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
/// Silkscreen (OFL 1.1, `assets/fonts/OFL-Silkscreen.txt`), latin subset – `Nyron SmallCaps`.
const FONT_SMALLCAPS: &[u8] = include_bytes!("../assets/fonts/silkscreen-latin-400-normal.woff2");
const FONT_SMALLCAPS_BOLD: &[u8] =
    include_bytes!("../assets/fonts/silkscreen-latin-700-normal.woff2");
/// Monocraft (OFL 1.1, `assets/fonts/OFL-Monocraft.txt`), latin subset – `Nyron Minecraft`.
const FONT_MINECRAFT: &[u8] = include_bytes!("../assets/fonts/monocraft-latin-400-normal.woff2");
/// Nyron purple (`PROJECT_BRIEF` 3.4), used when the accent setting is not a plain colour.
const DEFAULT_ACCENT: &str = "#C45FF0";
/// `--nyr-danger` from `tokens.css`.
const DANGER: &str = "#F26363";
/// Rising pixels in the background.
const PARTICLES: usize = 18;

/// The check mark as a small pixel texture: `o` outline, `+` lit top edge, `#` body,
/// `-` shaded bottom edge.
const CHECK: &[&str] = &[
    ".............o..",
    "............o+o.",
    "...........o+#o.",
    "..........o+#-o.",
    ".........o+#-o..",
    "..o.....o+#-o...",
    ".o+o...o+#-o....",
    ".o#+o.o+#-o.....",
    ".o-#+o+#-o......",
    "..o-#+#-o.......",
    "...o-#-o........",
    "....o-o.........",
    ".....o..........",
];
const CROSS: &[&str] = &[
    "..oo......oo..",
    ".o++o....o++o.",
    "..o-+o..o+-o..",
    "...o-+oo+-o...",
    "....o-++-o....",
    ".....o##o.....",
    "....o+--+o....",
    "...o+-oo-+o...",
    "..o+-o..o-+o..",
    ".o+-o....o-+o.",
    "..oo......oo..",
];

/// Everything that does not depend on accent, texts or language. Colours mirror `tokens.css`.
const STYLE: &str = r#"
* { box-sizing: border-box; }
html, body { height: 100%; margin: 0; }
body {
  position: relative; overflow: hidden;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 24px;
  padding: 24px; background: #07060a; color: #f4eefb;
  font: 13px/1.7 "Nyron Minecraft", "Segoe UI", system-ui, sans-serif;
}
.glow {
  position: fixed; inset: -20% -10% auto; height: 80%; pointer-events: none;
  background: radial-gradient(ellipse at 50% 30%, color-mix(in srgb, var(--accent) 24%, transparent), transparent 65%);
  animation: breathe 7s ease-in-out infinite;
}
.grid {
  position: fixed; inset: 0; pointer-events: none; opacity: .4;
  background-image:
    linear-gradient(color-mix(in srgb, var(--accent) 14%, transparent) 1px, transparent 1px),
    linear-gradient(90deg, color-mix(in srgb, var(--accent) 14%, transparent) 1px, transparent 1px);
  background-size: 32px 32px;
  -webkit-mask-image: radial-gradient(ellipse at 50% 45%, #000, transparent 70%);
  mask-image: radial-gradient(ellipse at 50% 45%, #000, transparent 70%);
  animation: grid 10s linear infinite;
}
.px {
  position: fixed; bottom: -12px; pointer-events: none; opacity: 0;
  background: var(--accent); box-shadow: 0 0 6px color-mix(in srgb, var(--accent) 60%, transparent);
  animation: float linear infinite;
}
.brand {
  position: relative; display: flex; align-items: center; gap: 12px;
  animation: drop .5s cubic-bezier(.2,.8,.2,1) both;
}
.brand img {
  width: 54px; height: 54px; image-rendering: pixelated;
  filter: drop-shadow(0 0 10px color-mix(in srgb, var(--accent) 55%, transparent));
  animation: bob 3.2s ease-in-out infinite;
}
.word { display: flex; flex-direction: column; line-height: 1; }
.word b {
  font: 700 38px/1 "Nyron SmallCaps", monospace; letter-spacing: .06em;
  background: linear-gradient(100deg, #fff 42%, color-mix(in srgb, var(--accent) 60%, #fff) 50%, #fff 58%) 0 0 / 300% 100%;
  -webkit-background-clip: text; background-clip: text; color: transparent;
  filter: drop-shadow(0 2px 0 rgba(0,0,0,.55));
  animation: shine 5s ease-in-out 1s infinite;
}
.word span {
  margin-top: 5px; font: 400 15px/1 "Nyron SmallCaps", monospace; letter-spacing: .62em;
  color: color-mix(in srgb, var(--accent) 80%, #fff);
}
main {
  position: relative; width: min(440px, 100%); padding: 30px 32px 28px; text-align: center;
  border-radius: 6px;
  background: linear-gradient(180deg, color-mix(in srgb, var(--accent) 9%, #131019), #0c0a10);
  border: 1px solid color-mix(in srgb, var(--accent) 30%, #1a1622);
  border-bottom: 3px solid color-mix(in srgb, var(--accent) 60%, #1a1622);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.05), 0 20px 50px -26px color-mix(in srgb, var(--accent) 60%, transparent);
  animation: rise .6s cubic-bezier(.2,.8,.2,1) .1s both;
  transition: transform .2s ease, border-color .2s ease, box-shadow .2s ease;
}
main:hover {
  transform: translateY(-2px);
  border-color: color-mix(in srgb, var(--accent) 45%, #1a1622);
  border-bottom-color: color-mix(in srgb, var(--accent) 80%, #1a1622);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.06), 0 26px 60px -24px color-mix(in srgb, var(--accent) 70%, transparent);
}
.mark {
  position: relative; display: inline-grid; place-items: center; width: 76px; height: 76px; margin-bottom: 20px;
  border-radius: 6px;
  background: radial-gradient(circle at 50% 35%, color-mix(in srgb, var(--mark) 22%, #120f18), #0b0910 75%);
  border: 1px solid color-mix(in srgb, var(--mark) 40%, transparent);
  border-bottom: 3px solid color-mix(in srgb, var(--mark) 55%, #000);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.06);
  animation: pop .5s cubic-bezier(.3,1.5,.5,1) .3s both, pulse 3s ease-in-out 1.4s infinite;
}
.mark::after {
  content: ""; position: absolute; inset: -7px; border-radius: 9px; border: 1px solid var(--mark); opacity: 0;
  animation: ripple .9s ease-out 1s both;
}
.fail .mark { animation: pop .4s ease-out .3s both, shake .45s ease-in-out .9s both; }
.mark svg { width: 48px; height: auto; overflow: visible; filter: drop-shadow(0 2px 0 rgba(0,0,0,.45)); }
main:hover .mark svg { animation: hop .5s ease-in-out; }
.mark rect { transform-box: fill-box; transform-origin: center; animation: pixel .2s steps(2) both; }
.mark .o { fill: color-mix(in srgb, var(--mark) 22%, #050308); }
.mark .l { fill: color-mix(in srgb, var(--mark) 45%, #fff); }
.mark .f { fill: var(--mark); }
.mark .s { fill: color-mix(in srgb, var(--mark) 62%, #000); }
h1 {
  margin: 0 0 10px; font: 400 22px/1.35 "Nyron SmallCaps", monospace; letter-spacing: .03em;
  text-transform: uppercase; text-shadow: 0 2px 0 rgba(0,0,0,.6);
  animation: fade .5s ease-out .5s both;
}
p { margin: 0 auto; max-width: 34ch; color: #b7aac9; animation: fade .5s ease-out .65s both; }
@keyframes breathe { 50% { opacity: .7; } }
@keyframes grid { to { background-position: 0 32px, 32px 0; } }
@keyframes float { 0% { opacity: 0; transform: translateY(0); } 15% { opacity: .7; } 100% { opacity: 0; transform: translateY(-100vh); } }
@keyframes drop { from { opacity: 0; transform: translateY(-14px); } }
@keyframes rise { from { opacity: 0; transform: translateY(16px); } }
@keyframes fade { from { opacity: 0; transform: translateY(6px); } }
@keyframes bob { 50% { transform: translateY(-4px); } }
@keyframes shine { 0%, 55% { background-position: 100% 0; } 100% { background-position: 0 0; } }
@keyframes pop { 0% { opacity: 0; transform: scale(.5); } 70% { opacity: 1; transform: scale(1.06); } }
@keyframes pulse { 50% { box-shadow: inset 0 1px 0 rgba(255,255,255,.06), 0 0 24px -4px color-mix(in srgb, var(--mark) 60%, transparent); } }
@keyframes ripple { 0% { opacity: .8; transform: scale(.92); } 100% { opacity: 0; transform: scale(1.35); } }
@keyframes shake { 20%, 60% { transform: translateX(-5px); } 40%, 80% { transform: translateX(5px); } }
@keyframes hop { 40% { transform: translateY(-3px); } }
@keyframes pixel { from { opacity: 0; transform: scale(0); } }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; }
}
"#;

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
    let shared = Shared::new();
    CallbackPages {
        success: page(
            &shared,
            lang,
            accent,
            accent,
            CHECK,
            &texts.success_title,
            &texts.success_message,
            false,
        ),
        failure: page(
            &shared,
            lang,
            accent,
            DANGER,
            CROSS,
            &texts.failure_title,
            &texts.failure_message,
            true,
        ),
    }
}

/// Inlined assets and decoration both pages share.
struct Shared {
    logo: String,
    fonts: String,
    particles: String,
}

impl Shared {
    fn new() -> Self {
        let face = |family: &str, weight: u16, adjust: &str, data: &[u8]| {
            format!(
                "@font-face {{ font-family: \"{family}\"; font-weight: {weight}; font-display: block; \
                 size-adjust: {adjust}; src: url(data:font/woff2;base64,{}) format(\"woff2\"); }}\n",
                STANDARD.encode(data)
            )
        };
        // size-adjust as in apps/launcher/src/styles/fonts.css
        let fonts = [
            face("Nyron SmallCaps", 400, "79.4%", FONT_SMALLCAPS),
            face("Nyron SmallCaps", 700, "79.4%", FONT_SMALLCAPS_BOLD),
            face("Nyron Minecraft", 400, "112.2%", FONT_MINECRAFT),
        ]
        .concat();
        let mut particles = String::new();
        for i in 0..PARTICLES {
            // fixed, evenly spread layout: no randomness, the page is the same every time
            let left = 3 + (i * 37) % 94;
            let size = if i % 3 == 0 { 6 } else { 4 };
            let duration = 5 + (i * 7) % 6;
            let delay = (i * 13) % 9;
            let _ = write!(
                particles,
                r#"<i class="px" style="left:{left}%;width:{size}px;height:{size}px;animation-duration:{duration}s;animation-delay:-{delay}s"></i>"#
            );
        }
        Self {
            logo: STANDARD.encode(LOGO),
            fonts,
            particles,
        }
    }
}

#[allow(clippy::too_many_arguments)]
fn page(
    shared: &Shared,
    lang: &str,
    accent: &str,
    mark: &str,
    icon: &[&str],
    title: &str,
    message: &str,
    failed: bool,
) -> String {
    let title = escape(title);
    let message = escape(message);
    let icon = pixel_icon(icon);
    let Shared {
        logo,
        fonts,
        particles,
    } = shared;
    let class = if failed { "fail" } else { "ok" };
    format!(
        r#"<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark">
<title>{title} · Nyron Client</title>
<style>
{fonts}:root {{ --accent: {accent}; --mark: {mark}; }}
{STYLE}</style>
</head>
<body class="{class}">
<div class="glow" aria-hidden="true"></div>
<div class="grid" aria-hidden="true"></div>
<div aria-hidden="true">{particles}</div>
<header class="brand">
<img src="data:image/png;base64,{logo}" alt="">
<div class="word"><b>Nyron</b><span>Client</span></div>
</header>
<main>
<div class="mark">{icon}</div>
<h1>{title}</h1>
<p>{message}</p>
</main>
</body>
</html>
"#
    )
}

/// A pixel-art icon as crisp SVG; every character but `.` is a pixel whose tone (`o + # -`) picks
/// its colour class. The pixels appear one after another from left to right, so the mark "draws"
/// itself.
fn pixel_icon(rows: &[&str]) -> String {
    let mut pixels: Vec<(usize, usize, char)> = rows
        .iter()
        .enumerate()
        .flat_map(|(y, row)| {
            row.chars()
                .enumerate()
                .filter(|(_, cell)| *cell != '.')
                .map(move |(x, cell)| (x, y, cell))
        })
        .collect();
    pixels.sort_by_key(|&(x, y, _)| (x, y));
    let mut rects = String::new();
    for (x, y, cell) in pixels {
        let class = match cell {
            'o' => "o",
            '+' => "l",
            '-' => "s",
            _ => "f",
        };
        let delay = 600 + x * 45;
        let _ = write!(
            rects,
            r#"<rect class="{class}" x="{x}" y="{y}" width="1" height="1" style="animation-delay:{delay}ms"/>"#
        );
    }
    let width = rows.iter().map(|row| row.len()).max().unwrap_or(0);
    format!(
        r#"<svg viewBox="0 0 {width} {height}" shape-rendering="crispEdges" aria-hidden="true">{rects}</svg>"#,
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
            assert_eq!(page.matches("data:font/woff2;base64,").count(), 3);
            assert!(!page.contains("url(http") && !page.contains("@import"));
        }
    }

    #[test]
    fn overlong_texts_are_cut() {
        let pages = render(&texts(&"x".repeat(MAX_TEXT * 2)), "#123456");
        assert!(pages.success.contains(&"x".repeat(MAX_TEXT)));
        assert!(!pages.success.contains(&"x".repeat(MAX_TEXT + 1)));
    }
}
