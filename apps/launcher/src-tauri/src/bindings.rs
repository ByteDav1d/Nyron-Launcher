//! Generates `apps/launcher/src/lib/ipc/bindings.ts` from the Rust types (ts-rs).
//!
//! Regenerate with `pnpm bindings` (runs the `export_bindings` test). CI regenerates the file
//! and fails if it differs from the committed version. See ADR 0003.

use std::fmt::Write as _;

use nyron_core::event::names;
use nyron_core::settings::{
    AnimationMode, Appearance, BackgroundEffect, CloseBehavior, CustomBackground, EffectQuality,
    Language, Settings,
};
use nyron_core::task::{Progress, TaskInfo, TaskKind, TaskState};
use ts_rs::{Config, TS};

use crate::commands::accounts::{BrowserLoginInfo, DeviceCodeInfo};
use crate::commands::app::AppInfo;
use crate::commands::content::{
    ContentCategory, ContentHit, ContentProvider, ContentSearchRequest, ContentSearchResult,
    ContentSort, ContentType,
};
use crate::commands::content_install::{ContentInstallRequest, ContentInstallResult};
use crate::commands::game::{MinecraftVersion, MinecraftVersionKind, MinecraftVersions};
use crate::commands::play::InstallStatus;
use crate::commands::profiles::{ProfileEntry, ProfileFolder, ProfilesChanged};
use crate::commands::system::{OpenTarget, SystemInfo};
use crate::error::{AppError, ErrorCode};
use crate::features::FEATURES;
use crate::sign_in_page::SignInPageTexts;
use nyron_auth::{
    Account, AccountStatus, AccountsSnapshot, CapeInfo, LoginStep, SkinInfo, SkinVariant,
};
use nyron_game::process::{InstanceInfo, InstanceLogBatch, InstanceState, LogLevel, LogLine};
use nyron_loaders::LoaderVersion;
use nyron_profiles::content::{
    ContentFile, ContentKind, ImportSkip, ImportedFile, LogFile, LogKind, Screenshot, World,
};
use nyron_profiles::groups::Group;
use nyron_profiles::installed::InstalledContent;
use nyron_profiles::model::{
    JavaSetting, Loader, LoaderKind, NewProfile, Profile, ProfilePatch, Resolution,
};

const HEADER: &str = "\
// GENERATED FILE - DO NOT EDIT BY HAND.
// Source: apps/launcher/src-tauri/src/bindings.rs (ts-rs). Regenerate with `pnpm bindings`.
/* eslint-disable */
";

fn decl<T: TS>(cfg: &Config) -> String {
    format!("export {}\n", T::decl(cfg))
}

/// Renders the complete bindings file.
pub fn render() -> String {
    let cfg = Config::new().with_large_int("number");
    let mut out = String::from(HEADER);

    out.push_str("\n// ---- Settings ----\n");
    out.push_str(&decl::<Language>(&cfg));
    out.push_str(&decl::<CloseBehavior>(&cfg));
    out.push_str(&decl::<AnimationMode>(&cfg));
    out.push_str(&decl::<BackgroundEffect>(&cfg));
    out.push_str(&decl::<EffectQuality>(&cfg));
    out.push_str(&decl::<CustomBackground>(&cfg));
    out.push_str(&decl::<Appearance>(&cfg));
    out.push_str(&decl::<Settings>(&cfg));

    out.push_str("\n// ---- Tasks ----\n");
    out.push_str(&decl::<TaskKind>(&cfg));
    out.push_str(&decl::<TaskState>(&cfg));
    out.push_str(&decl::<Progress>(&cfg));
    out.push_str(&decl::<TaskInfo>(&cfg));

    out.push_str("\n// ---- Accounts ----\n");
    out.push_str(&decl::<SkinVariant>(&cfg));
    out.push_str(&decl::<SkinInfo>(&cfg));
    out.push_str(&decl::<CapeInfo>(&cfg));
    out.push_str(&decl::<AccountStatus>(&cfg));
    out.push_str(&decl::<Account>(&cfg));
    out.push_str(&decl::<AccountsSnapshot>(&cfg));
    out.push_str(&decl::<LoginStep>(&cfg));
    out.push_str(&decl::<DeviceCodeInfo>(&cfg));
    out.push_str(&decl::<BrowserLoginInfo>(&cfg));
    out.push_str(&decl::<SignInPageTexts>(&cfg));

    out.push_str("\n// ---- App / system ----\n");
    out.push_str(&decl::<AppInfo>(&cfg));
    out.push_str(&decl::<OpenTarget>(&cfg));
    out.push_str(&decl::<SystemInfo>(&cfg));

    out.push_str("\n// ---- Minecraft versions ----\n");
    out.push_str(&decl::<MinecraftVersionKind>(&cfg));
    out.push_str(&decl::<MinecraftVersion>(&cfg));
    out.push_str(&decl::<MinecraftVersions>(&cfg));

    out.push_str("\n// ---- Profiles ----\n");
    out.push_str(&decl::<LoaderKind>(&cfg));
    out.push_str(&decl::<Loader>(&cfg));
    out.push_str(&decl::<JavaSetting>(&cfg));
    out.push_str(&decl::<Resolution>(&cfg));
    out.push_str(&decl::<Profile>(&cfg));
    out.push_str(&decl::<ProfileEntry>(&cfg));
    out.push_str(&decl::<NewProfile>(&cfg));
    out.push_str(&decl::<ProfilePatch>(&cfg));
    out.push_str(&decl::<Group>(&cfg));
    out.push_str(&decl::<ProfilesChanged>(&cfg));
    out.push_str(&decl::<ProfileFolder>(&cfg));
    out.push_str(&decl::<ContentKind>(&cfg));
    out.push_str(&decl::<ContentFile>(&cfg));
    out.push_str(&decl::<ImportSkip>(&cfg));
    out.push_str(&decl::<ImportedFile>(&cfg));
    out.push_str(&decl::<World>(&cfg));
    out.push_str(&decl::<Screenshot>(&cfg));
    out.push_str(&decl::<LogKind>(&cfg));
    out.push_str(&decl::<LogFile>(&cfg));
    out.push_str(&decl::<LoaderVersion>(&cfg));

    out.push_str("\n// ---- Game (install, instances) ----\n");
    out.push_str(&decl::<InstallStatus>(&cfg));
    out.push_str(&decl::<InstanceState>(&cfg));
    out.push_str(&decl::<InstanceInfo>(&cfg));
    out.push_str(&decl::<LogLevel>(&cfg));
    out.push_str(&decl::<LogLine>(&cfg));
    out.push_str(&decl::<InstanceLogBatch>(&cfg));

    out.push_str("\n// ---- Content (Modrinth) ----\n");
    out.push_str(&decl::<ContentProvider>(&cfg));
    out.push_str(&decl::<ContentType>(&cfg));
    out.push_str(&decl::<ContentSort>(&cfg));
    out.push_str(&decl::<ContentSearchRequest>(&cfg));
    out.push_str(&decl::<ContentHit>(&cfg));
    out.push_str(&decl::<ContentSearchResult>(&cfg));
    out.push_str(&decl::<ContentCategory>(&cfg));
    out.push_str(&decl::<ContentInstallRequest>(&cfg));
    out.push_str(&decl::<ContentInstallResult>(&cfg));
    out.push_str(&decl::<InstalledContent>(&cfg));

    out.push_str("\n// ---- Errors ----\n");
    out.push_str(&decl::<ErrorCode>(&cfg));
    out.push_str(&decl::<AppError>(&cfg));

    out.push_str("\n// ---- Event names (nyron_core::event::names) ----\n");
    out.push_str("export const EVENTS = {\n");
    for (key, name) in names::ALL {
        let _ = writeln!(out, "  {key}: \"{name}\",");
    }
    out.push_str("} as const;\n");
    out.push_str("export type EventName = (typeof EVENTS)[keyof typeof EVENTS];\n");

    out.push_str("\n// ---- Feature flags (src-tauri/src/features.rs) ----\n");
    out.push_str("export const FEATURES = {\n");
    for feature in FEATURES {
        let _ = writeln!(
            out,
            "  {}: {{ enabled: {}, phase: {} }},",
            feature.key, feature.enabled, feature.phase
        );
    }
    out.push_str("} as const;\n");
    out.push_str("export type FeatureKey = keyof typeof FEATURES;\n");
    out
}

#[cfg(test)]
mod tests {
    use std::path::PathBuf;

    /// Writes the bindings file (only when its content changed, to avoid needless reloads).
    #[test]
    fn export_bindings() {
        let target = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../src/lib/ipc/bindings.ts");
        let rendered = super::render();
        let current = std::fs::read_to_string(&target).unwrap_or_default();
        if current.replace("\r\n", "\n") != rendered {
            std::fs::create_dir_all(target.parent().unwrap()).unwrap();
            std::fs::write(&target, &rendered).unwrap();
        }
        assert!(rendered.contains("export type Settings"));
        assert!(rendered.contains("settings://changed"));
    }
}
