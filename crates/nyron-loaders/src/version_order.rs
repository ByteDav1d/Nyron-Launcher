//! Ordering of *loader* version strings (`0.20.1`, `0.29.0-beta.3`, `21.1.268`).
//!
//! Minecraft version ids are never compared this way – their order comes from the manifest.

use std::cmp::Ordering;

#[derive(Debug, PartialEq, Eq)]
enum Part<'a> {
    Num(u64),
    Text(&'a str),
}

fn parts(version: &str) -> (Vec<Part<'_>>, Option<&str>) {
    let (main, pre) = match version.split_once('-') {
        Some((main, pre)) => (main, Some(pre)),
        None => (version, None),
    };
    let main = main.split('+').next().unwrap_or(main);
    let parsed = main
        .split('.')
        .map(|p| p.parse::<u64>().map_or(Part::Text(p), Part::Num))
        .collect();
    (parsed, pre)
}

fn cmp_parts(a: &[Part<'_>], b: &[Part<'_>]) -> Ordering {
    for (x, y) in a.iter().zip(b) {
        let ord = match (x, y) {
            (Part::Num(x), Part::Num(y)) => x.cmp(y),
            (Part::Num(_), Part::Text(_)) => Ordering::Greater,
            (Part::Text(_), Part::Num(_)) => Ordering::Less,
            (Part::Text(x), Part::Text(y)) => x.cmp(y),
        };
        if ord != Ordering::Equal {
            return ord;
        }
    }
    a.len().cmp(&b.len())
}

/// Compares two loader versions; a pre-release sorts before its release.
pub fn compare(a: &str, b: &str) -> Ordering {
    let (main_a, pre_a) = parts(a);
    let (main_b, pre_b) = parts(b);
    cmp_parts(&main_a, &main_b).then_with(|| match (pre_a, pre_b) {
        (None, None) => Ordering::Equal,
        (None, Some(_)) => Ordering::Greater,
        (Some(_), None) => Ordering::Less,
        (Some(x), Some(y)) => {
            let (px, _) = parts(x);
            let (py, _) = parts(y);
            cmp_parts(&px, &py)
        }
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn numeric_and_prerelease_order() {
        assert_eq!(compare("0.20.1", "0.9.9"), Ordering::Greater);
        assert_eq!(compare("0.20.0-beta.9", "0.20.0-beta.10"), Ordering::Less);
        assert_eq!(compare("0.20.0-beta.9", "0.20.0"), Ordering::Less);
        assert_eq!(compare("21.1.268", "21.1.77"), Ordering::Greater);
        assert_eq!(compare("1.0", "1.0"), Ordering::Equal);
        let mut list = vec!["0.2", "0.10", "0.10-rc.1", "0.1"];
        list.sort_by(|a, b| compare(a, b));
        assert_eq!(list, ["0.1", "0.2", "0.10-rc.1", "0.10"]);
    }
}
