//! Argument templates of installer processors.
//!
//! The installer format writes processor arguments (and output paths and hashes) as templates:
//! - `{NAME}` stands for the value named `NAME`,
//! - text in single quotes is taken as written, braces inside have no meaning,
//! - a backslash makes the next character plain text, in every position.
//!
//! An argument that is one whole `[group:artifact:version]` names a library file instead; that
//! case is handled by the processor runner before a template is expanded.

use std::str::Chars;

use crate::LoaderError;

fn broken(template: &str, problem: &str) -> LoaderError {
    LoaderError::Installer(format!("processor argument {template}: {problem}"))
}

/// Expands `template`, looking names up with `value_of`.
pub fn expand<'v>(
    template: &str,
    value_of: impl Fn(&str) -> Option<&'v str>,
) -> Result<String, LoaderError> {
    let mut out = String::with_capacity(template.len());
    let mut chars = template.chars();
    while let Some(c) = chars.next() {
        match c {
            '\\' => out.push(escaped(&mut chars, template)?),
            '\'' => out.push_str(&read_until(&mut chars, '\'', template)?),
            '{' => {
                let name = read_until(&mut chars, '}', template)?;
                let value = value_of(&name)
                    .ok_or_else(|| broken(template, &format!("unknown name {name}")))?;
                out.push_str(value);
            }
            c => out.push(c),
        }
    }
    Ok(out)
}

/// The character after a backslash.
fn escaped(chars: &mut Chars<'_>, template: &str) -> Result<char, LoaderError> {
    chars
        .next()
        .ok_or_else(|| broken(template, "ends with a backslash"))
}

/// Text up to `end` (which is consumed but not returned); backslashes still escape.
fn read_until(chars: &mut Chars<'_>, end: char, template: &str) -> Result<String, LoaderError> {
    let mut text = String::new();
    loop {
        match chars.next() {
            None => return Err(broken(template, &format!("missing closing {end}"))),
            Some('\\') => text.push(escaped(chars, template)?),
            Some(c) if c == end => return Ok(text),
            Some(c) => text.push(c),
        }
    }
}

/// `[coordinate]` when the whole argument is a library reference.
pub fn library_reference(argument: &str) -> Option<&str> {
    argument
        .strip_prefix('[')
        .and_then(|rest| rest.strip_suffix(']'))
}

#[cfg(test)]
mod tests {
    use pretty_assertions::assert_eq;

    use super::*;

    fn lookup(name: &str) -> Option<&'static str> {
        match name {
            "SIDE" => Some("client"),
            "ROOT" => Some("C:/games"),
            _ => None,
        }
    }

    #[test]
    fn replaces_names() {
        assert_eq!(expand("--side={SIDE}", lookup).unwrap(), "--side=client");
        assert_eq!(
            expand("{ROOT}/x/{SIDE}", lookup).unwrap(),
            "C:/games/x/client"
        );
        assert_eq!(expand("plain", lookup).unwrap(), "plain");
    }

    #[test]
    fn quotes_and_backslashes_keep_text() {
        assert_eq!(expand("'{SIDE}'", lookup).unwrap(), "{SIDE}");
        assert_eq!(expand("a'b{c}'d", lookup).unwrap(), "ab{c}d");
        assert_eq!(expand(r"a\{b", lookup).unwrap(), "a{b");
        assert_eq!(expand(r"'it\'s'", lookup).unwrap(), "it's");
        assert_eq!(expand(r"{SI\DE}", lookup).unwrap(), "client");
    }

    #[test]
    fn reports_broken_templates() {
        assert!(expand("{MISSING}", lookup).is_err());
        assert!(expand("{SIDE", lookup).is_err());
        assert!(expand("'open", lookup).is_err());
        assert!(expand("x\\", lookup).is_err());
    }

    #[test]
    fn finds_library_references() {
        assert_eq!(library_reference("[a.b:c:1]"), Some("a.b:c:1"));
        assert_eq!(library_reference("{SIDE}"), None);
        assert_eq!(library_reference("[a"), None);
    }
}
