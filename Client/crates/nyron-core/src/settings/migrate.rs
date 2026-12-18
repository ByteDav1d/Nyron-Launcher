//! Schema migrations for `settings.json`.
//!
//! Each step transforms the raw JSON of version `n` into version `n + 1`. Migrations operate on
//! [`serde_json::Value`] so old field layouts never need to stay representable as Rust types.

use serde_json::Value;

use super::model::SETTINGS_SCHEMA_VERSION;
use crate::CoreError;

/// Brings a raw settings document up to [`SETTINGS_SCHEMA_VERSION`].
///
/// A document without `schema_version` is treated as version 0 (written before versioning).
pub fn migrate(mut value: Value) -> Result<Value, CoreError> {
    let found = match value.get("schema_version") {
        None => 0,
        Some(raw) => raw
            .as_u64()
            .and_then(|v| u32::try_from(v).ok())
            .ok_or_else(|| {
                CoreError::InvalidSettings("schema_version is not a valid number".to_owned())
            })?,
    };
    if found > SETTINGS_SCHEMA_VERSION {
        return Err(CoreError::UnsupportedSchema {
            found,
            newest: SETTINGS_SCHEMA_VERSION,
        });
    }
    let mut version = found;
    while version < SETTINGS_SCHEMA_VERSION {
        value = match version {
            0 => migrate_v0_to_v1(value)?,
            other => {
                return Err(CoreError::UnsupportedSchema {
                    found: other,
                    newest: SETTINGS_SCHEMA_VERSION,
                });
            }
        };
        version += 1;
    }
    Ok(value)
}

/// v0 → v1: unversioned documents only gain the `schema_version` field.
fn migrate_v0_to_v1(mut value: Value) -> Result<Value, CoreError> {
    let object = value.as_object_mut().ok_or_else(|| {
        CoreError::InvalidSettings("settings document is not a JSON object".to_owned())
    })?;
    object.insert("schema_version".to_owned(), Value::from(1));
    Ok(value)
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn v0_gains_schema_version() {
        let migrated = migrate(json!({ "language": "de" })).unwrap();
        assert_eq!(migrated["schema_version"], 1);
        assert_eq!(migrated["language"], "de");
    }

    #[test]
    fn current_version_is_unchanged() {
        let doc = json!({ "schema_version": 1, "language": "en" });
        assert_eq!(migrate(doc.clone()).unwrap(), doc);
    }

    #[test]
    fn future_version_is_rejected() {
        let err = migrate(json!({ "schema_version": 99 })).unwrap_err();
        assert!(matches!(
            err,
            CoreError::UnsupportedSchema { found: 99, .. }
        ));
    }

    #[test]
    fn non_object_is_rejected() {
        assert!(migrate(json!([1, 2, 3])).is_err());
    }
}
